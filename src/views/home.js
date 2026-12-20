/**
 * Living, serene, master-crafted Home Screen:
 * - Greeting + clean Hijri date + minimal diamond hairline
 * - Living Garden Hero with ONE big burnished-gold "Продолжить" CTA + Smart Ayah-Unlock nudge
 * - Circular Coverage Ring + Calm Weekly Rhythm + "Слово дня" Parchment Card + Al-Fatiha goal
 * - Curated Verified Daily Guidance Ayah with inline Husary player
 * - Vibrant Jewel-Toned Sections Hub (Alphabet, 7 Surahs, Practice/Dictation, Tajwid, Grammar, Roots & 18,993 Forms)
 * - Calm Milestones ("Вехи пути") — no streaks, no timers, no guilt
 */

import { Icons, plantSvg } from '../icons.js';
import { t, formatHijriDate, LOCALE_MAP } from '../i18n.js';
import {
  esc,
  wordAr,
  wordMeaning,
  wordTranslit,
  renderAyahBlock,
  renderCoverageRing,
} from '../components.js';
import { computeCoverage, getCurrentLevel } from '../srs.js';
import {
  getGardenOverview,
  getWordOfTheDayIdx,
  getWeeklyRhythm,
  computeMilestones,
  getSmartHomeRecommendation,
} from '../algorithms.js';
import { isStorageAvailable } from '../storage.js';

export function renderHomeView(data, state, uiState) {
  const lang = state.lang;
  const loc = LOCALE_MAP[lang] || 'ru-RU';
  const learnedCount = Object.keys(state.learned).length;
  const totalEntries = data.meta.tableEntries;
  const currentLvl = getCurrentLevel(state, totalEntries);
  const coverage = computeCoverage(state, data.words, data.meta.freqSum);
  const coverageStr = coverage.toLocaleString(loc, { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + '%';
  const daysCount = state.studyDays.length;
  const hijri = formatHijriDate(lang);

  const rec = getSmartHomeRecommendation(state, data);
  const garden = getGardenOverview(state);
  const gardenStageName = t('gardenStages', lang)[garden.stage] || '';
  const wotdIdx = getWordOfTheDayIdx(data);
  const wotd = data.words[wotdIdx];
  const week = getWeeklyRhythm(state, lang);
  const milestones = computeMilestones(state, data);
  const milestonesDone = milestones.filter((m) => m.done).length;
  const upcomingMilestones = milestones.filter((m) => !m.done).slice(0, 3);

  // Single clearest primary CTA
  let primaryAction = 'start-lesson';
  let primaryLabel = learnedCount === 0 ? t('startFirstLesson', lang) : t('continueBtn', lang);
  let primarySub = t('nextLessonHint', lang, state.lessonSize, currentLvl);

  if (state.branch === 'beginner' && state.alphaDone.length < data.alphabet.length) {
    primaryAction = 'open-alphabet';
    primaryLabel = t('continueBtn', lang);
    primarySub = t('beginnerHint', lang, state.alphaDone.length, data.alphabet.length);
  } else if (rec.dueCount > 0) {
    primaryAction = 'open-srs';
    primaryLabel = `${t('continueBtn', lang)} · ${t('quickSrs', lang)}`;
    primarySub = t('dueWordsHint', lang, rec.dueCount);
  }

  // Daily curated verified guidance ayah
  const refs = data.guidanceRefs;
  const dayNum = Math.floor(Date.UTC(new Date().getFullYear(), new Date().getMonth(), new Date().getDate()) / 86400000);
  const guidanceIdx = (dayNum + (uiState.guidanceOffset || 0)) % refs.length;
  const guidanceRef = refs[guidanceIdx] || '1:1';

  const fatiha = rec.fatiha;
  const fatihaName = fatiha ? (lang === 'de' ? fatiha.de : lang === 'en' ? fatiha.en : fatiha.ru) : '';

  return `
    <!-- GREETING + HIJRI DATE -->
    <div class="greeting-block rise">
      <p class="ar greeting-ar" dir="rtl">${esc(t('greeting', lang))}</p>
      ${hijri ? `<p class="small-note" style="margin-top:2px;">${esc(hijri)}</p>` : ''}
      <div class="diamond-divider" aria-hidden="true"><span>◦ ◇ ◦</span></div>
    </div>

    ${!isStorageAvailable() ? `
      <div class="card-soft" style="margin-bottom:12px;border-color:var(--gold-border);">
        <p class="small-note">${esc(t('storageUnavailable', lang))}</p>
      </div>
    ` : ''}

    ${data.meta.previewSlice ? `
      <div class="card-soft" style="margin-bottom:12px;border-color:var(--gold-border);">
        <p class="small-note">${esc(t('previewBanner', lang))}</p>
      </div>
    ` : ''}

    <!-- LIVING GARDEN & PRIMARY CONTINUE HERO -->
    <section class="card rise" aria-label="${esc(t('continueBtn', lang))}">
      <div style="display:flex;align-items:center;gap:14px;margin-bottom:14px;">
        <span class="plant-sway">${plantSvg(garden.stage, 58)}</span>
        <div style="min-width:0;flex:1;">
          <p class="eyebrow" style="margin:0 0 2px;">${esc(t('libGarden', lang))} · ${esc(gardenStageName)}</p>
          <h1 style="margin:0 0 3px;font-size:20px;">${garden.count > 0 ? esc(t('gardenPlantsCount', lang, garden.count)) : esc(t('gardenEmptyHint', lang))}</h1>
          <p class="small-note">${esc(primarySub)}</p>
        </div>
      </div>

      <div style="display:grid;gap:8px;">
        <button type="button" class="btn btn-primary btn-full btn-nowrap" data-home-action="${primaryAction}">
          <span>${esc(primaryLabel)}</span>
          ${Icons.arrowRight(18)}
        </button>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${rec.dueCount > 0 ? `
            <button type="button" class="btn btn-outline btn-sm" style="flex:1;" data-home-action="start-lesson">
              <span>${esc(t('startLesson', lang))} (${state.lessonSize})</span>
            </button>
          ` : ''}
          <button type="button" class="btn btn-secondary btn-sm btn-nowrap" style="flex:1;" data-nav="library" data-library-tab="garden">
            <span>${esc(t('libGarden', lang))}</span>
          </button>
        </div>
      </div>

      ${rec.nextAyah && rec.nextAyah.missing.length <= 4 ? `
        <div class="card-soft" style="margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <p class="small-note" style="flex:1;min-width:160px;">
            <strong>${esc(t('unlockAyahTitle', lang, rec.nextAyah.ref, rec.nextAyah.missing.length))}</strong>
          </p>
          <button type="button" class="btn btn-secondary btn-sm btn-nowrap" data-unlock-ayah-words="${rec.nextAyah.missing.join(',')}">
            <span>${esc(t('unlockAyahBtn', lang))}</span>
          </button>
        </div>
      ` : ''}
    </section>

    <!-- PROGRESS RING + WEEKLY RHYTHM + WORD OF THE DAY -->
    <section class="card rise" aria-label="${esc(t('coverageLabel', lang))}">
      <div class="ring-row">
        ${renderCoverageRing(coverage, 64)}
        <div style="min-width:0;flex:1;">
          <div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;">
            <strong style="font-size:26px;letter-spacing:-0.02em;">${esc(coverageStr)}</strong>
            <span class="small-note">${esc(t('coverageLabel', lang))}</span>
          </div>
          <p class="small-note" style="margin-top:2px;">
            ${learnedCount.toLocaleString(loc)} / ${totalEntries.toLocaleString(loc)} · ${esc(t('levelLabel', lang))} ${currentLvl} · <span style="white-space:nowrap;">${esc(t('daysOnPath', lang))}: <strong>${daysCount.toLocaleString(loc)}</strong></span>
          </p>
        </div>
      </div>

      <!-- Calm Weekly Presence Strip -->
      <div class="week-strip" aria-label="${esc(t('weeklyRhythm', lang))}">
        ${week
          .map((d) => `
            <div class="week-day">
              <span>${esc(d.label)}</span>
              <span class="week-dot ${d.done ? 'is-done' : ''} ${d.isToday ? 'is-today' : ''}">
                ${d.done ? Icons.check(14) : ''}
              </span>
            </div>
          `)
          .join('')}
      </div>

      <p class="small-note" style="margin-top:10px;">${esc(t('gateInsight', lang, rec.toNextGate, rec.nextGate))}</p>

      <!-- WORD OF THE DAY (Crisp #FAF7F0 Parchment Card like IMG_4181) -->
      ${wotd ? `
        <div style="margin-top:14px;">
          <button type="button" class="wotd-btn" data-open-word="${wotdIdx}">
            <span class="ar" dir="rtl" style="font-size:34px;line-height:1.4;flex-shrink:0;">${esc(wordAr(wotd))}</span>
            <span style="min-width:0;flex:1;">
              <span style="display:block;font-size:11px;font-weight:800;letter-spacing:.07em;text-transform:uppercase;color:#46544D;">${esc(t('wordOfDay', lang))}</span>
              <span style="display:block;font-size:16px;font-weight:800;color:#16221C;">${esc(wordMeaning(wotd, lang))}</span>
              ${state.showTranslit ? `<span style="display:block;font-size:13px;color:#46544D;">${esc(wordTranslit(wotd, lang))} · ${wotd[1]}×</span>` : ''}
            </span>
            <span style="color:#46544D;flex-shrink:0;">${Icons.arrowRight(18)}</span>
          </button>
        </div>
      ` : ''}

      ${fatiha ? `
        <div style="margin-top:12px;display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap;">
          <p class="small-note" style="flex:1;min-width:170px;">${esc(t('surahGoalLine', lang, fatihaName, fatiha.learnedWords, fatiha.totalWords))}</p>
          <button type="button" class="btn btn-outline btn-sm btn-nowrap" data-open-surah-idx="0">${esc(t('openSurahBtn', lang))}</button>
        </div>
      ` : ''}

      <div class="hairline" style="margin:12px 0 8px;"></div>
      <p class="small-note">${esc(t('honestCountCompact', lang))}</p>
    </section>

    <!-- VERIFIED DAILY GUIDANCE AYAH -->
    <section class="card rise" aria-label="${esc(t('dailyGuidance', lang))}">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:10px;">
        <div style="min-width:0;">
          <p class="eyebrow" style="margin:0;">${esc(t('dailyGuidance', lang))}</p>
          <p class="small-note">${esc(t('dailyGuidanceSub', lang))}</p>
        </div>
        <button type="button" class="btn btn-secondary btn-sm btn-nowrap" data-next-guidance="1">
          ${Icons.refresh(15)}
          <span>${esc(t('anotherAyah', lang))}</span>
        </button>
      </div>
      ${renderAyahBlock(guidanceRef, data, state, {
        audioId: `guidance-${guidanceRef}`,
        audioError: uiState.audioErrorId === `guidance-${guidanceRef}`,
      })}
    </section>

    <!-- JEWEL-TONED SECTIONS HUB (Clean typography, zero broken word-wraps!) -->
    <section class="rise" style="margin-top:16px;" aria-label="${esc(t('sectionsTitle', lang))}">
      <h2 style="margin:0 0 10px 4px;">${esc(t('sectionsTitle', lang))}</h2>

      <button type="button" class="section-banner" data-nav="library" data-library-tab="alphabet">
        <span style="display:flex;align-items:center;gap:12px;min-width:0;">
          <span class="ar" style="padding:4px 12px;border-radius:999px;background:rgba(255,255,255,0.14);font-size:20px;line-height:1.3;flex-shrink:0;">ا ب ت</span>
          <span style="min-width:0;">
            <span style="display:block;font-size:16px;font-weight:800;">${esc(t('libAlphabet', lang))}</span>
            <span style="display:block;font-size:12.5px;opacity:0.9;">${state.alphaDone.length} / ${data.alphabet.length}</span>
          </span>
        </span>
        ${Icons.arrowRight(18)}
      </button>

      <div class="sections-grid">
        <button type="button" class="sec-tile sec-tile-emerald" data-nav="library" data-library-tab="surahs">
          <div class="sec-tile-head">
            <span class="sec-tile-icon">${Icons.bookOpen(19)}</span>
            ${Icons.arrowRight(16)}
          </div>
          <div>
            <div class="sec-tile-title">${esc(t('libSurahs', lang))}</div>
            <div class="sec-tile-sub">${data.surahs.length} · ${fatiha ? `${fatiha.learnedWords}/${fatiha.totalWords}` : ''}</div>
          </div>
        </button>

        <button type="button" class="sec-tile sec-tile-gold" data-nav="practice" data-practice-tab="dictation">
          <div class="sec-tile-head">
            <span class="sec-tile-icon">${Icons.headphones(19)}</span>
            ${Icons.arrowRight(16)}
          </div>
          <div>
            <div class="sec-tile-title">${esc(t('quickDictation', lang))}</div>
            <div class="sec-tile-sub">${esc(t('quickSrs', lang))}: ${rec.dueCount}</div>
          </div>
        </button>

        <button type="button" class="sec-tile sec-tile-teal" data-nav="library" data-library-tab="tajwid">
          <div class="sec-tile-head">
            <span class="sec-tile-icon">${Icons.volume(19)}</span>
            ${Icons.arrowRight(16)}
          </div>
          <div>
            <div class="sec-tile-title">${esc(t('libTajwid', lang))}</div>
            <div class="sec-tile-sub">${state.tajDone.length} / ${data.tajwid.length}</div>
          </div>
        </button>

        <button type="button" class="sec-tile sec-tile-plum" data-nav="library" data-library-tab="grammar">
          <div class="sec-tile-head">
            <span class="sec-tile-icon">${Icons.library(19)}</span>
            ${Icons.arrowRight(16)}
          </div>
          <div>
            <div class="sec-tile-title">${esc(t('libGrammar', lang))}</div>
            <div class="sec-tile-sub">${data.grammar.length}</div>
          </div>
        </button>

        <button type="button" class="sec-tile sec-tile-sapphire" data-nav="practice" data-practice-tab="roots">
          <div class="sec-tile-head">
            <span class="sec-tile-icon">${Icons.roots(19)}</span>
            ${Icons.arrowRight(16)}
          </div>
          <div>
            <div class="sec-tile-title">${esc(t('quickRoots', lang))}</div>
            <div class="sec-tile-sub">${(Array.isArray(data.wordforms) ? data.wordforms.length : 0).toLocaleString(loc)}</div>
          </div>
        </button>

        <button type="button" class="sec-tile sec-tile-forest" data-nav="practice" data-practice-tab="context">
          <div class="sec-tile-head">
            <span class="sec-tile-icon">${Icons.practice(19)}</span>
            ${Icons.arrowRight(16)}
          </div>
          <div>
            <div class="sec-tile-title">${esc(t('quickContext', lang))}</div>
            <div class="sec-tile-sub">${data.contextAyahs.length}</div>
          </div>
        </button>
      </div>
    </section>

    <!-- CALM MILESTONES ("Вехи пути" — zero pressure, pure encouragement) -->
    <section class="card rise" style="margin-top:14px;" aria-label="${esc(t('milestonesTitle', lang))}">
      <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;margin-bottom:12px;">
        <h2 style="margin:0;">${esc(t('milestonesTitle', lang))}</h2>
        <span class="chip">${milestonesDone} / ${milestones.length}</span>
      </div>

      ${(upcomingMilestones.length ? upcomingMilestones : milestones.slice(0, 3))
        .map((m) => {
          const pair = m[lang] || m.ru;
          return `
            <div class="milestone-row">
              ${renderCoverageRing(m.pct, 42)}
              <div style="min-width:0;flex:1;">
                <div style="font-weight:800;font-size:14.5px;">${esc(pair[0])}</div>
                <div class="small-note">${esc(pair[1])}</div>
              </div>
              <span class="chip">${Math.min(m.cur, m.target)}/${m.target}</span>
            </div>
          `;
        })
        .join('')}
    </section>
  `;
}
