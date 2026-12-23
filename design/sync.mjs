#!/usr/bin/env node
// Copy design/lakeview.css, and design/lakeview.js where a page uses it, into app pages.
//
//   node design/sync.mjs                         this repo's public/index.html
//   node design/sync.mjs ../rats/index.html ...  any other app checked out beside it
//
// Every app carries its own copy, between the lakeview:start and lakeview:end
// comments, so each page still ships as one file and never waits on another
// site. A page without those comments gets the block at the top of its first
// <style>, plus the Google Fonts link if it is missing.
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const css = readFileSync(join(here, 'lakeview.css'), 'utf8').trim();
const js = readFileSync(join(here, 'lakeview.js'), 'utf8').trim();
const FONTS = 'https://fonts.googleapis.com/css2?family=Big+Shoulders+Display:wght@800&family=IBM+Plex+Mono:wght@400;500;600&family=Public+Sans:wght@400;500;600;700&display=swap';
const link = `<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link rel="stylesheet" href="${FONTS}">
`;

const pages = process.argv.slice(2);
if (!pages.length) pages.push(join(here, '../public/index.html'));

for (const page of pages) {
  const before = readFileSync(page, 'utf8');
  const block = /\/\* lakeview:start[\s\S]*?lakeview:end \*\//;
  let html = before;
  if (block.test(html)) html = html.replace(block, () => css);
  else if (/<style[^>]*>/.test(html)) html = html.replace(/<style[^>]*>/, m => `${m}\n${css}\n`);
  else { console.error(`${page}: no <style> to put it in, skipped`); process.exitCode = 1; continue; }
  // Pages that use the shared search and share code carry a copy of it too
  html = html.replace(/\/\* lakeview-js:start[\s\S]*?lakeview-js:end \*\//, () => js);
  if (!html.includes('family=Big+Shoulders+Display')) html = html.replace(/<style[^>]*>/, m => link + m);
  if (html !== before) writeFileSync(page, html);
  console.log(`${page}: ${html === before ? 'already current' : 'updated'}`);
}
