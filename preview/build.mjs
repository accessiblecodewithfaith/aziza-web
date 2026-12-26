// Bundles the same components into one page that opens without a server.
import { build } from 'esbuild';
import { cpSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
mkdirSync('dist', { recursive: true });
await build({
  entryPoints: ['preview/main.tsx'], bundle: true, outfile: 'dist/app.js', format: 'iife', jsx: 'automatic', target: 'es2020', charset: 'utf8', legalComments: 'none',
  define: { 'process.env.NODE_ENV': '"production"' },
  plugins: [{ name: 'alias', setup(b) { b.onResolve({ filter: /^@\/lib\/nav$/ }, () => ({ path: resolve('preview/nav.tsx') })); } }],
});
cpSync('preview/index.html', 'dist/index.html');
writeFileSync('dist/styles.css', readFileSync('app/globals.css'));
cpSync('public/cards', 'dist/cards', { recursive: true });
