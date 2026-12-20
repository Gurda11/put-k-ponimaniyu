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

const previewIdx = process.argv.indexOf('--preview');
const isPreview = previewIdx !== -1;
const customOut = isPreview && process.argv[previewIdx + 1] ? path.resolve(process.argv[previewIdx + 1]) : null;

// Load verified datasets
const wordsPayload = readJson('words.json');
const allWordforms = readJson('wordforms.json');
const allAyahs = readJson('ayahs.json');
const allSurahs = readJson('surahs.json');
const allContext = readJson('context_ayahs.json');
const allGuidance = readJson('guidance_refs.json');
const allAlphabet = readJson('alphabet.json');
const allTajwid = readJson('tajwid.json');
const allGrammar = readJson('grammar.json');
const allAssets = readJson('assets.json');

let bundleData;
if (isPreview) {
  const PREVIEW_WORDS = 300;
  const pWords = wordsPayload.words.slice(0, PREVIEW_WORDS);
  const pContext = allContext.filter(([, idxs]) => idxs.length > 0 && idxs.every((i) => i < PREVIEW_WORDS));
  const neededRefs = new Set(allGuidance);
  for (const w of pWords) if (w[6]) neededRefs.add(w[6]);
  for (const s of allSurahs) for (const a of s.ay) neededRefs.add(a.ref);
  for (const [ref] of pContext) neededRefs.add(ref);
  const pAyahs = {};
  for (const ref of neededRefs) {
    if (allAyahs[ref]) pAyahs[ref] = allAyahs[ref];
  }
  const normSimple = (s) => String(s || '')
    .replace(/[\u064B-\u065F\u0670\u06D6-\u06ED\u0640]/g, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .trim();
  const surahNorms = new Set();
  for (const s of allSurahs) {
    for (const a of s.ay) {
      for (const tok of String(a.ar || '').split(/\s+/)) {
        const n = normSimple(tok);
        if (n) surahNorms.add(n);
      }
    }
  }
  const previewEligible = allWordforms.filter((wf) => wf[2] >= 0 && wf[2] < PREVIEW_WORDS);
  const surahWf = previewEligible.filter((wf) => surahNorms.has(normSimple(wf[0])));
  const surahWfSet = new Set(surahWf);
  const pWordforms = [...surahWf];
  for (const wf of previewEligible) {
    if (pWordforms.length >= 600) break;
    if (!surahWfSet.has(wf)) pWordforms.push(wf);
  }
  bundleData = {
    meta: {
      ...wordsPayload.meta,
      tableEntries: pWords.length,
      previewSlice: true,
    },
    words: pWords,
    wordforms: pWordforms,
    ayahs: pAyahs,
    surahs: allSurahs,
    contextAyahs: pContext,
    guidanceRefs: allGuidance,
    alphabet: allAlphabet,
    tajwid: allTajwid,
    grammar: allGrammar,
    assets: allAssets,
  };
} else {
  bundleData = {
    meta: wordsPayload.meta,
    words: wordsPayload.words,
    wordforms: allWordforms,
    ayahs: allAyahs,
    surahs: allSurahs,
    contextAyahs: allContext,
    guidanceRefs: allGuidance,
    alphabet: allAlphabet,
    tajwid: allTajwid,
    grammar: allGrammar,
    assets: allAssets,
  };
}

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
<html lang="ru" data-theme="night">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
  <meta name="theme-color" content="#FAF7F0" media="(prefers-color-scheme: light)">
  <meta name="theme-color" content="#0A2419" media="(prefers-color-scheme: dark)">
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

const outPath = customOut || path.join(ROOT, 'index.html');
fs.writeFileSync(outPath, html, 'utf8');
const bytes = fs.statSync(outPath).size;
console.log(`Built ${outPath} -> ${(bytes / 1024 / 1024).toFixed(2)} MB (${bytes.toLocaleString()} bytes)`);
