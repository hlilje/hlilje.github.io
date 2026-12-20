import autoprefixer from 'autoprefixer';
import postcss from 'postcss';
import * as sass from 'sass';

const from = 'scss/app.scss';
const compiled = sass.compile(from, {
  loadPaths: ['node_modules/foundation-sites/scss'],
  style: 'compressed',
  // Foundation 6 uses legacy Sass imports.
  silenceDeprecations: ['import'],
  quietDeps: true,
});

const result = await postcss([autoprefixer()]).process(compiled.css, { from });
for (const warning of result.warnings()) console.warn(warning.toString());
export const css = result.css + '\n';
