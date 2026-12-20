import { createHash } from 'node:crypto';
import { mkdir, readdir, unlink, writeFile } from 'node:fs/promises';
import { build } from 'esbuild';
import { css } from './styles.mjs';

const script = await build({
  entryPoints: ['_scripts/app.js'],
  write: false,
  bundle: true,
  minify: true,
  target: 'es2020',
  legalComments: 'eof',
});

async function emit(type, contents) {
  const hash = createHash('sha256').update(contents).digest('hex').slice(0, 12);
  const path = `${type}/app.${hash}.${type}`;
  await mkdir(type, { recursive: true });
  await writeFile(path, contents);
  console.log(`Built ${path}`);
  return '/' + path;
}

const assets = {
  css: await emit('css', css),
  js: await emit('js', script.outputFiles[0].contents),
};
await writeFile('_data/assets.json', JSON.stringify(assets, null, 2) + '\n');

// Remove only obsolete fingerprinted outputs from previous watch runs.
for (const [type, current] of Object.entries(assets)) {
  const generated = new RegExp(`^app\\.[a-f0-9]{12}\\.${type}$`);
  for (const name of await readdir(type)) {
    if (generated.test(name) && current !== `/${type}/${name}`) {
      await unlink(`${type}/${name}`);
    }
  }
}
