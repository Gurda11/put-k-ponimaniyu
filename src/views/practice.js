/**
 * Practice Hub:
 * 1. SRS Review — 3 calm buttons ("Не знаю" / "Изучаю" / "Знаю"), hidden intervals
 * 2. Dictation ("Диктант") — by Quranic ayahs with inline Husary audio, choose OR write Arabic word!
 * 3. Context Reading ("Чтение в контексте") — only learned words & verified ayahs
 * 4. Roots & Word Families ("Корни и семьи") — full searchable corpus root tree
 */

import { Icons } from '../icons.js';
import { t, normalizeArabic, findWordTokenIndex, formatSurahAyah } from '../i18n.js';
import {
  esc,
  shuffle,
  wordAr,
  wordMeaning,
  wordPos,
  wordRoot,
  wordFreq,
  wordAyahRef,
  wordTranslit,
  renderAyahBlock,
} from '../components.js';
import { getDueWordIndices, getAllLearnedIndices } from '../srs.js';

/**
 * Build a verified Ayah Dictation item with inline Husary audio.
 * Picks a word whose ayah exists in GA and has an exact token match to blank out!
 */
export function buildDictationItem(data, state, scope = 'auto', prevWi = -1) {
  const learned = getAllLearnedIndices(state);
  const useLearned = scope === 'learned' || (scope === 'auto' && learned.length >= 4);
  const candidates = (useLearned && learned.length >= 1 ? learned : Array.from({ length: 120 }, (_, i) => i))
    .filter((wi) => {
      if (wi === prevWi && learned.length > 1) return false;
      const w = data.words[wi];
      if (!w) return false;
      const ref = wordAyahRef(w);
      const ay = data.ayahs[ref];
      if (!ay || !ay[0]) return false;
      return findWordTokenIndex(ay[0], wordAr(w)) >= 0;
    });

  const pool = candidates.length ? candidates : [0, 1, 2, 3, 4];
  const wi = pool[Math.floor(Math.random() * pool.length)];
  const w = data.words[wi];
  const ref = wordAyahRef(w);
  const ay = data.ayahs[ref];
  const tokens = ay[0].split(/\s+/).filter(Boolean);
  const blankIndex = findWordTokenIndex(ay[0], wordAr(w));
  const targetToken = tokens[blankIndex] || wordAr(w);

  // Build 4 distinct Arabic choices (exact target token + 3 distractors from other words)
  const opts = [targetToken];
  const usedNorm = new Set([normalizeArabic(targetToken)]);
  const distractorSource = shuffle(pool.length >= 8 ? pool : Array.from({ length: 80 }, (_, i) => i));
  for (const di of distractorSource) {
    if (opts.length >= 4) break;
    const dw = wordAr(data.words[di]);
    const dn = normalizeArabic(dw);
    if (dw && dn && !usedNorm.has(dn)) {
      usedNorm.add(dn);
      opts.push(dw);
    }
  }

  return {
    wi,
    ref,
    blankIndex,
    targetToken,
    options: shuffle(opts),
    answered: false,
    isCorrect: false,
    picked: null,
    typed: '',
    showHint: false,
  };
}

let rootIndexCache = null;
export function getRootIndex(data) {
  if (rootIndexCache) return rootIndexCache;
  const map = new Map();
  data.words.forEach((w, idx) => {
    const r = wordRoot(w);
    if (!r) return;
    if (!map.has(r)) map.set(r, []);
    map.get(r).push(idx);
  });
  const sorted = Array.from(map.entries()).sort((a, b) => b[1].length - a[1].length);
  rootIndexCache = { map, sorted };
  return rootIndexCache;
}

export function renderPracticeView(data, state, uiState) {
  const lang = state.lang;
  const tab = uiState.practiceTab || 'srs';

  const tabsHtml = `
    <div class="segmented" role="tablist">
      <button type="button" class="seg-btn" role="tab" aria-selected="${tab === 'srs'}" data-practice-tab="srs">${esc(t('quickSrs', lang))}</button>
      <button type="button" class="seg-btn" role="tab" aria-selected="${tab === 'dictation'}" data-practice-tab="dictation">${esc(t('quickDictation', lang))}</button>
      <button type="button" class="seg-btn" role="tab" aria-selected="${tab === 'context'}" data-practice-tab="context">${esc(t('quickContext', lang))}</button>
      <button type="button" class="seg-btn" role="tab" aria-selected="${tab === 'roots'}" data-practice-tab="roots">${esc(t('quickRoots', lang))}</button>
    </div>
  `;

  if (tab === 'srs') return tabsHtml + renderSrsTab(data, state, uiState);
  if (tab === 'dictation') return tabsHtml + renderDictationTab(data, state, uiState);
  if (tab === 'context') return tabsHtml + renderContextTab(data, state, uiState);
  return tabsHtml + renderRootsTab(data, state, uiState);
}

function renderSrsTab(data, state, uiState) {
  const lang = state.lang;
  const due = getDueWordIndices(state, 30);
  const allLearned = getAllLearnedIndices(state);
  const queue = uiState.srsQueue && uiState.srsQueue.length ? uiState.srsQueue : due;
  const pos = uiState.srsPos || 0;
  const reviewed = uiState.srsReviewed || 0;

  if (allLearned.length === 0) {
    return `
      <div class="card">
        <h2>${esc(t('srsTitle', lang))}</h2>
        <p class="muted" style="margin-bottom:16px;">${esc(t('srsEmpty', lang))}</p>
        <button type="button" class="btn btn-primary btn-full" data-home-action="start-lesson">${esc(t('startFirstLesson', lang))}</button>
      </div>
    `;
  }

  if (pos >= queue.length) {
    return `
      <div class="card" style="text-align:center;">
        <h2>${esc(t('srsTitle', lang))}</h2>
        <p class="muted" style="margin-bottom:16px;">${esc(reviewed > 0 ? t('srsDone', lang, reviewed) : t('srsEmpty', lang))}</p>
        <div style="display:grid;gap:10px;">
          <button type="button" class="btn btn-primary btn-full" data-home-action="start-lesson">${esc(t('startLesson', lang))}</button>
          <button type="button" class="btn btn-secondary btn-full" data-srs-free-practice="1">${esc(t('srsPracticeAny', lang))}</button>
        </div>
      </div>
    `;
  }

  const wi = queue[pos];
  const w = data.words[wi];
  const revealed = !!uiState.srsRevealed;
  const meaning = wordMeaning(w, lang);
  const root = wordRoot(w);
  const tr = wordTranslit(w, lang);

  return `
    <div class="card">
      <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
        <p class="eyebrow" style="margin:0;">${esc(t('srsTitle', lang))}</p>
        <span class="chip">${pos + 1} / ${queue.length}</span>
      </div>
      <p class="small-note" style="margin-bottom:14px;">${esc(t('srsDesc', lang))}</p>

      ${!revealed ? `
        <button type="button" class="srs-flashcard rise" data-srs-reveal="1">
          <p class="ar ar-word-lg" dir="rtl" style="margin:0;">${esc(wordAr(w))}</p>
          ${state.showTranslit && tr ? `<p class="muted" style="margin-top:4px;">${esc(tr)}</p>` : ''}
          <p class="small-note" style="margin-top:10px;opacity:0.85;">${esc(t('tapCardReveal', lang))}</p>
        </button>
      ` : `
        <div class="card-soft rise" style="text-align:center;padding:20px 16px;">
          <p class="ar ar-word-lg" dir="rtl" style="margin:0;">${esc(wordAr(w))}</p>
          ${state.showTranslit && tr ? `<p class="muted" style="margin-top:4px;">${esc(tr)}</p>` : ''}
          <div class="hairline" style="margin:12px 0;"></div>
          <p style="font-size:22px;font-weight:800;margin:0 0 8px;">${meaning ? esc(meaning) : `<span class="small-note">${esc(t('noMeaningSource', lang))}</span>`}</p>
          <div style="display:flex;justify-content:center;gap:6px;flex-wrap:wrap;">
            ${wordPos(w, lang) ? `<span class="chip">${esc(wordPos(w, lang))}</span>` : ''}
            ${root ? `<button type="button" class="chip chip-clickable chip-emerald" data-open-root="${esc(root)}">${esc(t('rootLabel', lang))}: <bdi class="ar" dir="rtl" style="font-size:18px;line-height:1.1;">${esc(root)}</bdi></button>` : ''}
            <button type="button" class="chip chip-clickable" data-open-word="${wi}">${esc(t('inAyah', lang))}</button>
          </div>
        </div>
      `}

      <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-top:10px;">
        <button type="button" class="btn btn-secondary btn-sm btn-nowrap" data-speak-word="${esc(wordAr(w))}" data-speak-slow="0">${Icons.volume(15)} <span>${esc(t('listenWord', lang))}</span></button>
        <button type="button" class="btn btn-secondary btn-sm btn-nowrap" data-speak-word="${esc(wordAr(w))}" data-speak-slow="1">${Icons.tempo(15)} <span>${esc(t('listenWordSlow', lang))}</span></button>
      </div>

      ${!revealed ? `
        <button type="button" class="btn btn-outline btn-full" style="margin-top:10px;" data-srs-reveal="1">
          ${esc(t('srsShowAnswer', lang))}
        </button>
      ` : ''}

      <!-- 3 CALM SRS BUTTONS, INTERVALS COMPLETELY HIDDEN -->
      <div class="srs-grid">
        <button type="button" class="srs-btn" ${!revealed ? 'disabled' : ''} data-srs-grade="dont">${esc(t('srsDontKnow', lang))}</button>
        <button type="button" class="srs-btn" ${!revealed ? 'disabled' : ''} data-srs-grade="learning">${esc(t('srsLearning', lang))}</button>
        <button type="button" class="srs-btn srs-know" ${!revealed ? 'disabled' : ''} data-srs-grade="know">${esc(t('srsKnow', lang))}</button>
      </div>
    </div>
  `;
}

function renderDictationTab(data, state, uiState) {
  const lang = state.lang;
  const mode = uiState.dictMode || 'choose'; // 'choose' | 'write'
  const scope = uiState.dictScope || 'auto'; // 'auto' | 'learned' | 'top'
  const learnedCount = Object.keys(state.learned).length;
  const item = uiState.dictItem;
  if (!item) return '';
  const w = data.words[item.wi];
  const meaning = wordMeaning(w, lang);

  // Quick Arabic letters derived from target word + extra letters to help iPhone/desktop users type Arabic easily
  const targetLetters = Array.from(new Set(normalizeArabic(item.targetToken).split('').filter((c) => /[\u0621-\u064A]/.test(c))));
  const helperLetters = Array.from(new Set([...targetLetters, 'ا', 'ل', 'م', 'ن', 'و', 'ي'])).slice(0, 8);
  const inputStatusCls = item.answered ? (item.isCorrect ? ' is-correct' : ' is-wrong') : '';

  return `
    <div class="card">
      <h2>${esc(t('dictTitle', lang))}</h2>
      <p class="small-note" style="margin-bottom:12px;">${esc(t('dictDesc', lang))}</p>

      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:14px;">
        <button type="button" class="seg-btn" aria-pressed="${mode === 'choose'}" data-dict-mode="choose">${esc(t('dictModeChoose', lang))}</button>
        <button type="button" class="seg-btn" aria-pressed="${mode === 'write'}" data-dict-mode="write">${esc(t('dictModeWrite', lang))}</button>
        ${learnedCount >= 4 ? `
          <button type="button" class="seg-btn" aria-pressed="${scope === 'learned' || scope === 'auto'}" data-dict-scope="learned">${esc(t('dictScopeLearned', lang))} (${learnedCount})</button>
          <button type="button" class="seg-btn" aria-pressed="${scope === 'top'}" data-dict-scope="top">${esc(t('dictScopeTop', lang))}</button>
        ` : ''}
      </div>

      <div class="card-soft">
        ${renderAyahBlock(item.ref, data, state, {
          blankIndex: item.answered ? -1 : item.blankIndex,
          highlightIndex: item.answered ? item.blankIndex : -1,
          hideTranslation: !item.answered && !item.showHint,
          audioId: `dict-ayah-${item.ref}`,
          audioError: uiState.audioErrorId === `dict-ayah-${item.ref}`,
        })}
      </div>

      ${!item.answered ? `
        <div style="margin-top:10px;display:flex;justify-content:space-between;align-items:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-ghost btn-sm" data-dict-hint="1">${esc(t('dictShowHint', lang))}</button>
          ${item.showHint && meaning ? `<span class="chip chip-emerald">${esc(meaning)}</span>` : ''}
        </div>
      ` : ''}

      <div style="margin-top:14px;">
        ${mode === 'choose' ? `
          <div class="option-list">
            ${item.options
              .map((opt, idx) => {
                let cls = 'option-btn';
                if (item.answered) {
                  if (normalizeArabic(opt) === normalizeArabic(item.targetToken)) cls += ' is-correct';
                  else if (opt === item.picked) cls += ' is-wrong';
                }
                return `<button type="button" class="${cls}" style="text-align:center;" ${item.answered ? 'disabled' : ''} data-dict-pick="${idx}">
                  <span class="ar ar-word-md" dir="rtl">${esc(opt)}</span>
                </button>`;
              })
              .join('')}
          </div>
        ` : `
          <form data-dict-write-form="1" style="display:grid;gap:10px;">
            <input type="text" class="input input-ar${inputStatusCls}" dir="rtl" autocomplete="off" autocorrect="off" spellcheck="false"
              name="arabicAnswer"
              value="${esc(item.typed || '')}"
              ${item.answered ? 'disabled' : ''}
              placeholder="${esc(t('dictInputPlaceholder', lang))}">
            ${!item.answered ? `
              <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;direction:rtl;">
                ${helperLetters.map((ch) => `<button type="button" class="chip chip-clickable" style="min-width:38px;min-height:38px;justify-content:center;font-family:var(--font-ar);font-size:21px;" data-dict-key="${esc(ch)}">${esc(ch)}</button>`).join('')}
                <button type="button" class="chip chip-clickable" style="min-height:38px;" data-dict-key="BACKSPACE">⌫</button>
              </div>
              <button type="submit" class="btn btn-primary btn-full">${esc(t('dictCheck', lang))}</button>
            ` : ''}
          </form>
        `}
      </div>

      ${item.answered ? `
        <div class="card-soft rise" style="margin-top:14px;border-color:${item.isCorrect ? 'var(--done-border)' : 'var(--danger)'};background:${item.isCorrect ? 'var(--done-bg)' : 'var(--danger-soft)'};">
          <p style="margin:0 0 6px;font-weight:800;color:${item.isCorrect ? 'var(--done-ink)' : 'var(--danger)'};">
            ${item.isCorrect ? esc(uiState.dictAutoPending ? t('dictAutoNext', lang) : t('dictCorrect', lang)) : `${esc(t('dictWrong', lang))} <bdi class="ar" dir="rtl" style="font-size:26px;color:var(--ink);">${esc(item.targetToken)}</bdi>`}
          </p>
          ${meaning ? `<p class="small-note" style="margin-bottom:10px;"><bdi class="ar" dir="rtl" style="font-size:22px;">${esc(wordAr(w))}</bdi> — <strong>${esc(meaning)}</strong></p>` : ''}
          <div style="display:flex;gap:8px;">
            ${uiState.dictAutoPending ? `<button type="button" class="btn btn-secondary btn-sm btn-nowrap" data-dict-stay="1">${esc(t('stayOnAyah', lang))}</button>` : ''}
            <button type="button" class="btn btn-primary btn-full" data-dict-next="1">
              <span>${esc(t('dictNextAyah', lang))}</span>
              ${Icons.arrowRight(17)}
            </button>
          </div>
        </div>
      ` : ''}

      <p class="small-note" style="margin-top:14px;">${esc(t('teacherNote', lang))}</p>
    </div>
  `;
}

function renderContextTab(data, state, uiState) {
  const lang = state.lang;
  const knownSet = new Set(Object.keys(state.learned).map(Number));

  const unlocked = [];
  let nearest = null;

  for (const [ref, idxs] of data.contextAyahs) {
    if (!idxs.length) continue;
    let have = 0;
    for (const i of idxs) if (knownSet.has(i)) have++;
    if (have === idxs.length) {
      unlocked.push([ref, idxs]);
    } else if (!nearest || (idxs.length - have) < (nearest.total - nearest.have)) {
      nearest = { ref, have, total: idxs.length };
    }
  }

  const limit = uiState.contextLimit || 8;

  return `
    <div class="card" style="margin-bottom:12px;">
      <h2>${esc(t('ctxTitle', lang))}</h2>
      <p class="muted">${esc(t('ctxDesc', lang, unlocked.length, data.contextAyahs.length))}</p>
      ${nearest ? `<p class="small-note" style="margin-top:8px;"><strong>${esc(t('ctxNearest', lang, formatSurahAyah(nearest.ref, lang), nearest.have, nearest.total))}</strong></p>` : ''}
    </div>

    ${unlocked.length === 0 ? `
      <div class="card">
        <p class="muted" style="margin-bottom:14px;">${esc(t('ctxNoneInLesson', lang))}</p>
        <button type="button" class="btn btn-primary btn-full" data-home-action="start-lesson">${esc(t('startLesson', lang))}</button>
      </div>
    ` : `
      ${unlocked
        .slice(0, limit)
        .map(([ref, idxs]) => `
          <div class="card">
            ${renderAyahBlock(ref, data, state, {
              showWords: idxs,
              audioId: `ctx-${ref}`,
              audioError: uiState.audioErrorId === `ctx-${ref}`,
            })}
          </div>
        `)
        .join('')}
      ${unlocked.length > limit ? `
        <button type="button" class="btn btn-secondary btn-full" style="margin-top:12px;" data-context-more="1">
          ${esc(t('showMore', lang))} (${unlocked.length - limit})
        </button>
      ` : ''}
    `}
  `;
}

function renderRootsTab(data, state, uiState) {
  const lang = state.lang;
  const { map, sorted } = getRootIndex(data);
  const query = (uiState.rootQuery || '').trim();
  const normQ = normalizeArabic(query);
  const lowQ = query.toLowerCase();

  let list = sorted;
  if (query) {
    list = sorted.filter(([root, idxs]) => {
      if (root.includes(query) || (normQ && normalizeArabic(root).includes(normQ))) return true;
      return idxs.some((wi) => {
        const w = data.words[wi];
        return (
          (normQ && normalizeArabic(wordAr(w)).includes(normQ)) ||
          (w[3] || '').toLowerCase().includes(lowQ) ||
          (w[4] || '').toLowerCase().includes(lowQ) ||
          (w[5] || '').toLowerCase().includes(lowQ)
        );
      });
    });
  }

  const listKeys = new Set(list.map(([r]) => r));
  const selectedRoot = uiState.selectedRoot && listKeys.has(uiState.selectedRoot)
    ? uiState.selectedRoot
    : list[0]?.[0] || '';
  const family = selectedRoot ? map.get(selectedRoot) || [] : [];
  const visibleLimit = uiState.rootsExpanded ? 36 : 12;

  return `
    <div class="card">
      <h2>${esc(t('rootsTitle', lang))}</h2>
      <p class="small-note" style="margin-bottom:12px;">${esc(t('rootsDesc', lang))}</p>
      <input type="search" class="input" data-root-search="1" value="${esc(query)}" placeholder="${esc(t('rootsSearch', lang))}">

      <div style="display:flex;flex-wrap:wrap;gap:6px;margin-top:12px;">
        ${list
          .slice(0, visibleLimit)
          .map(([root, idxs]) => {
            const isSel = root === selectedRoot;
            return `
              <button type="button" class="chip chip-clickable" ${isSel ? 'style="background:var(--gold-fill);color:var(--on-gold);border-color:var(--gold-fill);"' : ''} data-select-root="${esc(root)}">
                <bdi class="ar" dir="rtl" style="font-size:19px;line-height:1.15;">${esc(root)}</bdi>
                <span style="font-size:12px;opacity:0.85;">${idxs.length}</span>
              </button>
            `;
          })
          .join('')}
        ${list.length === 0 ? `<p class="small-note">${esc(t('nothingFound', lang))}</p>` : ''}
      </div>
      ${list.length > 12 ? `
        <button type="button" class="btn btn-ghost btn-sm" style="margin-top:6px;" data-roots-more="1">
          ${uiState.rootsExpanded ? '−' : `+ ${esc(t('showMore', lang))} (${Math.min(24, list.length - 12)})`}
        </button>
      ` : ''}
    </div>

    ${selectedRoot ? `
      <div class="card" style="margin-top:12px;">
        <div style="text-align:center;margin-bottom:14px;">
          <span class="chip chip-emerald" style="padding:6px 22px;">
            <bdi class="ar" dir="rtl" style="font-size:34px;line-height:1.4;">${esc(selectedRoot)}</bdi>
          </span>
          <p class="small-note" style="margin-top:6px;">${esc(t('rootsCount', lang, family.length))}</p>
        </div>

        ${family
          .map((wi) => {
            const w = data.words[wi];
            const isL = !!state.learned[String(wi)];
            const m = wordMeaning(w, lang);
            return `
              <button type="button" class="word-row" data-open-word="${wi}">
                <div style="min-width:0;">
                  <div style="font-weight:700;font-size:15px;">${m ? esc(m) : '—'}${isL ? ' ✓' : ''}</div>
                  <div class="small-note">${[wordPos(w, lang), t('freqLabel', lang, wordFreq(w))].filter(Boolean).join(' · ')}</div>
                </div>
                <span class="ar ar-word-md" dir="rtl" style="flex-shrink:0;">${esc(wordAr(w))}</span>
              </button>
            `;
          })
          .join('')}
      </div>
    ` : ''}
  `;
}
