/**
 * Library View (6 calm tabs):
 * - Словарь (5,086 aligned entries, search, level/status filter, paginated)
 * - Алфавит (29 Arabic letters with 4 forms, harakat syllables, makhraj hints, 29 offline MP3s)
 * - 7 сур (verified texts + Husary audio + word-by-word chips)
 * - Таджвид (13 deduplicated RU/DE/EN lessons with interactive checks)
 * - Грамматика (7 verified lessons in RU/DE/EN with verified surah examples)
 * - Мой сад (botanical growth of learned words, pure botanical SVGs)
 */

import { Icons, plantSvg } from '../icons.js';
import { t, normalizeArabic, GRAMMAR_I18N, LOCALE_MAP } from '../i18n.js';
import {
  esc,
  wrapArabicRuns,
  wordAr,
  wordMeaning,
  wordPos,
  wordRoot,
  wordFreq,
  wordTranslit,
  renderAyahBlock,
} from '../components.js';
import { getAudioState } from '../audio.js';
import { resolveAyahTokenWordIdx } from '../algorithms.js';

const RU_SHORT_LETTER_LABELS = {
  'أ': 'алиф', 'ب': 'ба', 'ت': 'та', 'ث': 'са мяг.', 'ج': 'джим',
  'ح': 'ха гор.', 'خ': 'ха хр.', 'د': 'даль', 'ذ': 'заль', 'ر': 'ра',
  'ز': 'зай', 'س': 'син', 'ش': 'шин', 'ص': 'сад', 'ض': 'дад',
  'ط': 'та тв.', 'ظ': 'за тв.', 'ع': 'айн', 'غ': 'гайн', 'ف': 'фа',
  'ق': 'каф тв.', 'ك': 'кяф', 'ل': 'лям', 'م': 'мим', 'ن': 'нун',
  'ه': 'ха лёг.', 'و': 'вав', 'ي': 'йа', 'ء': 'хамза',
};

export function renderLibraryView(data, state, uiState) {
  const lang = state.lang;
  const tab = uiState.libraryTab || 'dict';

  const tabsHtml = `
    <div class="segmented-grid-3" role="tablist">
      <button type="button" class="seg-btn" role="tab" aria-selected="${tab === 'dict'}" data-library-tab="dict">${esc(t('libDict', lang))}</button>
      <button type="button" class="seg-btn" role="tab" aria-selected="${tab === 'alphabet'}" data-library-tab="alphabet">${esc(t('libAlphabet', lang))}</button>
      <button type="button" class="seg-btn" role="tab" aria-selected="${tab === 'surahs'}" data-library-tab="surahs">${esc(t('libSurahs', lang))}</button>
      <button type="button" class="seg-btn" role="tab" aria-selected="${tab === 'tajwid'}" data-library-tab="tajwid">${esc(t('libTajwid', lang))}</button>
      <button type="button" class="seg-btn" role="tab" aria-selected="${tab === 'grammar'}" data-library-tab="grammar">${esc(t('libGrammar', lang))}</button>
      <button type="button" class="seg-btn" role="tab" aria-selected="${tab === 'garden'}" data-library-tab="garden">${esc(t('libGarden', lang))}</button>
    </div>
  `;

  if (tab === 'alphabet') return tabsHtml + renderAlphabetTab(data, state, uiState);
  if (tab === 'surahs') return tabsHtml + renderSurahsTab(data, state, uiState);
  if (tab === 'tajwid') return tabsHtml + renderTajwidTab(data, state, uiState);
  if (tab === 'grammar') return tabsHtml + renderGrammarTab(data, state, uiState);
  if (tab === 'garden') return tabsHtml + renderGardenTab(data, state);
  return tabsHtml + renderDictionaryTab(data, state, uiState);
}

function renderDictionaryTab(data, state, uiState) {
  const lang = state.lang;
  const loc = LOCALE_MAP[lang] || 'ru-RU';
  const mode = uiState.dictViewMode || 'lemmas'; // 'lemmas' | 'forms'
  const query = (uiState.dictQuery || '').trim();
  const normQ = normalizeArabic(query);
  const lowQ = query.toLowerCase();

  const formsCount = Array.isArray(data.wordforms) ? data.wordforms.length : 0;
  const modeToggleHtml = `
    <div style="display:flex;gap:6px;flex-wrap:wrap;margin-bottom:10px;">
      <button type="button" class="seg-btn" aria-pressed="${mode === 'lemmas'}" data-dict-view-mode="lemmas">${esc(t('dictModeLemmas', lang, data.words.length))}</button>
      ${formsCount > 0
        ? `<button type="button" class="seg-btn" aria-pressed="${mode === 'forms'}" data-dict-view-mode="forms">${esc(t('dictModeForms', lang, formsCount))}</button>`
        : ''}
    </div>
  `;

  if (mode === 'forms' && Array.isArray(data.wordforms)) {
    const forms = data.wordforms;
    const limit = uiState.dictLimit || 40;
    const matches = [];
    for (let i = 0; i < forms.length; i++) {
      const wf = forms[i];
      if (query) {
        const wi = wf[2];
        const parentW = wi >= 0 ? data.words[wi] : null;
        const lemmaStr = parentW ? parentW[0] : wf[3];
        const rootStr = parentW ? parentW[2] : wf[4];
        const enStr = parentW ? parentW[5] : '';
        const arMatch =
          normQ &&
          (normalizeArabic(wf[0]).includes(normQ) ||
            normalizeArabic(lemmaStr).includes(normQ) ||
            normalizeArabic(rootStr).includes(normQ));
        const textMatch =
          (wf[5] || '').toLowerCase().includes(lowQ) ||
          (wf[6] || '').toLowerCase().includes(lowQ) ||
          enStr.toLowerCase().includes(lowQ) ||
          (wf[7] || '').includes(query) ||
          rootStr.includes(query);
        if (!arMatch && !textMatch) continue;
      }
      matches.push(i);
    }

    return `
      <div class="card" style="margin-bottom:12px;">
        <h2>${esc(t('libDict', lang))}</h2>
        <p class="small-note" style="margin-bottom:10px;">${esc(t('honestCountCompact', lang))}</p>
        ${modeToggleHtml}
        <input type="search" class="input" data-dict-search="1" value="${esc(query)}" placeholder="${esc(t('dictFormsSearch', lang, forms.length))}">
        <p class="small-note" style="margin-top:8px;">${matches.length.toLocaleString(loc)} / ${forms.length.toLocaleString(loc)}</p>
      </div>

      ${matches.length === 0 ? `
        <div class="card"><p class="muted">${esc(t('nothingFound', lang))}</p></div>
      ` : `
        <div>
          ${matches
            .slice(0, limit)
            .map((fi) => {
              const wf = forms[fi];
              const [formAr, freq, wi, rawLemma, rawRoot, de, ru, ref] = wf;
              const parentW = wi >= 0 ? data.words[wi] : null;
              const lemmaAr = parentW ? parentW[0] : rawLemma;
              const rootStr = parentW ? parentW[2] : rawRoot;
              const primaryMeaning =
                lang === 'de'
                  ? de || (parentW ? parentW[4] : '')
                  : lang === 'en'
                  ? (parentW ? parentW[5] : '') || de || ru
                  : ru || (parentW ? parentW[3] : '');
              const clickableAttr = wi >= 0 ? `data-open-word="${wi}"` : `data-speak-word="${esc(formAr)}" data-speak-slow="0"`;
              const metaParts = [
                lemmaAr ? `${esc(t('lemmaLabel', lang))}: <bdi class="ar-inline" dir="rtl">${esc(lemmaAr)}</bdi>` : '',
                rootStr ? `${esc(t('rootLabel', lang))}: <bdi class="ar-inline" dir="rtl">${esc(rootStr)}</bdi>` : '',
                `${Number(freq).toLocaleString(loc)}×`,
                ref ? esc(ref) : '',
              ].filter(Boolean);
              return `
                <button type="button" class="word-row" ${clickableAttr}>
                  <div style="min-width:0;">
                    <div style="font-weight:700;font-size:15px;">
                      <span class="small-note" style="margin-right:6px;">#${fi + 1}</span>
                      ${primaryMeaning ? esc(primaryMeaning) : '—'}
                    </div>
                    <div class="small-note" dir="ltr">${metaParts.join(' · ')}</div>
                  </div>
                  <span class="ar ar-word-md" dir="rtl" style="flex-shrink:0;">${esc(formAr)}</span>
                </button>
              `;
            })
            .join('')}
        </div>
        ${matches.length > limit ? `
          <button type="button" class="btn btn-secondary btn-full" style="margin-top:12px;" data-dict-more="1">
            ${esc(t('showMore', lang))} (${(matches.length - limit).toLocaleString(loc)})
          </button>
        ` : ''}
      `}
    `;
  }

  const filter = uiState.dictFilter || 'all'; // 'all' | 'learned' | 'unlearned'
  const levelFilter = Number(uiState.dictLevel || 0); // 0 = all, 1..51
  const limit = uiState.dictLimit || 40;
  const total = data.words.length;
  const totalLevels = Math.ceil(total / 100);

  const matches = [];
  const start = levelFilter > 0 ? (levelFilter - 1) * 100 : 0;
  const end = levelFilter > 0 ? Math.min(levelFilter * 100, total) : total;

  for (let i = start; i < end; i++) {
    const isL = !!state.learned[String(i)];
    if (filter === 'learned' && !isL) continue;
    if (filter === 'unlearned' && isL) continue;

    if (query) {
      const w = data.words[i];
      const arMatch = normQ && normalizeArabic(wordAr(w)).includes(normQ);
      const rootMatch = wordRoot(w).includes(query) || (normQ && normalizeArabic(wordRoot(w)).includes(normQ));
      const mMatch =
        (w[3] || '').toLowerCase().includes(lowQ) ||
        (w[4] || '').toLowerCase().includes(lowQ) ||
        (w[5] || '').toLowerCase().includes(lowQ) ||
        wordTranslit(w, lang).toLowerCase().includes(lowQ);
      if (!arMatch && !rootMatch && !mMatch) continue;
    }
    matches.push(i);
  }

  const levelOptions = [
    `<option value="0" ${levelFilter === 0 ? 'selected' : ''}>${esc(t('allLevels', lang, totalLevels))}</option>`,
    ...Array.from({ length: totalLevels }, (_, k) => {
      const n = k + 1;
      return `<option value="${n}" ${levelFilter === n ? 'selected' : ''}>${esc(t('levelLabel', lang))} ${n}</option>`;
    }),
  ].join('');

  return `
    <div class="card" style="margin-bottom:12px;">
      <h2>${esc(t('libDict', lang))}</h2>
      <p class="small-note" style="margin-bottom:10px;">${esc(t('honestCountCompact', lang))}</p>
      ${modeToggleHtml}

      <input type="search" class="input" data-dict-search="1" value="${esc(query)}" placeholder="${esc(t('dictSearch', lang))}">

      <div style="display:flex;gap:6px;flex-wrap:wrap;margin-top:10px;align-items:center;">
        <button type="button" class="seg-btn" aria-pressed="${filter === 'all'}" data-dict-filter="all">${esc(t('filterAll', lang))}</button>
        <button type="button" class="seg-btn" aria-pressed="${filter === 'learned'}" data-dict-filter="learned">${esc(t('filterLearned', lang))}</button>
        <button type="button" class="seg-btn" aria-pressed="${filter === 'unlearned'}" data-dict-filter="unlearned">${esc(t('filterUnlearned', lang))}</button>
        <select class="input" style="width:auto;min-height:38px;padding:6px 12px;font-size:14px;" data-dict-level="1" aria-label="${esc(t('levelLabel', lang))}">
          ${levelOptions}
        </select>
      </div>
      <p class="small-note" style="margin-top:8px;">${matches.length.toLocaleString(loc)} / ${total.toLocaleString(loc)}</p>
    </div>

    ${matches.length === 0 ? `
      <div class="card"><p class="muted">${esc(t('nothingFound', lang))}</p></div>
    ` : `
      <div>
        ${matches
          .slice(0, limit)
          .map((wi) => {
            const w = data.words[wi];
            const isL = !!state.learned[String(wi)];
            const m = wordMeaning(w, lang);
            const r = wordRoot(w);
            const metaParts = [
              state.showTranslit ? esc(wordTranslit(w, lang)) : '',
              wordPos(w, lang) ? esc(wordPos(w, lang)) : '',
              r ? `${esc(t('rootLabel', lang))}: <bdi class="ar-inline" dir="rtl">${esc(r)}</bdi>` : '',
              `${wordFreq(w).toLocaleString(loc)}×`,
            ].filter(Boolean);
            return `
              <button type="button" class="word-row" data-open-word="${wi}">
                <div style="min-width:0;">
                  <div style="font-weight:700;font-size:15px;">
                    <span class="small-note" style="margin-right:6px;">#${wi + 1}</span>
                    ${m ? esc(m) : '—'}
                    ${isL ? ' <span class="chip chip-emerald" style="padding:2px 8px;font-size:11px;">✓</span>' : ''}
                  </div>
                  <div class="small-note" dir="ltr">${metaParts.join(' · ')}</div>
                </div>
                <span class="ar ar-word-md" dir="rtl" style="flex-shrink:0;">${esc(wordAr(w))}</span>
              </button>
            `;
          })
          .join('')}
      </div>
      ${matches.length > limit ? `
        <button type="button" class="btn btn-secondary btn-full" style="margin-top:12px;" data-dict-more="1">
          ${esc(t('showMore', lang))} (${(matches.length - limit).toLocaleString(loc)})
        </button>
      ` : ''}
    `}
  `;
}

function renderAlphabetTab(data, state, uiState) {
  const lang = state.lang;
  const selIdx = Number.isInteger(uiState.alphaIdx) ? uiState.alphaIdx : 0;
  const letterObj = data.alphabet[selIdx] || data.alphabet[0];
  const l = letterObj.letter;
  const isDone = state.alphaDone.includes(selIdx);
  const name = lang === 'de' ? letterObj.nameDe : lang === 'en' ? letterObj.nameEn : letterObj.nameRu;
  const hint = lang === 'de' ? letterObj.hintDe : lang === 'en' ? letterObj.hintEn : letterObj.hintRu;
  const sound = lang === 'ru' ? letterObj.soundRu : letterObj.soundLat;

  // Build authentic Arabic positional forms using Zero Width Joiner (ZWJ \u200D)
  const ZWJ = '\u200D';
  const formIsolated = l;
  const formInitial = letterObj.joinsNext ? `${l}${ZWJ}` : l;
  const formMedial = letterObj.joinsNext ? `${ZWJ}${l}${ZWJ}` : `${ZWJ}${l}`;
  const formFinal = l === 'ء' ? l : `${ZWJ}${l}`;

  // Syllables with fatha, kasra, damma, sukun — pure Cyrillic in RU mode (no Latin i/u mix!)
  const [vA, vI, vU] = lang === 'ru' ? ['а', 'и', 'у'] : ['a', 'i', 'u'];
  const syllables = l === 'ء' || l === 'أ'
    ? [['أَ', vA], ['إِ', vI], ['أُ', vU]]
    : [[`${l}َ`, `${sound}${vA}`], [`${l}ِ`, `${sound}${vI}`], [`${l}ُ`, `${sound}${vU}`], [`${l}ْ`, sound]];

  const audioId = `alpha-${selIdx}`;
  const audioState = getAudioState();
  const isPlaying = audioState.id === audioId && audioState.state === 'playing';

  return `
    <div class="card" style="margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
        <h2 style="margin:0;">${esc(t('alphaTitle', lang))}</h2>
        <span class="chip chip-emerald">${state.alphaDone.length} / ${data.alphabet.length}</span>
      </div>
      <p class="small-note" style="margin-bottom:14px;">${esc(t('alphaSub', lang))}</p>

      <!-- Selected Letter Detail Card -->
      <div class="card-soft" style="margin-bottom:14px;text-align:center;">
        <p class="ar ar-word-lg" dir="rtl" style="margin:0;">${esc(l)}</p>
        <p style="font-size:18px;font-weight:800;margin:2px 0;">${esc(name)} <bdi class="ar" dir="rtl" style="font-size:22px;margin-left:6px;">${esc(letterObj.nameAr)}</bdi></p>
        ${hint ? `<p class="small-note" style="margin:6px 0 10px;">${wrapArabicRuns(hint)}</p>` : ''}
        ${!letterObj.joinsNext ? `<p class="small-note" style="margin-bottom:10px;"><em>${esc(t('nonConnectorNote', lang))}</em></p>` : ''}

        <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;margin-bottom:12px;">
          ${selIdx > 0 ? `<button type="button" class="btn btn-secondary btn-sm" data-select-alpha="${selIdx - 1}" aria-label="${esc(t('prevStep', lang))}">${Icons.arrowLeft(15)}</button>` : ''}
          ${letterObj.audio ? `
            <button type="button" class="btn btn-primary btn-sm btn-nowrap" data-play-alpha="${selIdx}">
              ${isPlaying ? Icons.pause(15) : Icons.play(15)}
              <span>${esc(name)}</span>
            </button>
          ` : ''}
          <button type="button" class="btn ${isDone ? 'btn-secondary' : 'btn-outline'} btn-sm btn-nowrap" data-toggle-alpha="${selIdx}">
            ${isDone ? Icons.check(15) : ''}
            <span>${esc(isDone ? t('letterLearned', lang) : t('markLetterLearned', lang))}</span>
          </button>
          ${selIdx < data.alphabet.length - 1 ? `<button type="button" class="btn btn-secondary btn-sm btn-nowrap" data-select-alpha="${selIdx + 1}"><span>${esc(t('nextLetter', lang))}</span> ${Icons.arrowRight(15)}</button>` : ''}
        </div>

        <!-- 4 Positional Forms -->
        <div class="forms-grid">
          <div class="form-box"><div class="ar" style="font-size:32px;line-height:1.5;">${esc(formIsolated)}</div><div class="small-note" style="font-size:11px;white-space:nowrap;">${esc(t('formIsolated', lang))}</div></div>
          <div class="form-box"><div class="ar" style="font-size:32px;line-height:1.5;">${esc(formInitial)}</div><div class="small-note" style="font-size:11px;white-space:nowrap;">${esc(t('formInitial', lang))}</div></div>
          <div class="form-box"><div class="ar" style="font-size:32px;line-height:1.5;">${esc(formMedial)}</div><div class="small-note" style="font-size:11px;white-space:nowrap;">${esc(t('formMedial', lang))}</div></div>
          <div class="form-box"><div class="ar" style="font-size:32px;line-height:1.5;">${esc(formFinal)}</div><div class="small-note" style="font-size:11px;white-space:nowrap;">${esc(t('formFinal', lang))}</div></div>
        </div>

        <!-- Syllables -->
        <p class="small-note" style="margin:12px 0 6px;font-weight:700;">${esc(t('syllablesLabel', lang))}</p>
        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;direction:rtl;">
          ${syllables
            .map(([syl, rd]) => `
              <button type="button" class="chip chip-clickable" style="direction:ltr;" data-speak-word="${esc(syl)}" data-speak-slow="1">
                <bdi class="ar" dir="rtl" style="font-size:26px;line-height:1.3;">${esc(syl)}</bdi>
                <span class="small-note">${esc(rd)}</span>
              </button>
            `)
            .join('')}
        </div>
      </div>

      <!-- 29 Letters RTL Grid -->
      <div class="alpha-grid">
        ${data.alphabet
          .map((item, idx) => {
            const done = state.alphaDone.includes(idx);
            const active = idx === selIdx;
            const shortLabel = lang === 'ru'
              ? (RU_SHORT_LETTER_LABELS[item.letter] || item.nameRu.split(' ')[0])
              : (lang === 'de' ? item.nameDe : item.nameEn).split(' ')[0];
            return `
              <button type="button" class="alpha-cell ${active ? 'is-active' : ''} ${done ? 'is-done' : ''}" data-select-alpha="${idx}">
                <span class="ar" style="font-size:30px;line-height:1.35;">${esc(item.letter)}</span>
                <span dir="ltr" style="font-size:11px;font-weight:600;color:var(--ink-secondary);white-space:nowrap;">${esc(shortLabel)}</span>
              </button>
            `;
          })
          .join('')}
      </div>
      <p class="small-note" style="margin-top:12px;">${esc(t('teacherNote', lang))}</p>
    </div>
  `;
}

function renderSurahsTab(data, state, uiState) {
  const lang = state.lang;
  const selIdx = Number.isInteger(uiState.surahIdx) ? uiState.surahIdx : 0;
  const surah = data.surahs[selIdx] || data.surahs[0];

  return `
    <div class="card" style="margin-bottom:12px;">
      <h2>${esc(t('surahsTitle', lang))}</h2>
      <p class="small-note" style="margin-bottom:12px;">${esc(t('surahsSub', lang))}</p>
      <div class="segmented" style="margin-bottom:0;">
        ${data.surahs
          .map((s, idx) => {
            const nm = lang === 'de' ? s.de : lang === 'en' ? s.en : s.ru;
            return `<button type="button" class="seg-btn" aria-pressed="${idx === selIdx}" data-select-surah="${idx}">${s.num}. ${esc(nm)}</button>`;
          })
          .join('')}
      </div>
    </div>

    ${surah.ay
      .map((a) => {
        const matchedWordIndices = [];
        const seen = new Set();
        for (const tok of a.ar.split(/\s+/)) {
          const wi = resolveAyahTokenWordIdx(tok, data);
          if (wi !== undefined && !seen.has(wi)) {
            seen.add(wi);
            matchedWordIndices.push(wi);
          }
        }
        return `
          <div class="card">
            ${renderAyahBlock(a.ref, data, state, {
              showWords: matchedWordIndices.slice(0, 8),
              audioId: `surah-${a.ref}`,
              audioError: uiState.audioErrorId === `surah-${a.ref}`,
            })}
          </div>
        `;
      })
      .join('')}
  `;
}

function renderTajwidTab(data, state, uiState) {
  const lang = state.lang;
  const li = lang === 'de' ? 1 : lang === 'en' ? 2 : 0;
  const openIdx = Number.isInteger(uiState.tajwidIdx) ? uiState.tajwidIdx : 0;
  const lesson = data.tajwid[openIdx] || data.tajwid[0];
  const isDone = state.tajDone.includes(openIdx);
  const quizAnswers = uiState.tajQuizAnswers || {};

  return `
    <div class="card" style="margin-bottom:12px;">
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
        <h2 style="margin:0;">${esc(t('tajwidTitle', lang))}</h2>
        <span class="chip chip-emerald">${state.tajDone.length} / ${data.tajwid.length}</span>
      </div>
      <p class="small-note" style="margin-bottom:12px;">${esc(t('tajwidSub', lang))}</p>

      <div style="display:flex;align-items:center;gap:6px;">
        <button type="button" class="btn btn-secondary btn-sm" data-select-tajwid="${Math.max(0, openIdx - 1)}" ${openIdx <= 0 ? 'disabled' : ''} aria-label="${esc(t('prevStep', lang))}">${Icons.arrowLeft(16)}</button>
        <select class="input" data-select-tajwid-select="1" style="flex:1;min-width:0;min-height:42px;padding:8px 12px;font-size:14px;" aria-label="${esc(t('tajwidTitle', lang))}">
          ${data.tajwid
            .map((item, idx) => {
              const done = state.tajDone.includes(idx);
              return `<option value="${idx}" ${idx === openIdx ? 'selected' : ''}>${idx + 1}. ${esc(item.title[li])}${done ? ' ✓' : ''}</option>`;
            })
            .join('')}
        </select>
        <button type="button" class="btn btn-secondary btn-sm" data-select-tajwid="${Math.min(data.tajwid.length - 1, openIdx + 1)}" ${openIdx >= data.tajwid.length - 1 ? 'disabled' : ''} aria-label="${esc(t('nextStep', lang))}">${Icons.arrowRight(16)}</button>
      </div>
    </div>

    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;margin-bottom:10px;flex-wrap:wrap;">
        <h2 style="margin:0;flex:1;min-width:180px;">${openIdx + 1}. ${esc(lesson.title[li])}</h2>
        <button type="button" class="btn ${isDone ? 'btn-secondary' : 'btn-primary'} btn-sm btn-nowrap" data-toggle-tajwid="${openIdx}">
          ${isDone ? Icons.check(15) : ''}
          <span>${esc(isDone ? t('completed', lang) : t('markDone', lang))}</span>
        </button>
      </div>

      ${lesson.goal?.[li] ? `<p class="muted" style="margin-bottom:10px;"><strong>${esc(t('tajGoal', lang))}:</strong> ${wrapArabicRuns(lesson.goal[li])}</p>` : ''}
      ${lesson.explain?.[li] ? `<p style="margin:0 0 12px;font-size:15px;">${wrapArabicRuns(lesson.explain[li])}</p>` : ''}

      ${lesson.rule?.[li] ? `
        <div class="card-soft" style="margin-bottom:12px;border-color:var(--emerald-border);">
          <p class="eyebrow">${esc(t('tajRule', lang))}</p>
          <p style="margin:0;font-weight:600;font-size:15px;line-height:1.6;">${wrapArabicRuns(lesson.rule[li])}</p>
          ${Array.isArray(lesson.chips) && lesson.chips.length ? `
            <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:10px;direction:rtl;">
              ${lesson.chips.map((c) => `<span class="chip chip-emerald ar" style="font-size:22px;line-height:1.2;">${esc(c)}</span>`).join('')}
            </div>
          ` : ''}
        </div>
      ` : ''}

      ${Array.isArray(lesson.steps) && lesson.steps.length ? `
        <p class="eyebrow">${esc(t('tajSteps', lang))}</p>
        <ol style="margin:0 0 14px;padding-left:20px;font-size:14px;">
          ${lesson.steps.map((s) => `<li style="margin-bottom:4px;">${wrapArabicRuns(s[li])}</li>`).join('')}
        </ol>
      ` : ''}

      ${Array.isArray(lesson.examples) && lesson.examples.length ? `
        <p class="eyebrow">${esc(t('tajExamples', lang))}</p>
        <div style="display:grid;gap:8px;margin-bottom:14px;">
          ${lesson.examples
            .map((ex) => `
              <div class="card-soft">
                <p class="ar" dir="rtl" style="font-size:28px;line-height:1.8;margin:0;text-align:right;">${esc(ex.ar)}</p>
                <p class="small-note" style="margin-top:4px;"><strong>${esc(ex.read?.[li] || '')}</strong> · ${esc(ex.src?.[li] || '')}</p>
                ${ex.note?.[li] ? `<p class="small-note">${wrapArabicRuns(ex.note[li])}</p>` : ''}
              </div>
            `)
            .join('')}
        </div>
      ` : ''}

      ${lesson.mistake?.[li] ? `
        <div class="card-soft" style="margin-bottom:14px;border-color:var(--gold-border);">
          <p class="eyebrow">${esc(t('tajMistake', lang))}</p>
          <p class="small-note">${wrapArabicRuns(lesson.mistake[li])}</p>
        </div>
      ` : ''}

      ${Array.isArray(lesson.quiz) && lesson.quiz.length ? `
        <p class="eyebrow">${esc(t('tajCheck', lang))}</p>
        <div style="display:grid;gap:12px;">
          ${lesson.quiz
            .map((q, qi) => {
              const key = `${openIdx}-${qi}`;
              const picked = quizAnswers[key];
              return `
                <div class="card-soft">
                  <p style="font-weight:700;margin:0 0 8px;font-size:15px;">${wrapArabicRuns(q.q[li])}</p>
                  <div class="option-list">
                    ${q.opts
                      .map((opt, oi) => {
                        let cls = 'option-btn';
                        if (picked !== undefined) {
                          if (oi === q.correct) cls += ' is-correct';
                          else if (oi === picked) cls += ' is-wrong';
                        }
                        return `<button type="button" class="${cls}" data-taj-quiz="${key}" data-taj-opt="${oi}">${wrapArabicRuns(opt[li])}</button>`;
                      })
                      .join('')}
                  </div>
                  ${picked !== undefined && q.why?.[li] ? `<p class="small-note" style="margin-top:8px;">${wrapArabicRuns(q.why[li])}</p>` : ''}
                </div>
              `;
            })
            .join('')}
        </div>
      ` : ''}
    </div>
  `;
}

function renderGrammarTab(data, state, uiState) {
  const lang = state.lang;
  return `
    <div class="card" style="margin-bottom:12px;">
      <h2>${esc(t('grammarTitle', lang))}</h2>
      <p class="small-note">${esc(t('grammarSub', lang))}</p>
    </div>

    ${data.grammar
      .map((g, idx) => {
        const pair = GRAMMAR_I18N[idx]?.[lang] || [g.titleRu, g.descRu];
        const surah = data.surahs[g.ex?.s || 0];
        const ayahObj = surah?.ay?.[g.ex?.a || 0];
        return `
          <div class="card">
            <h3 style="margin-bottom:6px;">${idx + 1}. ${esc(pair[0])}</h3>
            <p class="muted" style="margin-bottom:12px;">${wrapArabicRuns(pair[1])}</p>
            ${ayahObj ? `
              <div class="card-soft">
                ${renderAyahBlock(ayahObj.ref, data, state, {
                  audioId: `gram-${idx}-${ayahObj.ref}`,
                  audioError: uiState.audioErrorId === `gram-${idx}-${ayahObj.ref}`,
                })}
              </div>
            ` : ''}
          </div>
        `;
      })
      .join('')}
  `;
}

function renderGardenTab(data, state) {
  const lang = state.lang;
  const stages = t('gardenStages', lang);
  const counts = [0, 0, 0, 0, 0, 0];
  const entries = Object.entries(state.learned);
  for (const [, info] of entries) {
    // Learned box 1 = Росток (1), ..., box 5-6 = Плод (5); matches Lesson & Word Sheet
    const stageIdx = Math.max(1, Math.min(5, info.box || 1));
    counts[stageIdx]++;
  }

  return `
    <div class="card" style="margin-bottom:12px;">
      <h2>${esc(t('gardenTitle', lang))}</h2>
      <p class="muted" style="margin-bottom:14px;">${esc(t('gardenSub', lang))}</p>

      <div style="display:grid;grid-template-columns:repeat(3,1fr);gap:10px;">
        ${stages
          .map((label, sIdx) => `
            <div class="card-soft" style="text-align:center;padding:12px 8px;">
              ${plantSvg(sIdx, 48)}
              <div style="font-size:18px;font-weight:800;margin-top:4px;">${counts[sIdx]}</div>
              <div class="small-note">${esc(label)}</div>
            </div>
          `)
          .join('')}
      </div>
    </div>

    ${entries.length > 0 ? `
      <div class="card">
        <p class="eyebrow">${esc(t('learnedEntries', lang))} (${entries.length})</p>
        <div style="display:flex;flex-wrap:wrap;gap:8px;">
          ${entries
            .slice(0, 36)
            .map(([k, info]) => {
              const wi = Number(k);
              const w = data.words[wi];
              if (!w) return '';
              const stageIdx = Math.max(1, Math.min(5, info.box || 1));
              return `
                <button type="button" class="chip chip-clickable" data-open-word="${wi}">
                  ${plantSvg(stageIdx, 22)}
                  <bdi class="ar" dir="rtl" style="font-size:20px;line-height:1.1;">${esc(wordAr(w))}</bdi>
                  <span>${esc(wordMeaning(w, lang) || '—')}</span>
                </button>
              `;
            })
            .join('')}
        </div>
      </div>
    ` : ''}
  `;
}
