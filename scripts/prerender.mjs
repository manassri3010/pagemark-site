// Renders the app to static HTML after the client build, so the page has its
// content before JavaScript loads. React then hydrates it.
import { readFileSync, writeFileSync, rmSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = fileURLToPath(new URL('..', import.meta.url));
const { render } = await import(pathToFileURL(root + 'dist-ssr/entry-server.js').href);
const file = root + 'dist/index.html';
const html = readFileSync(file, 'utf8');
if (!html.includes('<!--app-->')) throw new Error('missing <!--app--> marker in dist/index.html');
writeFileSync(file, html.replace('<!--app-->', render()));
rmSync(root + 'dist-ssr', { recursive: true, force: true });
console.log('prerendered dist/index.html');
