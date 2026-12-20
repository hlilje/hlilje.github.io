import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import axe from 'axe-core';
import { HtmlValidate } from 'html-validate';
import { chromium } from 'playwright';

const site = process.env.SITE_DIR || '_site';
const origin = 'https://site.test';
const pages = ['/', '/about', '/404'];
const validator = new HtmlValidate({
  extends: ['html-validate:recommended'],
  rules: {
    // Liquid leaves whitespace and Kramdown emits XHTML void tags and numeric IDs.
    'no-trailing-whitespace': 'off',
    'void-style': 'off',
    'valid-id': ['error', { relaxed: true }],
  },
});

function localFile(pathname) {
  if (pathname === '/') return join(site, 'index.html');
  return join(site, pages.includes(pathname) ? pathname + '.html' : pathname);
}

const assets = JSON.parse(await readFile('_data/assets.json', 'utf8'));
for (const type of ['css', 'js']) {
  const contents = await readFile(localFile(assets[type]));
  const hash = createHash('sha256').update(contents).digest('hex').slice(0, 12);
  assert.equal(assets[type], `/${type}/app.${hash}.${type}`);
}

const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  const errors = [];
  let blockScript = false;
  page.on('pageerror', error => errors.push(error.message));
  // Serve the local build without contacting analytics or external sites.
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.origin !== origin || (blockScript && url.pathname.endsWith('.js'))) {
      return route.abort();
    }
    const path = localFile(url.pathname);
    if (!(await stat(path).catch(() => null))?.size) {
      errors.push('Missing asset: ' + path);
      return route.abort();
    }
    await route.fulfill({ path });
  });

  const sitemap = await readFile(join(site, 'sitemap.xml'), 'utf8');
  const locations = await page.evaluate(xml => {
    const doc = new DOMParser().parseFromString(xml, 'application/xml');
    if (doc.documentElement.localName !== 'urlset') throw Error('Invalid sitemap');
    return [...doc.querySelectorAll('url > loc')].map(node => node.textContent);
  }, sitemap);
  const canonical = [];
  const menu = page.locator('#responsive-menu');
  const button = page.getByRole('button', { name: 'Menu' });

  for (const path of pages) {
    const report = await validator.validateFile(localFile(path));
    assert.ok(report.valid, JSON.stringify(report.results[0]?.messages, null, 2));
    await page.goto(origin + path);
    if (path !== '/404') {
      const url = await page.locator('link[rel=canonical]').getAttribute('href');
      assert.equal(new URL(url).pathname, path);
      canonical.push(url);
    }
    if (path === '/') {
      const person = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
      assert.equal(person['@type'], 'Person');
      assert.ok(person.name && person.url);
    }

    const links = await page.locator('a, link, script[src], img, use').evaluateAll(nodes =>
      nodes.map(node => node.getAttribute('href') || node.getAttribute('src')));
    for (const asset of [...Object.values(assets), '/apple-touch-icon.png']) {
      assert.ok(links.includes(asset), `${path} should reference ${asset}`);
    }
    for (const link of links) {
      const url = new URL(link, page.url());
      if (url.origin !== origin) continue;
      assert.ok((await stat(localFile(url.pathname))).size, link);
      if (link.startsWith('#')) assert.equal(await page.locator(link).count(), 1);
    }
    assert.equal(await page.locator('footer use').count(), 5);
    assert.ok(await page.locator('footer use').evaluateAll(icons => icons.every(i => i.getBBox().width > 0)));

    await page.addScriptTag({ content: axe.source });
    for (const width of [375, 1280]) {
      await page.setViewportSize({ width, height: 800 });
      await (width < 640 ? button : menu).waitFor();
      assert.equal(await menu.isVisible(), width >= 640);
      assert.equal(await button.isVisible(), width < 640);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
      const violations = await page.evaluate(async () => {
        // Preserve the existing palette until the planned design review.
        const result = await axe.run({ rules: { 'color-contrast': { enabled: false } } });
        return result.violations.map(v => [v.id, v.nodes.map(n => n.target)]);
      });
      assert.deepEqual(violations, [], path + ' at ' + width + 'px');
      if (width < 640) {
        for (const key of ['Enter', 'Space']) {
          await button.press(key);
          assert.equal(await menu.isVisible(), key === 'Enter');
          assert.equal(await button.getAttribute('aria-expanded'), String(key === 'Enter'));
        }
      }
    }
    await page.emulateMedia({ media: 'print' });
    assert.equal(await page.locator('header:visible, footer:visible, aside:visible').count(), 0);
    assert.ok(await page.locator('main').evaluate(main => main.offsetWidth === main.parentElement.clientWidth));
    await page.emulateMedia({ media: 'screen' });
    console.log('Checked', path);
  }

  assert.deepEqual(locations.sort(), canonical.sort());
  blockScript = true;
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(origin);
  assert.ok(await menu.isVisible());
  assert.ok(!await button.isVisible());
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
