import { build } from 'esbuild';
import './styles.mjs';

await build({
  entryPoints: ['_scripts/app.js'],
  outfile: 'js/app.min.js',
  bundle: true,
  minify: true,
  target: 'es2020',
  legalComments: 'eof',
  logLevel: 'info',
});
