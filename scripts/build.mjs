#!/usr/bin/env node
/**
 * Zero-dependency single-file bundler.
 * Bundles src/styles.css + src/data/*.json + src/*.js into a clean, self-contained index.html.
 */

import fs from 'node:fs';
import path from 'node:path';

const ROOT = path.resolve(import.meta.dirname, '..');
const SRC = path.join(ROOT, 'src');
const DATA = path.join(SRC, 'data');

const read = (p) => fs.readFileSync(p, 'utf8');
const readJson = (name) => JSON.parse(read(path.join(DATA, name)));

// Load verified datasets
const wordsPayload = readJson('words.json');
const bundleData = {
  meta: wordsPayload.meta,
  words: wordsPayload.words,
  wordforms: readJson('wordforms.json'),
  ayahs: readJson('ayahs.json'),
  surahs: readJson('surahs.json'),
  contextAyahs: readJson('context_ayahs.json'),
  guidanceRefs: readJson('guidance_refs.json'),
  alphabet: readJson('alphabet.json'),
  tajwid: readJson('tajwid.json'),
  grammar: readJson('grammar.json'),
  assets: readJson('assets.json'),
};

// Concatenate JS modules in topological dependency order, stripping ESM import/export keywords
const moduleOrder = [
  'icons.js',
  'i18n.js',
  'storage.js',
  'srs.js',
  'algorithms.js',
  'audio.js',
  'components.js',
  'views/home.js',
  'views/lesson.js',
  'views/practice.js',
  'views/path.js',
  'views/library.js',
  'views/settings.js',
  'app.js',
];

function stripModuleSyntax(code, file) {
  let out = code
    // Strip multi-line and single-line import statements
    .replace(/^\s*import\s+[\s\S]*?from\s+['"][^'"]+['"];?\s*$/gm, '')
    // Strip export keyword on declarations
    .replace(/^export\s+(?=(?:async\s+)?(?:function|const|let|var|class)\b)/gm, '');
  return `// --- ${file} ---\n${out.trim()}\n`;
}

// Note: avoid any duplicate local helper names across modules (e.g. `shuffle`)
const combinedJs = moduleOrder
  .map((rel) => stripModuleSyntax(read(path.join(SRC, rel)), rel))
  .join('\n');

const css = read(path.join(SRC, 'styles.css'));

// Escape </script> safely inside embedded JSON/JS
const safeDataJson = JSON.stringify(bundleData).replace(/<\/script/gi, '<\\/script');

const iconHref = bundleData.assets.appleTouchIcon || '';

const html = `<!DOCTYPE html>
<html lang="ru" data-theme="day">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#0D3522" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#08130F" media="(prefers-color-scheme: dark)">
  <meta name="apple-mobile-web-app-capable" content="yes">
  <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
  <meta name="apple-mobile-web-app-title" content="Путь Корана">
  <title>Путь к пониманию Корана</title>
  ${iconHref ? `<link rel="icon" type="image/png" href="${iconHref}">\n  <link rel="apple-touch-icon" sizes="180x180" href="${iconHref}">` : ''}
  <style>
${css}
  </style>
</head>
<body>
  <div id="root"></div>
  <script type="application/json" id="app-data">${safeDataJson}</script>
  <script>
(() => {
  'use strict';
${combinedJs}
  const data = JSON.parse(document.getElementById('app-data').textContent);
  bootApp(data);
})();
  </script>
</body>
</html>
`;

const outPath = path.join(ROOT, 'index.html');
fs.writeFileSync(outPath, html, 'utf8');
const bytes = fs.statSync(outPath).size;
console.log(`Built ${outPath} -> ${(bytes / 1024 / 1024).toFixed(2)} MB (${bytes.toLocaleString()} bytes)`);
