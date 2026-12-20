/**
 * Unified 4-Step Calm Lesson Engine (default 5–7 words):
 * Step 0: Новые слова (New words with verified GA example ayah + Husary audio)
 * Step 1: Чтение в контексте (ONLY verified ayahs where all tracked words are learned or in this lesson)
 * Step 2: Практика (Calm recognition practice for this lesson's words)
 * Step 3: Размышление (Quiet reflection on a verified ayah + save progress to localStorage)
 */

import { Icons } from '../icons.js';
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
} from '../components.js';

export function createLessonSession(wordIndices, data, lang) {
  // Build calm practice questions for words that have a verified meaning in the current language
  const practiceQuestions = [];
  const poolWithMeanings = wordIndices.filter((wi) => !!wordMeaning(data.words[wi], lang));

  for (const wi of poolWithMeanings) {
    const correct = wordMeaning(data.words[wi], lang);
    const distractors = new Set([correct]);
    // Prefer distractors from the current lesson first, then nearby high-frequency words
    for (const other of shuffle(poolWithMeanings)) {
      if (distractors.size >= 4) break;
      const m = wordMeaning(data.words[other], lang);
      if (m) distractors.add(m);
    }
    let cursor = Math.max(0, wi - 15);
    while (distractors.size < 4 && cursor < data.words.length) {
      const m = wordMeaning(data.words[cursor], lang);
      if (m) distractors.add(m);
      cursor += 3;
    }
    practiceQuestions.push({
      wi,
      correct,
      options: shuffle(Array.from(distractors)),
    });
  }

  return {
    words: wordIndices,
    step: 0, // 0..3, 4 = done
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

  // Find verified context ayahs where ALL tracked words are in (already learned ∪ current lesson)
  const knownSet = new Set(Object.keys(state.learned).map(Number));
  for (const wi of lesson.words) knownSet.add(wi);
  const unlockedContext = data.contextAyahs.filter(([, idxs]) =>
    idxs.length > 0 && idxs.every((i) => knownSet.has(i))
  );

  // Choose reflection ayah: prefer an unlocked context ayah that contains a lesson word, else example ayah of word 0
  const lessonSet = new Set(lesson.words);
  const matchingCtx = unlockedContext.find(([, idxs]) => idxs.some((i) => lessonSet.has(i)));
  const reflectionRef = matchingCtx
    ? matchingCtx[0]
    : wordAyahRef(data.words[lesson.words[0]]) || data.guidanceRefs[0] || '1:1';
  const reflectionWords = matchingCtx ? matchingCtx[1] : null;

  let bodyHtml = '';
  let footerHtml = '';

  if (lesson.step === 4) {
    // Completed
    bodyHtml = `
      <div style="text-align:center;padding:24px 8px;">
        <div style="width:60px;height:60px;border-radius:50%;margin:0 auto 14px;display:grid;place-items:center;background:var(--emerald-soft);color:var(--emerald);border:1.5px solid var(--gold-border);">
          ${Icons.check(28)}
        </div>
        <h2 class="h1" style="margin-bottom:8px;">${esc(t('lessonComplete', lang))}</h2>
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
    // STEP 1: NEW WORDS (1 focused card at a time so phone screen stays calm & spacious)
    const wi = lesson.words[lesson.wordCursor];
    const w = data.words[wi];
    const meaning = wordMeaning(w, lang);
    const pos = wordPos(w, lang);
    const root = wordRoot(w);
    const ref = wordAyahRef(w);
    const tr = wordTranslit(w, lang);

    bodyHtml = `
      <div class="card" style="text-align:center;">
        <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:8px;">
          <span class="chip">${lesson.wordCursor + 1} / ${lesson.words.length}</span>
          <span class="small-note">#${(wi + 1).toLocaleString(loc)}</span>
        </div>
        <p class="ar ar-word-lg" dir="rtl" style="margin:6px 0 2px;">${esc(wordAr(w))}</p>
        ${state.showTranslit && tr ? `<p class="muted" style="margin-bottom:8px;">${esc(tr)}</p>` : ''}
        <p style="font-size:22px;font-weight:800;margin:4px 0 10px;">${meaning ? esc(meaning) : `<span class="small-note">${esc(t('noMeaningSource', lang))}</span>`}</p>

        <div style="display:flex;flex-wrap:wrap;justify-content:center;gap:6px;margin-bottom:14px;">
          ${pos ? `<span class="chip">${esc(pos)}</span>` : ''}
          <span class="chip">${esc(t('freqLabel', lang, wordFreq(w)))}</span>
          ${root ? `<span class="chip chip-emerald">${esc(t('rootLabel', lang))}: <span class="ar" style="font-size:18px;line-height:1.1;">${esc(root)}</span></span>` : ''}
        </div>

        <div style="display:flex;justify-content:center;gap:8px;flex-wrap:wrap;">
          <button type="button" class="btn btn-secondary btn-sm" data-speak-word="${esc(wordAr(w))}" data-speak-slow="0">
            ${Icons.volume(16)} <span>${esc(t('listenWord', lang))}</span>
          </button>
          <button type="button" class="btn btn-secondary btn-sm" data-speak-word="${esc(wordAr(w))}" data-speak-slow="1">
            ${Icons.tempo(15)} <span>${esc(t('listenWordSlow', lang))}</span>
          </button>
        </div>
      </div>

      ${ref && data.ayahs[ref] ? `
        <div class="card" style="margin-top:12px;">
          <p class="eyebrow">${esc(t('inAyah', lang))}</p>
          ${renderAyahBlock(ref, data, state, {
            highlightWord: wordAr(w),
            audioId: `lesson-w-${wi}`,
            audioError: uiState.audioErrorId === `lesson-w-${wi}`,
          })}
        </div>
      ` : ''}

      <p class="small-note" style="margin-top:12px;">${esc(t('teacherNote', lang))}</p>
    `;

    const isLastWord = lesson.wordCursor >= lesson.words.length - 1;
    footerHtml = `
      <div style="display:flex;gap:10px;">
        ${lesson.wordCursor > 0 ? `<button type="button" class="btn btn-secondary" data-lesson-word-delta="-1">${Icons.arrowLeft(17)}</button>` : ''}
        <button type="button" class="btn btn-primary btn-full" data-lesson-word-delta="1">
          <span>${esc(isLastWord ? `${t('nextStep', lang)}: ${t('stepContext', lang)}` : t('nextStep', lang))}</span>
          ${Icons.arrowRight(17)}
        </button>
      </div>
    `;
  } else if (lesson.step === 1) {
    // STEP 2: READING IN CONTEXT (ONLY verified ayahs where all tracked words are known)
    bodyHtml = `
      <p class="muted" style="margin-bottom:14px;">${esc(t('ctxDesc', lang, unlockedContext.length, data.contextAyahs.length))}</p>
      ${unlockedContext.length > 0
        ? unlockedContext
            .slice(0, 3)
            .map(([ref, idxs]) => `
              <div class="card" style="margin-bottom:12px;">
                ${renderAyahBlock(ref, data, state, {
                  showWords: idxs,
                  audioId: `lesson-ctx-${ref}`,
                  audioError: uiState.audioErrorId === `lesson-ctx-${ref}`,
                })}
              </div>
            `)
            .join('')
        : `<div class="card"><p class="muted">${esc(t('ctxNoneInLesson', lang))}</p></div>`}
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
    // STEP 3: PRACTICE
    const q = lesson.questions[lesson.practiceCursor];
    if (!q) {
      bodyHtml = `<div class="card"><p class="muted">${esc(t('noMeaningSource', lang))}</p></div>`;
      footerHtml = `<button type="button" class="btn btn-primary btn-full" data-lesson-step="3">${esc(t('nextStep', lang))}: ${esc(t('stepReflection', lang))}</button>`;
    } else {
      const w = data.words[q.wi];
      const picked = lesson.pickedOption;
      bodyHtml = `
        <div class="card">
          <p class="small-note" style="margin-bottom:6px;">${lesson.practiceCursor + 1} / ${lesson.questions.length}</p>
          <p class="ar ar-word-lg" dir="rtl" style="margin:6px 0 12px;">${esc(wordAr(w))}</p>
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
            <p style="margin:14px 0 0;font-weight:700;font-size:15px;">
              ${picked === q.correct ? esc(t('dictCorrect', lang)) : `${esc(q.correct)}`}
            </p>
          ` : ''}
        </div>
      `;
      const isLastQ = lesson.practiceCursor >= lesson.questions.length - 1;
      footerHtml = `
        <button type="button" class="btn btn-primary btn-full" ${picked === null ? 'disabled' : ''} data-lesson-practice-next="1">
          <span>${esc(isLastQ ? `${t('nextStep', lang)}: ${t('stepReflection', lang)}` : t('nextStep', lang))}</span>
          ${Icons.arrowRight(17)}
        </button>
      `;
    }
  } else if (lesson.step === 3) {
    // STEP 4: REFLECTION
    bodyHtml = `
      <div class="card">
        <p class="eyebrow">${esc(t('stepReflection', lang))}</p>
        ${renderAyahBlock(reflectionRef, data, state, {
          showWords: reflectionWords,
          audioId: `lesson-ref-${reflectionRef}`,
          audioError: uiState.audioErrorId === `lesson-ref-${reflectionRef}`,
        })}
        <div class="hairline"></div>
        <p class="muted">${esc(t('reflectionPrompt', lang))}</p>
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
          <strong>${esc(lesson.step < 4 ? stepNames[lesson.step] : t('lessonComplete', lang))}</strong>
          <button type="button" class="icon-btn" data-lesson-close="stay" aria-label="${esc(t('close', lang))}">${Icons.close(18)}</button>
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
