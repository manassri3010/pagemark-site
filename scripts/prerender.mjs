// Renders the app to static HTML after the client build, so the page has its
// content before JavaScript loads. React then hydrates it.
import { readFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const { render } = await import(pathToFileURL(root + 'dist-ssr/entry-server.js').href);
const file = root + 'dist/index.html';
let html = readFileSync(file, 'utf8');

// Preload the Inter files the first screen uses, so text renders in Inter from the start.
const fonts = readdirSync(root + 'dist/assets').filter((f) => /^inter-latin-(400|500|600)-normal-.*\.woff2$/.test(f));
const preloads = fonts.map((f) => `<link rel="preload" href="/assets/${f}" as="font" type="font/woff2" crossorigin>`).join('\n');
html = html.replace('</title>', '</title>\n' + preloads);
if (!html.includes('<!--app-->')) throw new Error('missing <!--app--> marker in dist/index.html');
writeFileSync(file, html.replace('<!--app-->', render()));
rmSync(root + 'dist-ssr', { recursive: true, force: true });
console.log('prerendered dist/index.html');
