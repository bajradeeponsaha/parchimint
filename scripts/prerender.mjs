import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';

const rootDir = process.cwd();
const distDir = path.join(rootDir, 'dist');
const ssrDir = path.join(rootDir, 'dist-ssr');
const indexHtmlPath = path.join(distDir, 'index.html');
const ssrEntryPath = path.join(ssrDir, 'entry-server.js');

const template = fs.readFileSync(indexHtmlPath, 'utf-8');
const { render } = await import(pathToFileURL(ssrEntryPath).href);
const appHtml = render();

if (!template.includes('<!--app-html-->')) {
  throw new Error('Missing <!--app-html--> placeholder in dist/index.html');
}

const finalHtml = template.replace('<!--app-html-->', appHtml);
fs.writeFileSync(indexHtmlPath, finalHtml, 'utf-8');

// Clean temporary SSR bundle directory
fs.rmSync(ssrDir, { recursive: true, force: true });

console.log('Pre-rendered SEO/AEO HTML injected into dist/index.html');
