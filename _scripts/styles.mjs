import { mkdir, writeFile } from 'node:fs/promises';
import autoprefixer from 'autoprefixer';
import postcss from 'postcss';
import * as sass from 'sass';

const from = 'scss/app.scss';
const to = 'css/app.css';
const { css } = sass.compile(from, {
  loadPaths: ['node_modules/foundation-sites/scss', 'node_modules/motion-ui/src'],
  style: 'compressed',
  // Foundation 6 and Motion UI share settings through legacy imports.
  silenceDeprecations: ['import'],
  quietDeps: true,
});

const result = await postcss([autoprefixer()]).process(css, { from, to });
for (const warning of result.warnings()) console.warn(warning.toString());
await mkdir('css', { recursive: true });
await writeFile(to, result.css + '\n');
console.log(`Built ${to}`);
