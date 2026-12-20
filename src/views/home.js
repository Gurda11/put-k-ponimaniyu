/**
 * Calm, focused Home Screen:
 * - One primary Hero action ("Продолжить")
 * - Honest progress metrics (Days on path, Real coverage %, Learned entries with honest disclosure)
 * - Verified Daily Guidance ayah with inline Husary player
 * - Clean 2x2 quick links to Review, Dictation, Context Reading, Roots
 */

import { Icons } from '../icons.js';
import { t, formatHijriDate, LOCALE_MAP } from '../i18n.js';
import { esc, renderAyahBlock } from '../components.js';
import { computeCoverage, getDueWordIndices, getCurrentLevel } from '../srs.js';
import { isStorageAvailable } from '../storage.js';

export function renderHomeView(data, state, uiState) {
  const lang = state.lang;
  const loc = LOCALE_MAP[lang] || 'ru-RU';
  const learnedCount = Object.keys(state.learned).length;
  const dueIndices = getDueWordIndices(state, 50);
  const dueCount = dueIndices.length;
  const totalEntries = data.meta.tableEntries;
  const currentLvl = getCurrentLevel(state, totalEntries);
  const coverage = computeCoverage(state, data.words, data.meta.freqSum);
  const coverageStr = coverage.toLocaleString(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
  const daysCount = state.studyDays.length;
  const hijri = formatHijriDate(lang);

  // Determine the single clearest primary action for "Продолжить"
  let primaryAction = 'start-lesson';
  let primaryLabel = learnedCount === 0 ? t('startFirstLesson', lang) : t('continueBtn', lang);
  let primarySub = t('nextLessonHint', lang, state.lessonSize, currentLvl);

  if (state.branch === 'beginner' && state.alphaDone.length < data.alphabet.length) {
    primaryAction = 'open-alphabet';
    primaryLabel = t('continueBtn', lang);
    primarySub = t('beginnerHint', lang, state.alphaDone.length, data.alphabet.length);
  } else if (dueCount > 0) {
    primaryAction = 'open-srs';
    primaryLabel = `${t('continueBtn', lang)} · ${t('quickSrs', lang)}`;
    primarySub = t('dueWordsHint', lang, dueCount);
  }

  // Daily verified Quranic guidance ayah (deterministic by calendar day + user can step to another)
  const refs = data.guidanceRefs;
  const dayNum = Math.floor(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 86400000);
  const guidanceIdx = (dayNum + (uiState.guidanceOffset || 0)) % refs.length;
  const guidanceRef = refs[guidanceIdx] || '1:1';

  return `
    <div style="margin-bottom:14px;">
      <p class="ar greeting-ar" dir="rtl">${esc(t('greeting', lang))}</p>
      ${hijri ? `<p class="small-note" style="margin-top:2px;">${esc(hijri)}</p>` : ''}
    </div>

    ${!isStorageAvailable() ? `
      <div class="card-soft" style="margin-bottom:14px;border-color:var(--gold-border);">
        <p class="small-note">${esc(t('storageUnavailable', lang))}</p>
      </div>
    ` : ''}

    <!-- ONE PRIMARY FOCUS: HERO CONTINUE CARD -->
    <section class="card-hero" aria-label="${esc(t('continueBtn', lang))}">
      <p class="eyebrow">${esc(t('appSubtitle', lang))}</p>
      <h1 class="h1" style="color:var(--on-emerald);margin-bottom:6px;">${esc(t('appName', lang))}</h1>
      <p class="muted" style="margin-bottom:18px;">${esc(primarySub)}</p>
      <button type="button" class="btn btn-hero" data-home-action="${primaryAction}">
        <span>${esc(primaryLabel)}</span>
        ${Icons.arrowRight(18)}
      </button>
      ${dueCount > 0 ? `
        <button type="button" class="btn btn-outline btn-full btn-sm" style="margin-top:10px;" data-home-action="start-lesson">
          <span>${esc(t('startLesson', lang))} (${state.lessonSize})</span>
        </button>
      ` : ''}
    </section>

    <!-- HONEST CALM PROGRESS (NO STREAKS, NO POINTS, NO GUILT) -->
    <section aria-label="${esc(t('coverageLabel', lang))}">
      <div class="stats-grid">
        <div class="stat-tile">
          <div class="stat-value">${daysCount.toLocaleString(loc)}</div>
          <div class="stat-label">${esc(t('daysOnPath', lang))}</div>
        </div>
        <div class="stat-tile">
          <div class="stat-value">${esc(coverageStr)}</div>
          <div class="stat-label">${esc(t('coverageLabel', lang))}</div>
        </div>
        <div class="stat-tile">
          <div class="stat-value">${learnedCount.toLocaleString(loc)}</div>
          <div class="stat-label">${esc(t('learnedEntries', lang))}</div>
        </div>
      </div>

      <div class="card" style="margin-top:10px;padding:14px 16px;">
        <div class="progress-track" role="progressbar" aria-valuenow="${Math.round(coverage)}" aria-valuemin="0" aria-valuemax="100">
          <div class="progress-fill" style="width:${Math.max(coverage > 0 ? 1.5 : 0, coverage).toFixed(2)}%"></div>
        </div>
        <p class="small-note" style="margin-top:8px;">${esc(t('honestCountShort', lang, learnedCount, totalEntries))}</p>
      </div>
    </section>

    <!-- CLEAN 2x2 QUICK PRACTICE SHORTCUTS -->
    <section class="quick-grid" aria-label="${esc(t('navPractice', lang))}">
      <button type="button" class="quick-tile" data-nav="practice" data-practice-tab="srs">
        <span class="quick-icon">${Icons.repeat(19)}</span>
        <span>
          <span style="display:block;">${esc(t('quickSrs', lang))}</span>
          <span class="small-note" style="font-weight:500;">${dueCount > 0 ? dueCount : '—'}</span>
        </span>
      </button>
      <button type="button" class="quick-tile" data-nav="practice" data-practice-tab="dictation">
        <span class="quick-icon">${Icons.headphones(19)}</span>
        <span>${esc(t('quickDictation', lang))}</span>
      </button>
      <button type="button" class="quick-tile" data-nav="practice" data-practice-tab="context">
        <span class="quick-icon">${Icons.bookOpen(19)}</span>
        <span>${esc(t('quickContext', lang))}</span>
      </button>
      <button type="button" class="quick-tile" data-nav="practice" data-practice-tab="roots">
        <span class="quick-icon">${Icons.roots(19)}</span>
        <span>${esc(t('quickRoots', lang))}</span>
      </button>
    </section>

    <div class="hairline"></div>

    <!-- VERIFIED DAILY GUIDANCE AYAH -->
    <section class="card" aria-label="${esc(t('dailyGuidance', lang))}">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
        <div>
          <p class="eyebrow" style="margin:0;">${esc(t('dailyGuidance', lang))}</p>
          <p class="small-note">${esc(t('dailyGuidanceSub', lang))}</p>
        </div>
        <button type="button" class="btn btn-ghost btn-sm" data-next-guidance="1">
          ${Icons.refresh(15)}
          <span>${esc(t('anotherAyah', lang))}</span>
        </button>
      </div>
      ${renderAyahBlock(guidanceRef, data, state, {
        audioId: `guidance-${guidanceRef}`,
        audioError: uiState.audioErrorId === `guidance-${guidanceRef}`,
      })}
    </section>
  `;
}
