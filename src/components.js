/**
 * Shared UI helpers, XSS escaping, word getters, and verified Ayah block with inline Husary player.
 */

import { Icons, plantSvg } from './icons.js';
import {
  t,
  formatSurahAyah,
  attributionForAyah,
  findWordTokenIndex,
  transliterateArabic,
} from './i18n.js';
import { getHusaryUrl, getAudioState } from './audio.js';

export function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

/**
 * Safely escape prose and isolate inline Arabic runs in <bdi dir="rtl"> so mixed RU/DE/EN + Arabic text never scrambles.
 */
export function wrapArabicRuns(str) {
  const escaped = esc(str);
  return escaped.replace(
    /([\u0600-\u06FF][\u0600-\u06FF\u0640\s\-]*[\u0600-\u06FF]|[\u0600-\u06FF])/g,
    '<bdi class="ar-inline" dir="rtl">$1</bdi>'
  );
}

export function shuffle(arr) {
  const a = [...arr];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

// Word tuple: [ar, f, root, ru, de, en, ay, tr, pos_ru, pos_de, pos_en]
export function wordAr(w) { return w ? w[0] : ''; }
export function wordFreq(w) { return w ? Number(w[1]) || 0 : 0; }
export function wordRoot(w) { return w ? w[2] : ''; }
export function wordAyahRef(w) { return w ? w[6] : ''; }

export function wordMeaning(w, lang) {
  if (!w) return '';
  if (lang === 'de') return w[4] || '';
  if (lang === 'en') return w[5] || '';
  return w[3] || '';
}

export function wordPos(w, lang) {
  if (!w) return '';
  if (lang === 'de') return w[9] || '';
  if (lang === 'en') return w[10] || '';
  return w[8] || '';
}

export function wordTranslit(w, lang) {
  if (!w) return '';
  if (lang !== 'ru' && w[7]) return w[7];
  return transliterateArabic(w[0], lang);
}

/**
 * Render an Arabic ayah with optional highlighted token OR blanked token (for Dictation).
 */
export function renderArabicAyahTokens(ayahAr, opts = {}) {
  const { highlightWord = '', highlightIndex = -1, blankIndex = -1 } = opts;
  const tokens = String(ayahAr || '').split(/\s+/).filter(Boolean);
  let hl = highlightIndex;
  if (hl < 0 && highlightWord) {
    hl = findWordTokenIndex(ayahAr, highlightWord);
  }
  return tokens
    .map((tok, i) => {
      if (i === blankIndex) {
        return `<span class="ar-blank" aria-label="___">_____</span>`;
      }
      if (i === hl) {
        return `<span class="ar-highlight">${esc(tok)}</span>`;
      }
      return esc(tok);
    })
    .join(' ');
}

/**
 * Render a verified Ayah card block with inline Husary <audio> controls and strict attribution.
 */
export function renderAyahBlock(ref, data, state, opts = {}) {
  const ay = data.ayahs[ref];
  if (!ay || !ay[0]) return '';
  const lang = state.lang;
  const [ar, ru, de, en = ''] = ay;
  const {
    highlightWord = '',
    highlightIndex = -1,
    blankIndex = -1,
    hideTranslation = false,
    showWords = null,
    audioId = `ayah-${ref}`,
    slow = false,
    audioError = false,
  } = opts;

  const audioState = getAudioState();
  const isPlaying = audioState.id === audioId && audioState.state === 'playing';
  const isLoading = audioState.id === audioId && audioState.state === 'loading';
  const slowId = `${audioId}-slow`;
  const isSlowPlaying = audioState.id === slowId && audioState.state === 'playing';
  const isSlowLoading = audioState.id === slowId && audioState.state === 'loading';
  const husaryUrl = getHusaryUrl(ref);

  let translationHtml = '';
  if (!hideTranslation) {
    if (lang === 'ru') {
      translationHtml = `<p style="margin:10px 0 4px;font-size:15px;line-height:1.55;">${esc(ru)}</p>`;
    } else if (lang === 'de') {
      translationHtml = `<p style="margin:10px 0 4px;font-size:15px;line-height:1.55;">${esc(de)}</p>`;
    } else if (en) {
      translationHtml = `<p style="margin:10px 0 4px;font-size:15px;line-height:1.55;">${esc(en)}</p>`;
    } else {
      translationHtml = `<p class="small-note" style="margin:10px 0 4px;font-style:italic;">${esc(t('noEnAyahSource', lang))}</p>`;
    }
  }

  const attr = attributionForAyah(lang, !!en);
  const metaLine = [formatSurahAyah(ref, lang), !hideTranslation ? attr : ''].filter(Boolean).join(' · ');

  let wordsChipsHtml = '';
  if (Array.isArray(showWords) && showWords.length > 0) {
    wordsChipsHtml = `<div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;">${showWords
      .map((wi) => {
        const w = data.words[wi];
        if (!w) return '';
        const isL = !!state.learned[String(wi)];
        const m = wordMeaning(w, lang) || '—';
        return `<button type="button" class="chip chip-clickable ${isL ? 'chip-emerald' : ''}" data-open-word="${wi}">
          <span class="ar" style="font-size:20px;line-height:1.2;">${esc(wordAr(w))}</span>
          <span>${esc(m)}${isL ? ' ✓' : ''}</span>
        </button>`;
      })
      .join('')}</div>`;
  }

  const playLabel = isLoading
    ? t('loadingAudio', lang)
    : isPlaying
    ? t('pauseAudio', lang)
    : t('listenHusary', lang);

  return `
    <div class="ayah-block">
      <p class="ar ar-ayah" dir="rtl" style="margin:0;">${renderArabicAyahTokens(ar, { highlightWord, highlightIndex, blankIndex })}</p>
      ${translationHtml}
      <p class="small-note" style="margin-top:4px;">${esc(metaLine)}</p>
      ${wordsChipsHtml}
      <div class="audio-bar">
        <button type="button" class="btn btn-primary btn-sm" data-play-ayah="${esc(ref)}" data-audio-id="${esc(audioId)}" data-audio-rate="${slow ? '0.75' : '1'}">
          ${isPlaying ? Icons.pause(15) : Icons.play(15)}
          <span>${esc(playLabel)}</span>
        </button>
        <button type="button" class="btn btn-secondary btn-sm ${isSlowPlaying || isSlowLoading ? 'audio-btn-active' : ''}" aria-pressed="${isSlowPlaying}" aria-label="${esc(t('slowSpeed', lang))}" data-play-ayah="${esc(ref)}" data-audio-id="${esc(slowId)}" data-audio-rate="0.75">
          ${isSlowPlaying ? Icons.pause(14) : Icons.tempo(14)}
          <span>0.75×</span>
        </button>
        <a href="${esc(husaryUrl)}" target="_blank" rel="noopener" class="btn btn-secondary btn-sm" style="text-decoration:none;" aria-label="${esc(t('openAudioTab', lang))}">
          ${Icons.external(14)}
          <span>MP3</span>
        </a>
      </div>
      ${audioError ? `<p class="small-note" style="margin-top:8px;color:var(--danger);">${esc(t('audioErrorHint', lang))}</p>` : ''}
    </div>
  `;
}

export function renderRootTiles(root, clickable = true) {
  const letters = String(root || '')
    .split('-')
    .map((x) => x.trim())
    .filter(Boolean);
  if (!letters.length) return '';
  const inner = `<span class="root-tiles">${letters.map((ch) => `<span class="root-tile">${esc(ch)}</span>`).join('')}</span>`;
  if (!clickable) return inner;
  return `<button type="button" style="border:none;background:transparent;padding:0;cursor:pointer;display:inline-flex;align-items:center;gap:8px;" data-open-root="${esc(root)}">${inner}</button>`;
}

export function renderCoverageRing(pct, size = 62) {
  const clamped = Math.max(0, Math.min(100, Number(pct) || 0));
  const r = 24;
  const c = 2 * Math.PI * r;
  const offset = c * (1 - clamped / 100);
  return `
    <svg width="${size}" height="${size}" viewBox="0 0 60 60" style="flex-shrink:0;" aria-hidden="true">
      <circle cx="30" cy="30" r="${r}" fill="none" stroke="var(--track-bg)" stroke-width="5.5"/>
      <circle cx="30" cy="30" r="${r}" fill="none" stroke="var(--gold-fill)" stroke-width="5.5" stroke-linecap="round"
        stroke-dasharray="${c.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"
        transform="rotate(-90 30 30)"/>
    </svg>
  `;
}

let wordformsByLemmaCache = null;
export function getWordFormsForLemma(data, wordIdx) {
  if (!Array.isArray(data.wordforms)) return [];
  if (!wordformsByLemmaCache) {
    wordformsByLemmaCache = new Map();
    for (let i = 0; i < data.wordforms.length; i++) {
      const wf = data.wordforms[i];
      const wi = wf[2];
      if (wi >= 0) {
        let arr = wordformsByLemmaCache.get(wi);
        if (!arr) {
          arr = [];
          wordformsByLemmaCache.set(wi, arr);
        }
        arr.push(wf);
      }
    }
  }
  return wordformsByLemmaCache.get(wordIdx) || [];
}

/**
 * Full Word Detail Modal Sheet (parchment card floating inside emerald/sand frame).
 */
export function renderWordSheet(wordIdx, data, state, uiState) {
  const w = data.words[wordIdx];
  if (!w) return '';
  const lang = state.lang;
  const meaning = wordMeaning(w, lang);
  const pos = wordPos(w, lang);
  const root = wordRoot(w);
  const ref = wordAyahRef(w);
  const info = state.learned[String(wordIdx)];
  const isLearned = !!info;
  const stageIdx = info ? Math.max(1, Math.min(5, (info.box || 1))) : 0;
  const stageName = t('gardenStages', lang)[stageIdx] || '';
  const tr = wordTranslit(w, lang);
  const forms = getWordFormsForLemma(data, wordIdx);

  return `
    <div class="sheet-backdrop" data-close-sheet="backdrop" role="dialog" aria-modal="true">
      <div class="sheet-panel">
        <div class="sheet-header">
          <span class="chip">#${wordIdx + 1} / ${data.meta.tableEntries.toLocaleString(lang === 'ru' ? 'ru-RU' : lang === 'de' ? 'de-DE' : 'en-US')}</span>
          <button type="button" class="icon-btn" data-close-sheet="button" aria-label="${esc(t('close', lang))}">${Icons.close(18)}</button>
        </div>
        <div class="sheet-body">
          <div class="card-parchment">
            <div style="display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:4px;">
              <div style="text-align:center;">
                <span class="plant-sway">${plantSvg(stageIdx, 46)}</span>
                <div class="small-note" style="font-size:11px;font-weight:700;">${esc(stageName)}</div>
              </div>
              <p class="ar ar-word-lg" dir="rtl" style="margin:0;">${esc(wordAr(w))}</p>
            </div>

            ${state.showTranslit && tr ? `<p class="muted" style="text-align:center;margin-bottom:6px;font-weight:700;">${esc(tr)}</p>` : ''}

            <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin:10px 0 12px;">
              <button type="button" class="btn btn-secondary btn-sm btn-nowrap" data-speak-word="${esc(wordAr(w))}" data-speak-slow="0">
                ${Icons.volume(16)} <span>${esc(t('listenWord', lang))}</span>
              </button>
              <button type="button" class="btn btn-secondary btn-sm btn-nowrap" data-speak-word="${esc(wordAr(w))}" data-speak-slow="1">
                ${Icons.tempo(15)} <span>${esc(t('listenWordSlow', lang))}</span>
              </button>
            </div>

            <p style="text-align:center;font-size:24px;font-weight:800;margin:4px 0 10px;">${meaning ? esc(meaning) : `<span class="small-note">${esc(t('noMeaningSource', lang))}</span>`}</p>

            <div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin-bottom:14px;">
              ${root ? `<span class="small-note" style="font-weight:800;letter-spacing:.04em;text-transform:uppercase;">${esc(t('rootLabel', lang))}</span> ${renderRootTiles(root, true)}` : ''}
              ${pos ? `<span class="chip">${esc(pos)}</span>` : ''}
              <span class="chip">${esc(t('freqLabel', lang, wordFreq(w)))}</span>
            </div>

            ${ref && data.ayahs[ref] ? `
              <div class="card-soft" style="margin-top:10px;">
                <p class="eyebrow">${esc(t('inAyah', lang))}</p>
                ${renderAyahBlock(ref, data, state, {
                  highlightWord: wordAr(w),
                  audioId: `sheet-ayah-${ref}`,
                  audioError: uiState.audioErrorId === `sheet-ayah-${ref}`,
                })}
              </div>
            ` : ''}

            ${forms.length > 0 ? `
              <div class="card-soft" style="margin-top:12px;">
                <p class="eyebrow">${esc(t('wordFormsInQuran', lang))} (${forms.length})</p>
                <div style="display:flex;flex-wrap:wrap;gap:6px;direction:rtl;">
                  ${forms
                    .slice(0, 18)
                    .map((wf) => `
                      <span class="chip" style="direction:ltr;">
                        <bdi class="ar" dir="rtl" style="font-size:21px;line-height:1.2;">${esc(wf[0])}</bdi>
                        <span class="small-note">${wf[1]}×${wf[7] ? ` · ${esc(wf[7])}` : ''}</span>
                      </span>
                    `)
                    .join('')}
                </div>
              </div>
            ` : ''}

            <p class="small-note" style="margin-top:14px;">${esc(t('teacherNote', lang))}</p>
          </div>
        </div>
        <div class="sheet-footer" style="display:flex;gap:10px;">
          <button type="button" class="btn ${isLearned ? 'btn-secondary' : 'btn-primary'} btn-full" data-toggle-word-learned="${wordIdx}">
            ${isLearned ? Icons.check(17) : ''}
            <span>${esc(isLearned ? t('learnedBadge', lang) : t('markLearned', lang))}</span>
          </button>
        </div>
      </div>
    </div>
  `;
}
