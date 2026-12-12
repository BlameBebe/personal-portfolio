// Rebuilds ../assets/mark3d.js from src/mark3d.js (look and movement) and mark.mjs (shape).
// Run: npm install, then npm run build
import { build } from 'esbuild';

await build({
  entryPoints: ['src/mark3d.js'],
  outfile: '../assets/mark3d.js',
  bundle: true,
  minify: true,
  format: 'esm',
  target: 'es2022',
  legalComments: 'eof',
});
