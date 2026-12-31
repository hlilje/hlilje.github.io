import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFile, stat } from 'node:fs/promises';
import { join } from 'node:path';
import axe from 'axe-core';
import { HtmlValidate } from 'html-validate';
import { chromium } from 'playwright';

const site = process.env.SITE_DIR || '_site';
const production = 'https://hlilje.com';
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

async function checkAccessibility(page, context) {
  const violations = await page.evaluate(async () => {
    const result = await axe.run();
    return result.violations.map(v => [v.id, v.nodes.map(n => n.target)]);
  });
  assert.deepEqual(violations, [], context + ': ' + JSON.stringify(violations));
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
  let tags = 0;
  let blockScript = false;
  page.on('pageerror', error => errors.push(error.message));
  // Serve the local build without contacting analytics or external sites.
  await page.route('**/*', async route => {
    const url = new URL(route.request().url());
    if (url.hostname === 'www.googletagmanager.com') {
      tags++;
      return route.fulfill({ contentType: 'application/javascript', body: '' });
    }
    if (url.origin !== origin || (blockScript && url.pathname.endsWith('.js'))) {
      return route.abort();
    }
    const path = localFile(url.pathname);
    if (!(await stat(path).catch(() => null))?.size) {
      if (route.request().isNavigationRequest()) {
        return route.fulfill({ status: 404, path: localFile('/404') });
      }
      errors.push('Missing asset: ' + path);
      return route.abort();
    }
    await route.fulfill({ path });
  });

  const robots = await readFile(join(site, 'robots.txt'), 'utf8');
  assert.deepEqual(robots.match(/^Sitemap:.*$/gmi), [`Sitemap: ${production}/sitemap.xml`]);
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
    const html = await readFile(localFile(path), 'utf8');
    assert.doesNotMatch(html, /https?:\/\/(?:localhost|127\.0\.0\.1)\b/);
    const response = await page.goto(origin + path);
    assert.equal(response.status(), 200);
    const canonicalLink = page.locator('link[rel=canonical]');
    if (path === '/404') {
      assert.equal(await canonicalLink.count(), 0);
      assert.equal(await page.locator('meta[name=robots]').getAttribute('content'), 'noindex');
    } else {
      const expected = new URL(path, production).href;
      assert.equal(await canonicalLink.getAttribute('href'), expected);
      assert.equal(await page.locator('meta[property="og:url"]').getAttribute('content'), expected);
      const image = new URL(await page.locator('meta[property="og:image"]').getAttribute('content'));
      assert.equal(image.origin, production);
      assert.ok((await stat(localFile(image.pathname))).isFile());
      canonical.push(expected);
    }
    if (path === '/') {
      const person = JSON.parse(await page.locator('script[type="application/ld+json"]').textContent());
      assert.equal(person['@type'], 'Person');
      assert.ok(person.name);
      assert.equal(person.alternateName, 'hlilje');
      assert.equal(new URL(person.url).href, production + '/');
    }

    const links = await page.locator('a, link, script[src], img, use').evaluateAll(nodes =>
      nodes.map(node => node.getAttribute('href') || node.getAttribute('src')));
    for (const srcset of await page.locator('img[srcset]').evaluateAll(images => images.map(i => i.srcset))) {
      links.push(...srcset.split(',').map(candidate => candidate.trim().split(/\s+/)[0]));
    }
    for (const asset of [...Object.values(assets), '/apple-touch-icon.png']) {
      assert.ok(links.includes(asset), `${path} should reference ${asset}`);
    }
    for (const link of links) {
      const url = new URL(link, page.url());
      if (url.origin !== origin) continue;
      assert.ok((await stat(localFile(url.pathname))).size, link);
      if (link.startsWith('#')) assert.equal(await page.locator(link).count(), 1);
    }
    assert.ok(await page.locator('footer .footer-logo path').evaluate(path => path.getBBox().width > 0));
    assert.equal(await page.locator('footer use[href^="#"]').count(), 5);
    assert.ok(await page.locator('footer use').evaluateAll(icons => icons.every(i => i.getBBox().width > 0)));

    await page.addScriptTag({ content: axe.source });
    await page.keyboard.press('Tab');
    assert.equal(await page.locator('.skip-link:focus').count(), 1);
    await page.keyboard.press('Enter');
    assert.equal(await page.locator('main:focus').count(), 1);
    await page.evaluate(async () => {
      for (const family of ['Roboto', 'Montserrat', 'Source Sans Pro']) {
        const faces = await document.fonts.load(`16px "${family}"`);
        if (!faces.length) throw Error('Missing font: ' + family);
      }
    });

    for (const width of [320, 375, 639, 640, 768, 1024, 1280]) {
      const mobile = width < 640;
      const context = path + ' at ' + width + 'px';
      await page.setViewportSize({ width, height: 800 });
      await (mobile ? button : menu).waitFor();
      assert.equal(await menu.isVisible(), !mobile);
      assert.equal(await button.isVisible(), mobile);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), context);
      const home = page.locator('header a[href="/"]:visible');
      assert.equal(await home.innerText(), 'Hampus Liljekvist', context);
      const banner = page.locator('#analytics');
      await page.waitForFunction(() => parseFloat(getComputedStyle(document.body).paddingBottom) === document.getElementById('analytics').offsetHeight, null, { timeout: 2000 });
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      const bounds = await banner.boundingBox();
      assert.equal(bounds.y + bounds.height, 800, context);
      const footer = await page.locator('footer').boundingBox();
      assert.ok(footer.y + footer.height <= bounds.y + 1, context);
      await page.evaluate(() => window.scrollTo(0, 0));
      await checkAccessibility(page, context);
      if (mobile) {
        const close = await banner.locator('.close-button').boundingBox();
        assert.ok(close.width >= 44 && close.height >= 44, context);
        const bounds = await button.boundingBox();
        assert.ok(bounds.width >= 44 && bounds.height >= 44);
        await button.locator('.title-bar-title').click();
        assert.ok(await menu.isVisible());
        assert.equal(await button.getAttribute('aria-expanded'), 'true');
        assert.equal(await page.locator('header a[href="/"]:visible').count(), 1, context);
        await checkAccessibility(page, context + ' with menu open');
        await page.keyboard.press('Tab');
        assert.equal(await menu.locator('a:focus').count(), 1);
        await page.keyboard.press('Escape');
        assert.ok(await button.evaluate(el => el === document.activeElement));
        assert.ok(await menu.isHidden());
        assert.equal(await button.getAttribute('aria-expanded'), 'false');
        for (const key of ['Enter', 'Space']) {
          await button.press(key);
          assert.equal(await menu.isVisible(), key === 'Enter');
          assert.equal(await button.getAttribute('aria-expanded'), String(key === 'Enter'));
        }
      }
    }
    await page.emulateMedia({ media: 'print' });
    assert.equal(await page.locator('header:visible, #analytics:visible, footer:visible, aside:visible').count(), 0);
    assert.ok(await page.locator('main').evaluate(main => main.offsetWidth === main.parentElement.clientWidth));
    await page.emulateMedia({ media: 'screen' });
    console.log('Checked', path);
  }

  assert.deepEqual(locations.sort(), canonical.sort());
  const missing = await page.goto(origin + '/missing/nested/page');
  assert.equal(missing.status(), 404);
  assert.equal(await page.locator('main h1').innerText(), '404');
  assert.ok(await menu.isVisible());

  const consent = page.locator('#analytics');
  const settings = page.locator('#analytics-settings');
  await page.setViewportSize({ width: 375, height: 550 });
  await page.goto(origin + '/about');
  await settings.click();
  await page.evaluate(() => window.scrollTo(0, 120));
  await consent.locator('[value="close"]').click();
  assert.equal(await page.evaluate(() => window.scrollY), 120);
  assert.ok(await settings.evaluate(el => el === document.activeElement));
  await page.reload();
  const restingColor = await settings.evaluate(el => getComputedStyle(el).color);
  await settings.hover();
  await page.waitForFunction(color => getComputedStyle(document.getElementById("analytics-settings")).color !== color, restingColor, { timeout: 2000 });
  assert.equal(tags, 0);
  await consent.locator('[value="close"]').click();
  assert.ok(await consent.isHidden());
  await page.reload();
  await consent.locator('[value="decline"]').click();
  await page.reload();
  assert.ok(await consent.isHidden());
  assert.equal(tags, 0);
  await settings.click();
  await Promise.all([
    page.waitForResponse(response => response.url().startsWith('https://www.googletagmanager.com/')),
    consent.locator('[value="allow"]').click()
  ]);
  assert.equal(tags, 1);
  const config = await page.evaluate(() => window.dataLayer.find(entry => entry[0] === "config")[2]);
  assert.equal(config.allow_google_signals, false);
  assert.equal(config.allow_ad_personalization_signals, false);
  await page.reload();
  assert.equal(tags, 2);
  assert.ok(await consent.isHidden());
  await page.evaluate(() => { document.cookie = '_ga=test; Path=/'; });
  await settings.click();
  await Promise.all([page.waitForEvent('load'), consent.locator('[value="decline"]').click()]);
  assert.equal(tags, 2);
  assert.ok(!await page.evaluate(() => document.cookie.includes('_ga=')));

  blockScript = true;
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto(origin);
  assert.ok(await menu.isVisible());
  assert.ok(!await button.isVisible());
  assert.deepEqual(errors, []);
} finally {
  await browser.close();
}
