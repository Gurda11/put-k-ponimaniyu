/**
 * Learning Path view:
 * - Two paths ("Умею читать" / "Не умею читать"), switchable anytime without losing progress
 * - 51-level RTL snake roadmap (right-to-left flowing rows, 100 entries per level, 20-word milestones)
 */

import { Icons } from '../icons.js';
import { t, LOCALE_MAP } from '../i18n.js';
import { esc } from '../components.js';
import { getCurrentLevel } from '../srs.js';

export function renderPathView(data, state, uiState) {
  const lang = state.lang;
  const loc = LOCALE_MAP[lang] || 'ru-RU';
  const total = data.meta.tableEntries;
  const totalLevels = Math.ceil(total / 100);
  const currentLvl = getCurrentLevel(state, total);
  const learnedCount = Object.keys(state.learned).length;

  // If branch not chosen yet (or user clicked switch)
  if (!state.branch || uiState.choosingBranch) {
    return `
      <div class="card">
        <p class="eyebrow">${esc(t('pathTitle', lang))}</p>
        <h1>${esc(t('pathChooseTitle', lang))}</h1>
        <p class="muted" style="margin-bottom:18px;">${esc(t('pathChooseDesc', lang))}</p>

        <div style="display:grid;gap:12px;">
          <button type="button" class="card-soft" style="text-align:left;cursor:pointer;border:1.5px solid var(--emerald-border);" data-choose-branch="reader">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px;">
              <strong style="font-size:17px;color:var(--ink);">${esc(t('branchReader', lang))}</strong>
              <span class="ar branch-icon">ع</span>
            </div>
            <p class="small-note">${esc(t('branchReaderDesc', lang))}</p>
          </button>

          <button type="button" class="card-soft" style="text-align:left;cursor:pointer;border:1.5px solid var(--gold-border);" data-choose-branch="beginner">
            <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;margin-bottom:4px;">
              <strong style="font-size:17px;color:var(--ink);">${esc(t('branchBeginner', lang))}</strong>
              <span class="ar branch-icon">أ</span>
            </div>
            <p class="small-note">${esc(t('branchBeginnerDesc', lang))}</p>
          </button>
        </div>
      </div>
    `;
  }

  const beginnerActive = state.branch === 'beginner' && state.alphaDone.length < data.alphabet.length;

  // Beginner header block pointing cleanly to Alphabet & 7 Surahs before words
  const beginnerCard =
    state.branch === 'beginner'
      ? `
      <div class="card" style="margin-bottom:14px;${beginnerActive ? 'border-color:var(--gold-fill);box-shadow:0 0 0 3px var(--gold-soft);' : ''}">
        <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:6px;flex-wrap:wrap;">
          <h2 style="margin:0;">${esc(t('libAlphabet', lang))}</h2>
          <div style="display:flex;gap:6px;align-items:center;">
            ${beginnerActive ? `<span class="chip" style="background:var(--gold-fill);color:var(--on-gold);border-color:var(--gold-fill);">${esc(t('youAreHere', lang))}</span>` : ''}
            <span class="chip chip-emerald">${state.alphaDone.length} / ${data.alphabet.length}</span>
          </div>
        </div>
        <p class="small-note" style="margin-bottom:12px;">${esc(t('beginnerHint', lang, state.alphaDone.length, data.alphabet.length))}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-primary btn-sm" data-nav="library" data-library-tab="alphabet">${esc(t('libAlphabet', lang))}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-nav="library" data-library-tab="surahs">${esc(t('libSurahs', lang))}</button>
        </div>
      </div>
    `
      : '';

  // Build RTL snake rows (3 levels per row: even rows RTL right->left, odd rows LTR left->right)
  const rows = [];
  for (let lvl = 1; lvl <= totalLevels; lvl += 3) {
    const rowIndex = Math.floor((lvl - 1) / 3);
    const isRtl = rowIndex % 2 === 0;
    const chunk = [];
    for (let k = 0; k < 3 && lvl + k <= totalLevels; k++) {
      const n = lvl + k;
      const start = (n - 1) * 100;
      const end = Math.min(n * 100, total);
      const count = end - start;
      let done = 0;
      for (let i = start; i < end; i++) if (state.learned[String(i)]) done++;
      const pct = count ? Math.round((done / count) * 100) : 0;
      const isCur = !beginnerActive && n === currentLvl;
      const isDone = done >= count;
      const gatesDone = Math.floor(done / 20);
      const gatesTotal = Math.ceil(count / 20);

      chunk.push(`
        <button type="button" class="level-node ${isCur ? 'is-current' : ''} ${isDone ? 'is-done' : ''}" data-start-level="${n}">
          <span style="font-size:12px;font-weight:700;color:var(--ink-secondary);">${esc(t('levelLabel', lang))} ${n}</span>
          <strong style="font-size:17px;">${done}/${count}</strong>
          <div class="progress-track" style="height:5px;width:100%;">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
          <span style="font-size:11px;color:var(--ink-secondary);">
            ${isCur ? esc(t('youAreHere', lang)) : `${esc(t('gateLabel', lang))}: ${gatesDone}/${gatesTotal}`}
          </span>
        </button>
      `);
    }
    const lastInRow = Math.min(lvl + 2, totalLevels);
    const dirLabel = isRtl
      ? `<span>← ${lastInRow}</span><span>${lvl} ←</span>`
      : `<span>→ ${lvl}</span><span>${lastInRow} →</span>`;
    rows.push(`
      <div class="snake-block">
        <div class="snake-dir-hint" aria-hidden="true">${dirLabel}</div>
        <div class="snake-row ${isRtl ? 'rtl' : 'ltr'}">${chunk.join('')}</div>
      </div>
    `);
  }

  return `
    <div class="card" style="margin-bottom:14px;">
      <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:10px;flex-wrap:wrap;">
        <div>
          <p class="eyebrow" style="margin:0 0 4px;">${esc(t('pathTitle', lang))}</p>
          <h1 style="margin:0 0 4px;">${esc(state.branch === 'reader' ? t('branchReader', lang) : t('branchBeginner', lang))}</h1>
          <p class="small-note">${esc(t('rtlSnakeHint', lang))}</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm btn-nowrap" data-open-branch-picker="1">${esc(t('switchBranch', lang))}</button>
      </div>
      <div class="hairline" style="margin:12px 0;"></div>
      <p class="small-note">${esc(t('honestCountCompact', lang))} · ${learnedCount.toLocaleString(loc)} / ${total.toLocaleString(loc)}</p>
    </div>

    ${beginnerCard}

    <div aria-label="${esc(t('pathTitle', lang))}">
      ${rows.join('')}
    </div>
  `;
}
