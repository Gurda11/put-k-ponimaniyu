/**
 * Unified 4-Step Calm Lesson Engine (default 5–7 words):
 * Step 0: Новые слова — iconic warm #FAF7F0 parchment card with living plant stage, root letter tiles, word-forms boost & Husary ayah
 * Step 1: Чтение в контексте — ONLY verified ayahs where all tracked words are learned or in this lesson
 * Step 2: Практика — POS-matched smart distractors
 * Step 3: Размышление — quiet reflection on verified ayah + save to localStorage
 */

import { Icons, plantSvg } from '../icons.js';
import { t, LOCALE_MAP } from '../i18n.js';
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
  renderRootTiles,
  getWordFormsForLemma,
} from '../components.js';
import { pickSmartDistractors } from '../algorithms.js';

export function createLessonSession(wordIndices, data, lang) {
  const practiceQuestions = [];
  const poolWithMeanings = wordIndices.filter((wi) => !!wordMeaning(data.words[wi], lang));

  for (const wi of poolWithMeanings) {
    const correct = wordMeaning(data.words[wi], lang);
    const distractors = new Set([correct]);
    for (const d of pickSmartDistractors(wi, data, lang, 3)) {
      if (distractors.size >= 4) break;
      distractors.add(d.m);
    }
    for (const other of shuffle(poolWithMeanings)) {
      if (distractors.size >= 4) break;
      const m = wordMeaning(data.words[other], lang);
      if (m) distractors.add(m);
    }
    practiceQuestions.push({
      wi,
      correct,
      options: shuffle(Array.from(distractors)),
    });
  }

  return {
    words: wordIndices,
    step: 0,
    wordCursor: 0,
    practiceCursor: 0,
    pickedOption: null,
    questions: practiceQuestions,
  };
}

export function renderLessonModal(lesson, data, state, uiState) {
  if (!lesson) return '';
  const lang = state.lang;
  const loc = LOCALE_MAP[lang] || 'ru-RU';
  const stepNames = [
    t('stepNewWords', lang),
    t('stepContext', lang),
    t('stepPractice', lang),
    t('stepReflection', lang),
  ];

  const knownSet = new Set(Object.keys(state.learned).map(Number));
  for (const wi of lesson.words) knownSet.add(wi);
  const unlockedContext = data.contextAyahs.filter(([, idxs]) =>
    idxs.length > 0 && idxs.every((i) => knownSet.has(i))
  );

  const lessonSet = new Set(lesson.words);
  const matchingCtx = unlockedContext.find(([, idxs]) => idxs.some((i) => lessonSet.has(i)));
  const reflectionRef = matchingCtx
    ? matchingCtx[0]
    : wordAyahRef(data.words[lesson.words[0]]) || data.guidanceRefs[0] || '1:1';
  const reflectionWords = matchingCtx ? matchingCtx[1] : null;

  // Overall progress bar inside header (like IMG_4175)
  const totalUnits = lesson.words.length + 1 + Math.max(1, lesson.questions.length) + 1;
  let currentUnit = 1;
  if (lesson.step === 0) currentUnit = lesson.wordCursor + 1;
  else if (lesson.step === 1) currentUnit = lesson.words.length + 1;
  else if (lesson.step === 2) currentUnit = lesson.words.length + 1 + lesson.practiceCursor + 1;
  else currentUnit = totalUnits;
  const barPct = Math.min(100, Math.round((currentUnit / totalUnits) * 100));

  let bodyHtml = '';
  let footerHtml = '';

  if (lesson.step === 4) {
    bodyHtml = `
      <div class="card-parchment" style="text-align:center;padding:28px 18px;">
        <span class="plant-sway">${plantSvg(2, 68)}</span>
        <h2 class="h1" style="margin:10px 0 8px;">${esc(t('lessonComplete', lang))}</h2>
        <p class="muted" style="margin-bottom:18px;">${esc(t('lessonCompleteDesc', lang, lesson.words.length))}</p>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;">
          ${lesson.words
            .map((wi) => `<span class="chip chip-emerald"><span class="ar" style="font-size:20px;line-height:1.1;">${esc(wordAr(data.words[wi]))}</span><span>${esc(wordMeaning(data.words[wi], lang) || '—')}</span></span>`)
            .join('')}
        </div>
      </div>
    `;
    footerHtml = `
      <div style="display:grid;gap:8px;">
        <button type="button" class="btn btn-primary btn-full" data-lesson-close="home">${esc(t('backHome', lang))}</button>
        <button type="button" class="btn btn-secondary btn-full" data-lesson-close="dictation">${Icons.headphones(17)} <span>${esc(t('quickDictation', lang))}</span></button>
      </div>
    `;
  } else if (lesson.step === 0) {
    // STEP 1: ICONIC WARM #FAF7F0 PARCHMENT CARD (like IMG_4175, upgraded!)
    const wi = lesson.words[lesson.wordCursor];
    const w = data.words[wi];
    const meaning = wordMeaning(w, lang);
    const pos = wordPos(w, lang);
    const root = wordRoot(w);
    const ref = wordAyahRef(w);
    const tr = wordTranslit(w, lang);
    const formsCount = getWordFormsForLemma(data, wi).length;
    const info = state.learned[String(wi)];
    const stageIdx = info ? Math.max(1, Math.min(5, info.box || 1)) : 0;
    const stageName = t('gardenStages', lang)[stageIdx] || '';

    bodyHtml = `
      <div class="card-parchment rise">
        <div style="display:flex;align-items:center;justify-content:center;gap:14px;margin-bottom:4px;">
          <div style="text-align:center;">
            <span class="plant-sway">${plantSvg(stageIdx, 52)}</span>
            <div class="small-note" style="font-size:11.5px;font-weight:700;">${esc(stageName)}</div>
          </div>
          <p class="ar ar-word-lg" dir="rtl" style="margin:0;">${esc(wordAr(w))}</p>
        </div>

        ${state.showTranslit && tr ? `<p class="muted" style="text-align:center;font-weight:700;margin-bottom:10px;">${esc(tr)}</p>` : ''}

        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;margin-bottom:14px;">
          <button type="button" class="btn btn-secondary btn-sm btn-nowrap" data-speak-word="${esc(wordAr(w))}" data-speak-slow="0">
            ${Icons.volume(16)} <span>${esc(t('listenWord', lang))}</span>
          </button>
          <button type="button" class="btn btn-secondary btn-sm btn-nowrap" data-speak-word="${esc(wordAr(w))}" data-speak-slow="1">
            ${Icons.tempo(15)} <span>${esc(t('listenWordSlow', lang))}</span>
          </button>
        </div>

        <p style="text-align:center;font-size:26px;font-weight:800;margin:4px 0 12px;">${meaning ? esc(meaning) : `<span class="small-note">${esc(t('noMeaningSource', lang))}</span>`}</p>

        <div style="display:flex;flex-wrap:wrap;justify-content:center;align-items:center;gap:8px;margin-bottom:12px;">
          ${root ? `<span class="small-note" style="font-weight:800;letter-spacing:.04em;text-transform:uppercase;">${esc(t('rootLabel', lang))}</span> ${renderRootTiles(root, false)}` : ''}
          ${pos ? `<span class="chip">${esc(pos)}</span>` : ''}
        </div>

        <p class="small-note" style="text-align:center;margin-bottom:12px;">
          #${(wi + 1).toLocaleString(loc)} · ${esc(t('freqLabel', lang, wordFreq(w)))}${formsCount > 1 ? ` · ${esc(t('formsBoostHint', lang, formsCount))}` : ''}
        </p>

        ${ref && data.ayahs[ref] ? `
          <div class="card-soft">
            <p class="eyebrow">${esc(t('inAyah', lang))}</p>
            ${renderAyahBlock(ref, data, state, {
              highlightWord: wordAr(w),
              audioId: `lesson-w-${wi}`,
              audioError: uiState.audioErrorId === `lesson-w-${wi}`,
            })}
          </div>
        ` : ''}
      </div>

      <p class="small-note" style="margin-top:12px;text-align:center;">${esc(t('teacherNote', lang))}</p>
    `;

    const isLastWord = lesson.wordCursor >= lesson.words.length - 1;
    footerHtml = `
      <div style="display:flex;gap:10px;">
        ${lesson.wordCursor > 0 ? `<button type="button" class="btn btn-secondary" data-lesson-word-delta="-1">${Icons.arrowLeft(17)}</button>` : ''}
        <button type="button" class="btn btn-primary btn-full" data-lesson-word-delta="1">
          <span>${esc(isLastWord ? `${t('nextStep', lang)}: ${t('stepContext', lang)}` : t('understoodNext', lang))}</span>
          ${Icons.arrowRight(17)}
        </button>
      </div>
    `;
  } else if (lesson.step === 1) {
    // Prioritize unlocked context ayahs matching this lesson; also show verified lesson-word example ayahs when none unlocked yet
    const lessonMatchedCtx = unlockedContext.filter(([, idxs]) => idxs.some((i) => lessonSet.has(i)));
    const ctxToShow = (lessonMatchedCtx.length ? lessonMatchedCtx : unlockedContext).slice(0, 3);
    const seenRefs = new Set(ctxToShow.map(([r]) => r));
    const lessonExamples = [];
    if (ctxToShow.length === 0) {
      for (const wi of lesson.words) {
        const w = data.words[wi];
        const r = wordAyahRef(w);
        if (r && data.ayahs[r] && !seenRefs.has(r)) {
          seenRefs.add(r);
          lessonExamples.push({ ref: r, wi, w });
          if (lessonExamples.length >= 2) break;
        }
      }
    }

    bodyHtml = `
      <p class="muted" style="margin-bottom:12px;">${esc(t('ctxDesc', lang, unlockedContext.length, data.contextAyahs.length))}</p>
      ${ctxToShow.length > 0
        ? ctxToShow
            .map(([ref, idxs]) => `
              <div class="card-parchment" style="margin-bottom:12px;">
                ${renderAyahBlock(ref, data, state, {
                  showWords: idxs,
                  audioId: `lesson-ctx-${ref}`,
                  audioError: uiState.audioErrorId === `lesson-ctx-${ref}`,
                })}
              </div>
            `)
            .join('')
        : `
          <div class="card-soft" style="margin-bottom:12px;">
            <p class="small-note">${esc(t('ctxNoneInLesson', lang))}</p>
          </div>
          ${lessonExamples.length > 0 ? `
            <p class="eyebrow" style="margin:8px 0 8px 2px;">${esc(t('lessonExamplesSub', lang))}</p>
            ${lessonExamples
              .map(({ ref, wi, w }) => `
                <div class="card-parchment" style="margin-bottom:12px;">
                  ${renderAyahBlock(ref, data, state, {
                    highlightWord: wordAr(w),
                    showWords: [wi],
                    audioId: `lesson-ex-${ref}`,
                    audioError: uiState.audioErrorId === `lesson-ex-${ref}`,
                  })}
                </div>
              `)
              .join('')}
          ` : ''}
        `}
    `;
    footerHtml = `
      <div style="display:flex;gap:10px;">
        <button type="button" class="btn btn-secondary" data-lesson-step="0">${Icons.arrowLeft(17)}</button>
        <button type="button" class="btn btn-primary btn-full" data-lesson-step="2">
          <span>${esc(t('nextStep', lang))}: ${esc(t('stepPractice', lang))}</span>
          ${Icons.arrowRight(17)}
        </button>
      </div>
    `;
  } else if (lesson.step === 2) {
    const q = lesson.questions[lesson.practiceCursor];
    if (!q) {
      bodyHtml = `<div class="card"><p class="muted">${esc(t('noMeaningSource', lang))}</p></div>`;
      footerHtml = `<button type="button" class="btn btn-primary btn-full" data-lesson-step="3">${esc(t('nextStep', lang))}: ${esc(t('stepReflection', lang))}</button>`;
    } else {
      const w = data.words[q.wi];
      const picked = lesson.pickedOption;
      bodyHtml = `
        <div class="card-parchment rise">
          <p class="small-note" style="margin-bottom:6px;text-align:center;">${lesson.practiceCursor + 1} / ${lesson.questions.length}</p>
          <p class="ar ar-word-lg" dir="rtl" style="margin:4px 0 8px;">${esc(wordAr(w))}</p>
          <div style="display:flex;justify-content:center;margin-bottom:14px;">
            <button type="button" class="btn btn-secondary btn-sm btn-nowrap" data-speak-word="${esc(wordAr(w))}" data-speak-slow="0">
              ${Icons.volume(15)} <span>${esc(t('listenWord', lang))}</span>
            </button>
          </div>
          <div class="option-list">
            ${q.options
              .map((opt, idx) => {
                let cls = 'option-btn';
                if (picked !== null) {
                  if (opt === q.correct) cls += ' is-correct';
                  else if (opt === picked) cls += ' is-wrong';
                }
                return `<button type="button" class="${cls}" ${picked !== null ? 'disabled' : ''} data-lesson-pick="${idx}">${esc(opt)}</button>`;
              })
              .join('')}
          </div>
          ${picked !== null ? `
            <p style="margin:14px 0 0;font-weight:800;font-size:15px;text-align:center;color:${picked === q.correct ? '#14532D' : '#B91C1C'};">
              ${picked === q.correct ? esc(t('dictCorrect', lang)) : `${esc(t('wrongAnswerPrefix', lang))} ${esc(q.correct)}`}
            </p>
          ` : ''}
        </div>
      `;
      const isLastQ = lesson.practiceCursor >= lesson.questions.length - 1;
      footerHtml = `
        <div style="display:flex;gap:10px;">
          <button type="button" class="btn btn-secondary" data-lesson-step="1">${Icons.arrowLeft(17)}</button>
          <button type="button" class="btn btn-primary btn-full" ${picked === null ? 'disabled' : ''} data-lesson-practice-next="1">
            <span>${esc(isLastQ ? `${t('nextStep', lang)}: ${t('stepReflection', lang)}` : t('nextStep', lang))}</span>
            ${Icons.arrowRight(17)}
          </button>
        </div>
      `;
    }
  } else if (lesson.step === 3) {
    bodyHtml = `
      <div class="card-parchment rise">
        <p class="eyebrow">${esc(t('stepReflection', lang))}</p>
        <div class="reflection-box">
          <p style="margin:0;font-size:15px;line-height:1.55;font-weight:600;">${esc(t('reflectionPrompt', lang))}</p>
        </div>
        ${renderAyahBlock(reflectionRef, data, state, {
          showWords: reflectionWords,
          audioId: `lesson-ref-${reflectionRef}`,
          audioError: uiState.audioErrorId === `lesson-ref-${reflectionRef}`,
        })}
        <div class="hairline"></div>
        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;">
          ${lesson.words
            .map((wi) => `<span class="chip chip-emerald"><bdi class="ar" dir="rtl" style="font-size:19px;line-height:1.1;">${esc(wordAr(data.words[wi]))}</bdi><span>${esc(wordMeaning(data.words[wi], lang) || '—')}</span></span>`)
            .join('')}
        </div>
      </div>
    `;
    footerHtml = `
      <div style="display:flex;gap:10px;">
        <button type="button" class="btn btn-secondary" data-lesson-step="2">${Icons.arrowLeft(17)}</button>
        <button type="button" class="btn btn-primary btn-full" data-lesson-finish="1">
          ${Icons.check(18)}
          <span>${esc(t('finishLesson', lang))}</span>
        </button>
      </div>
    `;
  }

  return `
    <div class="sheet-backdrop" role="dialog" aria-modal="true">
      <div class="sheet-panel">
        <div class="sheet-header">
          <button type="button" class="icon-btn" data-lesson-close="stay" aria-label="${esc(t('close', lang))}">${Icons.close(18)}</button>
          <div style="flex:1;margin:0 8px;">
            <div class="progress-track" style="height:8px;">
              <div class="progress-fill" style="width:${lesson.step === 4 ? 100 : barPct}%;"></div>
            </div>
          </div>
          <span class="small-note" style="font-weight:800;white-space:nowrap;">${lesson.step === 4 ? '✓' : `${currentUnit}/${totalUnits}`}</span>
        </div>
        <div class="sheet-body">
          ${lesson.step < 4 ? `
            <div class="step-pills" aria-hidden="true">
              ${stepNames
                .map((nm, i) => `<div class="step-pill ${i === lesson.step ? 'is-active' : i < lesson.step ? 'is-done' : ''}">${i + 1}. ${esc(nm.split(' ')[0])}</div>`)
                .join('')}
            </div>
          ` : ''}
          ${bodyHtml}
        </div>
        <div class="sheet-footer">${footerHtml}</div>
      </div>
    </div>
  `;
}
