/**
 * Main application controller for «Путь к пониманию Корана».
 * Zero external runtime dependencies; single-file offline-ready build.
 */

import { Icons } from './icons.js';
import { t, normalizeArabic } from './i18n.js';
import {
  loadProgress,
  saveProgress,
  sanitizeState,
  createDefaultState,
  touchStudyDay,
} from './storage.js';
import {
  markWordsLearned,
  gradeWord,
  getDueWordIndices,
  getAllLearnedIndices,
  getNextLessonWords,
} from './srs.js';
import {
  getHusaryUrl,
  playInlineAudio,
  speakArabicWord,
  stopAllAudio,
  onAudioChange,
} from './audio.js';
import { esc, shuffle, renderWordSheet } from './components.js';
import { renderHomeView } from './views/home.js';
import { createLessonSession, renderLessonModal } from './views/lesson.js';
import { renderPracticeView, buildDictationItem } from './views/practice.js';
import { renderPathView } from './views/path.js';
import { renderLibraryView } from './views/library.js';
import { renderSettingsView } from './views/settings.js';

export function bootApp(data) {
  let state = loadProgress();

  const uiState = {
    view: 'home', // 'home' | 'path' | 'practice' | 'library' | 'settings'
    practiceTab: 'srs',
    libraryTab: 'dict',
    guidanceOffset: 0,
    lesson: null,
    openWordIdx: null,
    choosingBranch: false,
    // SRS session
    srsQueue: [],
    srsPos: 0,
    srsReviewed: 0,
    srsRevealed: false,
    // Dictation session
    dictMode: 'choose', // 'choose' | 'write'
    dictScope: 'auto',
    dictItem: null,
    dictAutoPending: false,
    // Context & Roots & Library filters
    contextLimit: 8,
    rootQuery: '',
    selectedRoot: '',
    dictViewMode: 'lemmas',
    dictQuery: '',
    dictFilter: 'all',
    dictLevel: 0,
    dictLimit: 40,
    alphaIdx: 0,
    surahIdx: 0,
    tajwidIdx: 0,
    tajQuizAnswers: {},
    confirmReset: false,
    audioErrorId: null,
    toast: '',
  };

  let toastTimer = null;
  let autoAdvanceTimer = null;

  function clearAutoAdvance() {
    if (autoAdvanceTimer) {
      clearTimeout(autoAdvanceTimer);
      autoAdvanceTimer = null;
    }
    uiState.dictAutoPending = false;
  }

  function advanceLessonPractice() {
    clearAutoAdvance();
    if (!uiState.lesson || uiState.lesson.step !== 2) return;
    if (uiState.lesson.practiceCursor + 1 >= uiState.lesson.questions.length) {
      uiState.lesson.step = 3;
      uiState.lesson.pickedOption = null;
    } else {
      uiState.lesson.practiceCursor += 1;
      uiState.lesson.pickedOption = null;
    }
    render();
  }

  function advanceDictationNext() {
    clearAutoAdvance();
    if (uiState.view !== 'practice' || uiState.practiceTab !== 'dictation') return;
    stopAllAudio();
    const prevWi = uiState.dictItem ? uiState.dictItem.wi : -1;
    uiState.dictItem = buildDictationItem(data, state, uiState.dictScope, prevWi);
    render();
  }

  function showToast(msg) {
    uiState.toast = msg;
    render();
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      uiState.toast = '';
      render();
    }, 3200);
  }

  function updateState(nextState) {
    state = nextState;
    saveProgress(state);
    applyThemeAndLang();
    render();
  }

  function applyThemeAndLang() {
    document.documentElement.setAttribute('data-theme', state.theme === 'night' ? 'night' : 'day');
    document.documentElement.lang = state.lang;
    document.title = t('appName', state.lang);
  }

  function ensureDictationItem() {
    if (!uiState.dictItem) {
      uiState.dictItem = buildDictationItem(data, state, uiState.dictScope);
    }
  }

  function startLesson(startIdx = 0) {
    clearAutoAdvance();
    stopAllAudio();
    const words = getNextLessonWords(state, data.words.length, state.lessonSize, startIdx);
    if (!words.length) return;
    uiState.lesson = createLessonSession(words, data, state.lang);
    render();
  }

  function openSrs(freePractice = false) {
    stopAllAudio();
    uiState.view = 'practice';
    uiState.practiceTab = 'srs';
    uiState.srsPos = 0;
    uiState.srsReviewed = 0;
    uiState.srsRevealed = false;
    if (freePractice) {
      const all = getAllLearnedIndices(state);
      uiState.srsQueue = [...all].sort(() => Math.random() - 0.5).slice(0, 15);
    } else {
      uiState.srsQueue = getDueWordIndices(state, 20);
    }
    render();
    window.scrollTo({ top: 0 });
  }

  const rootEl = document.getElementById('root');

  function render() {
    // Capture active search/text input focus so typing never drops focus
    const active = document.activeElement;
    let focusKey = null;
    let selStart = null;
    let selEnd = null;
    if (active && active.tagName === 'INPUT') {
      if (active.hasAttribute('data-dict-search')) focusKey = '[data-dict-search]';
      else if (active.hasAttribute('data-root-search')) focusKey = '[data-root-search]';
      else if (active.name === 'arabicAnswer') focusKey = 'input[name="arabicAnswer"]';
      if (focusKey) {
        selStart = active.selectionStart;
        selEnd = active.selectionEnd;
      }
    }

    const lang = state.lang;
    if (uiState.view === 'practice' && uiState.practiceTab === 'dictation') {
      ensureDictationItem();
    }

    let mainHtml = '';
    if (uiState.view === 'home') mainHtml = renderHomeView(data, state, uiState);
    else if (uiState.view === 'path') mainHtml = renderPathView(data, state, uiState);
    else if (uiState.view === 'practice') mainHtml = renderPracticeView(data, state, uiState);
    else if (uiState.view === 'library') mainHtml = renderLibraryView(data, state, uiState);
    else if (uiState.view === 'settings') mainHtml = renderSettingsView(data, state, uiState);

    const hasModal = uiState.lesson !== null || uiState.openWordIdx !== null;
    document.body.style.overflow = hasModal ? 'hidden' : '';

    rootEl.innerHTML = `
      ${data.assets?.archBg ? `<div class="app-backdrop" aria-hidden="true"><img src="${data.assets.archBg}" alt=""></div>` : ''}
      <div class="app-shell">
        <header class="topbar">
          <div class="topbar-inner">
            <button type="button" class="brand" data-nav="home">
              ${data.assets?.emblem ? `<img class="brand-emblem" src="${data.assets.emblem}" alt="">` : ''}
              <span class="brand-text">
                <span class="brand-kicker">${lang === 'de' ? 'KORAN & SUNNA' : lang === 'en' ? 'QURAN & SUNNAH' : 'КОРАН И СУННА'}</span>
                <span class="brand-title">${esc(t('appNameShort', lang))}</span>
              </span>
            </button>
            <div class="topbar-actions">
              <div class="lang-group" role="group" aria-label="${esc(t('languageLabel', lang))}">
                ${['ru', 'de', 'en']
                  .map((c) => `<button type="button" class="lang-btn" aria-pressed="${lang === c}" data-set-lang="${c}">${c.toUpperCase()}</button>`)
                  .join('')}
              </div>
              <button type="button" class="icon-btn" data-toggle-theme="1" aria-label="${esc(t('themeLabel', lang))}">
                ${state.theme === 'night' ? Icons.sun(18) : Icons.moon(18)}
              </button>
            </div>
          </div>
        </header>

        <main class="main-content">
          ${mainHtml}
        </main>

        <nav class="bottom-nav" aria-label="Navigation">
          <div class="bottom-nav-inner">
            ${[
              ['home', Icons.home(20), t('navHome', lang)],
              ['path', Icons.path(20), t('navPath', lang)],
              ['practice', Icons.practice(20), t('navPractice', lang)],
              ['library', Icons.library(20), t('navLibrary', lang)],
              ['settings', Icons.settings(20), t('navSettings', lang)],
            ]
              .map(([id, icon, label]) => `
                <button type="button" class="nav-item" aria-current="${uiState.view === id ? 'page' : 'false'}" data-nav="${id}">
                  ${icon}
                  <span>${esc(label)}</span>
                </button>
              `)
              .join('')}
          </div>
        </nav>
      </div>

      ${uiState.lesson ? renderLessonModal(uiState.lesson, data, state, uiState) : ''}
      ${uiState.openWordIdx !== null ? renderWordSheet(uiState.openWordIdx, data, state, uiState) : ''}
      ${uiState.toast ? `<div class="toast" role="status">${esc(uiState.toast)}</div>` : ''}
    `;

    if (focusKey) {
      const nextInput = rootEl.querySelector(focusKey);
      if (nextInput) {
        nextInput.focus();
        try {
          if (selStart !== null) nextInput.setSelectionRange(selStart, selEnd);
        } catch {}
      }
    }
  }

  // Subscribe to inline audio state changes
  onAudioChange(({ id, state: aState }) => {
    if (aState === 'error') {
      uiState.audioErrorId = id;
    } else if (aState === 'playing' || aState === 'loading') {
      uiState.audioErrorId = null;
    }
    render();
  });

  // Delegated click handler
  rootEl.addEventListener('click', (ev) => {
    const btn = ev.target.closest('button, [data-close-sheet]');
    if (!btn) return;

    // Close word detail sheet (either Close button or clicking outside sheet-panel on backdrop)
    if (btn.hasAttribute('data-close-sheet')) {
      const kind = btn.getAttribute('data-close-sheet');
      if (kind === 'button' || (kind === 'backdrop' && ev.target === btn)) {
        stopAllAudio();
        uiState.openWordIdx = null;
        render();
        return;
      }
      if (kind === 'backdrop') return;
    }

    // Navigation
    if (btn.hasAttribute('data-nav')) {
      clearAutoAdvance();
      stopAllAudio();
      uiState.view = btn.getAttribute('data-nav');
      uiState.confirmReset = false;
      if (btn.hasAttribute('data-practice-tab')) {
        uiState.practiceTab = btn.getAttribute('data-practice-tab');
        if (uiState.practiceTab === 'srs') {
          uiState.srsQueue = getDueWordIndices(state, 20);
          uiState.srsPos = 0;
          uiState.srsReviewed = 0;
          uiState.srsRevealed = false;
        }
      }
      if (btn.hasAttribute('data-library-tab')) {
        uiState.libraryTab = btn.getAttribute('data-library-tab');
      }
      render();
      window.scrollTo({ top: 0 });
      return;
    }

    // Home primary CTA
    if (btn.hasAttribute('data-home-action')) {
      const act = btn.getAttribute('data-home-action');
      if (act === 'start-lesson') startLesson(0);
      else if (act === 'open-srs') openSrs(false);
      else if (act === 'open-alphabet') {
        uiState.view = 'library';
        uiState.libraryTab = 'alphabet';
        render();
        window.scrollTo({ top: 0 });
      }
      return;
    }

    // Smart Ayah-Unlock targeted lesson (learn the exact 1..4 missing words of the nearest ayah)
    if (btn.hasAttribute('data-unlock-ayah-words')) {
      clearAutoAdvance();
      stopAllAudio();
      const ids = btn
        .getAttribute('data-unlock-ayah-words')
        .split(',')
        .map(Number)
        .filter((x) => Number.isInteger(x) && x >= 0 && x < data.words.length);
      if (ids.length) {
        uiState.lesson = createLessonSession(ids, data, state.lang);
        render();
      }
      return;
    }

    // Open specific Surah directly
    if (btn.hasAttribute('data-open-surah-idx')) {
      clearAutoAdvance();
      stopAllAudio();
      uiState.view = 'library';
      uiState.libraryTab = 'surahs';
      uiState.surahIdx = Number(btn.getAttribute('data-open-surah-idx')) || 0;
      render();
      window.scrollTo({ top: 0 });
      return;
    }

    // Next guidance ayah
    if (btn.hasAttribute('data-next-guidance')) {
      stopAllAudio();
      uiState.guidanceOffset = (uiState.guidanceOffset + 1) % data.guidanceRefs.length;
      render();
      return;
    }

    // Language & theme & settings
    if (btn.hasAttribute('data-set-lang')) {
      const nextLang = btn.getAttribute('data-set-lang');
      updateState({ ...state, lang: nextLang });
      return;
    }
    if (btn.hasAttribute('data-toggle-theme')) {
      updateState({ ...state, theme: state.theme === 'night' ? 'day' : 'night' });
      return;
    }
    if (btn.hasAttribute('data-set-theme')) {
      updateState({ ...state, theme: btn.getAttribute('data-set-theme') });
      return;
    }
    if (btn.hasAttribute('data-set-lesson-size')) {
      updateState({ ...state, lessonSize: Number(btn.getAttribute('data-set-lesson-size')) || 5 });
      return;
    }
    if (btn.hasAttribute('data-toggle-translit')) {
      updateState({ ...state, showTranslit: !state.showTranslit });
      return;
    }

    // Inline Husary Ayah Audio
    if (btn.hasAttribute('data-play-ayah')) {
      if (uiState.dictAutoPending) clearAutoAdvance();
      const ref = btn.getAttribute('data-play-ayah');
      const audioId = btn.getAttribute('data-audio-id') || `ayah-${ref}`;
      const rate = Number(btn.getAttribute('data-audio-rate')) || 1;
      uiState.audioErrorId = null;
      playInlineAudio(audioId, getHusaryUrl(ref), rate);
      return;
    }

    // Word Speech Synthesis
    if (btn.hasAttribute('data-speak-word')) {
      const text = btn.getAttribute('data-speak-word');
      const slow = btn.getAttribute('data-speak-slow') === '1';
      const res = speakArabicWord(text, slow);
      if (!res.ok) showToast(t('ttsUnavailable', state.lang));
      return;
    }

    // Open Word Detail Sheet
    if (btn.hasAttribute('data-open-word')) {
      uiState.openWordIdx = Number(btn.getAttribute('data-open-word'));
      render();
      return;
    }

    // Toggle word learned in sheet
    if (btn.hasAttribute('data-toggle-word-learned')) {
      const wi = Number(btn.getAttribute('data-toggle-word-learned'));
      const key = String(wi);
      if (state.learned[key]) {
        const nextLearned = { ...state.learned };
        delete nextLearned[key];
        updateState({ ...state, learned: nextLearned });
      } else {
        updateState(markWordsLearned(state, [wi]));
      }
      return;
    }

    // Jump to Root Family
    if (btn.hasAttribute('data-open-root')) {
      clearAutoAdvance();
      const root = btn.getAttribute('data-open-root');
      uiState.openWordIdx = null;
      uiState.view = 'practice';
      uiState.practiceTab = 'roots';
      uiState.selectedRoot = root;
      uiState.rootQuery = '';
      render();
      window.scrollTo({ top: 0 });
      return;
    }

    // Practice tabs
    if (btn.hasAttribute('data-practice-tab')) {
      clearAutoAdvance();
      stopAllAudio();
      uiState.practiceTab = btn.getAttribute('data-practice-tab');
      if (uiState.practiceTab === 'srs') {
        uiState.srsQueue = getDueWordIndices(state, 20);
        uiState.srsPos = 0;
        uiState.srsReviewed = 0;
        uiState.srsRevealed = false;
      }
      render();
      return;
    }

    // SRS actions
    if (btn.hasAttribute('data-srs-reveal')) {
      uiState.srsRevealed = true;
      render();
      return;
    }
    if (btn.hasAttribute('data-srs-grade')) {
      const grade = btn.getAttribute('data-srs-grade');
      const wi = uiState.srsQueue[uiState.srsPos];
      if (wi !== undefined) {
        state = gradeWord(state, wi, grade);
        saveProgress(state);
        if (grade === 'dont') {
          // Gently bring back once later in this session
          uiState.srsQueue = [...uiState.srsQueue, wi];
        }
        uiState.srsPos += 1;
        uiState.srsReviewed += 1;
        uiState.srsRevealed = false;
        render();
      }
      return;
    }
    if (btn.hasAttribute('data-srs-free-practice')) {
      openSrs(true);
      return;
    }

    // Dictation actions
    if (btn.hasAttribute('data-dict-mode')) {
      clearAutoAdvance();
      uiState.dictMode = btn.getAttribute('data-dict-mode');
      if (uiState.dictItem && uiState.dictItem.answered) {
        stopAllAudio();
        uiState.dictItem = buildDictationItem(data, state, uiState.dictScope, uiState.dictItem.wi);
      }
      render();
      return;
    }
    if (btn.hasAttribute('data-dict-scope')) {
      clearAutoAdvance();
      uiState.dictScope = btn.getAttribute('data-dict-scope');
      uiState.dictItem = buildDictationItem(data, state, uiState.dictScope);
      render();
      return;
    }
    if (btn.hasAttribute('data-dict-hint')) {
      if (uiState.dictItem) {
        uiState.dictItem.showHint = !uiState.dictItem.showHint;
        render();
      }
      return;
    }
    if (btn.hasAttribute('data-dict-stay')) {
      clearAutoAdvance();
      render();
      return;
    }
    if (btn.hasAttribute('data-dict-pick')) {
      const idx = Number(btn.getAttribute('data-dict-pick'));
      const item = uiState.dictItem;
      if (item && !item.answered) {
        clearAutoAdvance();
        const picked = item.options[idx];
        item.picked = picked;
        item.answered = true;
        item.isCorrect = normalizeArabic(picked) === normalizeArabic(item.targetToken);
        if (state.learned[String(item.wi)]) {
          state = gradeWord(state, item.wi, item.isCorrect ? 'know' : 'learning');
          saveProgress(state);
        } else {
          state = touchStudyDay(state);
          saveProgress(state);
        }
        if (item.isCorrect) {
          uiState.dictAutoPending = true;
          autoAdvanceTimer = setTimeout(() => advanceDictationNext(), 1050);
        }
        render();
      }
      return;
    }
    if (btn.hasAttribute('data-dict-key')) {
      const key = btn.getAttribute('data-dict-key');
      if (uiState.dictItem && !uiState.dictItem.answered) {
        const cur = uiState.dictItem.typed || '';
        uiState.dictItem.typed = key === 'BACKSPACE' ? cur.slice(0, -1) : cur + key;
        render();
      }
      return;
    }
    if (btn.hasAttribute('data-dict-next')) {
      advanceDictationNext();
      return;
    }

    // Context reading pagination & Roots selection
    if (btn.hasAttribute('data-context-more')) {
      uiState.contextLimit += 8;
      render();
      return;
    }
    if (btn.hasAttribute('data-select-root')) {
      uiState.selectedRoot = btn.getAttribute('data-select-root');
      render();
      return;
    }
    if (btn.hasAttribute('data-roots-more')) {
      uiState.rootsExpanded = !uiState.rootsExpanded;
      render();
      return;
    }

    // Path & Branch actions
    if (btn.hasAttribute('data-choose-branch')) {
      uiState.choosingBranch = false;
      updateState({ ...state, branch: btn.getAttribute('data-choose-branch') });
      return;
    }
    if (btn.hasAttribute('data-open-branch-picker')) {
      uiState.choosingBranch = true;
      render();
      return;
    }
    if (btn.hasAttribute('data-start-level')) {
      const lvl = Number(btn.getAttribute('data-start-level'));
      startLesson((lvl - 1) * 100);
      return;
    }

    // Lesson Modal actions
    if (btn.hasAttribute('data-lesson-close')) {
      clearAutoAdvance();
      const target = btn.getAttribute('data-lesson-close');
      stopAllAudio();
      uiState.lesson = null;
      if (target === 'dictation') {
        uiState.view = 'practice';
        uiState.practiceTab = 'dictation';
        uiState.dictItem = buildDictationItem(data, state, uiState.dictScope);
      } else if (target === 'home') {
        uiState.view = 'home';
      }
      render();
      return;
    }
    if (btn.hasAttribute('data-lesson-word-delta')) {
      clearAutoAdvance();
      stopAllAudio();
      const delta = Number(btn.getAttribute('data-lesson-word-delta'));
      const next = uiState.lesson.wordCursor + delta;
      if (next < 0) uiState.lesson.wordCursor = 0;
      else if (next >= uiState.lesson.words.length) uiState.lesson.step = 1;
      else uiState.lesson.wordCursor = next;
      render();
      return;
    }
    if (btn.hasAttribute('data-lesson-step')) {
      clearAutoAdvance();
      stopAllAudio();
      uiState.lesson.step = Number(btn.getAttribute('data-lesson-step'));
      uiState.lesson.pickedOption = null;
      render();
      return;
    }
    if (btn.hasAttribute('data-lesson-pick')) {
      const idx = Number(btn.getAttribute('data-lesson-pick'));
      const q = uiState.lesson.questions[uiState.lesson.practiceCursor];
      if (q && uiState.lesson.pickedOption === null) {
        clearAutoAdvance();
        const picked = q.options[idx];
        uiState.lesson.pickedOption = picked;
        if (picked === q.correct) {
          autoAdvanceTimer = setTimeout(() => advanceLessonPractice(), 650);
        } else if (!q.isRetry) {
          // Gently re-ask this missed word once at the end of Step 3 so the user actually masters it
          uiState.lesson.questions.push({
            wi: q.wi,
            correct: q.correct,
            options: shuffle(q.options),
            isRetry: true,
          });
        }
        render();
      }
      return;
    }
    if (btn.hasAttribute('data-lesson-practice-next')) {
      advanceLessonPractice();
      return;
    }
    if (btn.hasAttribute('data-lesson-finish')) {
      clearAutoAdvance();
      stopAllAudio();
      state = markWordsLearned(state, uiState.lesson.words);
      saveProgress(state);
      uiState.lesson.step = 4;
      render();
      return;
    }

    // Library tabs & interactions
    if (btn.hasAttribute('data-library-tab')) {
      stopAllAudio();
      uiState.libraryTab = btn.getAttribute('data-library-tab');
      render();
      return;
    }
    if (btn.hasAttribute('data-dict-view-mode')) {
      uiState.dictViewMode = btn.getAttribute('data-dict-view-mode');
      uiState.dictLimit = 40;
      render();
      return;
    }
    if (btn.hasAttribute('data-dict-filter')) {
      uiState.dictFilter = btn.getAttribute('data-dict-filter');
      uiState.dictLimit = 40;
      render();
      return;
    }
    if (btn.hasAttribute('data-dict-more')) {
      uiState.dictLimit += 40;
      render();
      return;
    }
    if (btn.hasAttribute('data-select-alpha')) {
      const idx = Number(btn.getAttribute('data-select-alpha'));
      uiState.alphaIdx = idx;
      const item = data.alphabet[idx];
      if (item?.audio) playInlineAudio(`alpha-${idx}`, item.audio, 1);
      render();
      return;
    }
    if (btn.hasAttribute('data-play-alpha')) {
      const idx = Number(btn.getAttribute('data-play-alpha'));
      const item = data.alphabet[idx];
      if (item?.audio) playInlineAudio(`alpha-${idx}`, item.audio, 1);
      return;
    }
    if (btn.hasAttribute('data-toggle-alpha')) {
      const idx = Number(btn.getAttribute('data-toggle-alpha'));
      const exists = state.alphaDone.includes(idx);
      const nextAlpha = exists ? state.alphaDone.filter((x) => x !== idx) : [...state.alphaDone, idx];
      updateState(touchStudyDay({ ...state, alphaDone: nextAlpha }));
      return;
    }
    if (btn.hasAttribute('data-select-surah')) {
      stopAllAudio();
      uiState.surahIdx = Number(btn.getAttribute('data-select-surah'));
      render();
      return;
    }
    if (btn.hasAttribute('data-select-tajwid')) {
      uiState.tajwidIdx = Number(btn.getAttribute('data-select-tajwid'));
      render();
      return;
    }
    if (btn.hasAttribute('data-toggle-tajwid')) {
      const idx = Number(btn.getAttribute('data-toggle-tajwid'));
      const exists = state.tajDone.includes(idx);
      const nextTaj = exists ? state.tajDone.filter((x) => x !== idx) : [...state.tajDone, idx];
      updateState(touchStudyDay({ ...state, tajDone: nextTaj }));
      return;
    }
    if (btn.hasAttribute('data-taj-quiz')) {
      const key = btn.getAttribute('data-taj-quiz');
      const opt = Number(btn.getAttribute('data-taj-opt'));
      uiState.tajQuizAnswers[key] = opt;
      render();
      return;
    }

    // Settings Backup & Reset
    if (btn.hasAttribute('data-export-backup')) {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `put-k-ponimaniyu-backup-${new Date().toISOString().slice(0, 10)}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      return;
    }
    if (btn.hasAttribute('data-ask-reset')) {
      uiState.confirmReset = true;
      render();
      return;
    }
    if (btn.hasAttribute('data-cancel-reset')) {
      uiState.confirmReset = false;
      render();
      return;
    }
    if (btn.hasAttribute('data-confirm-reset')) {
      uiState.confirmReset = false;
      updateState(createDefaultState());
      return;
    }
  });

  // Delegated input & change handlers
  rootEl.addEventListener('input', (ev) => {
    const el = ev.target;
    if (el.hasAttribute('data-dict-search')) {
      uiState.dictQuery = el.value;
      uiState.dictLimit = 40;
      render();
    } else if (el.hasAttribute('data-root-search')) {
      uiState.rootQuery = el.value;
      render();
    } else if (el.name === 'arabicAnswer' && uiState.dictItem) {
      uiState.dictItem.typed = el.value;
    }
  });

  rootEl.addEventListener('change', (ev) => {
    const el = ev.target;
    if (el.hasAttribute('data-dict-level')) {
      uiState.dictLevel = Number(el.value) || 0;
      uiState.dictLimit = 40;
      render();
    } else if (el.hasAttribute('data-select-tajwid-select')) {
      uiState.tajwidIdx = Number(el.value) || 0;
      render();
    } else if (el.hasAttribute('data-import-backup')) {
      const file = el.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result || '{}'));
          if (!parsed || typeof parsed !== 'object' || (!parsed.learned && !parsed.stages)) {
            showToast(t('backupInvalid', state.lang));
            return;
          }
          updateState(sanitizeState(parsed));
          showToast(t('backupRestored', state.lang));
        } catch {
          showToast(t('backupInvalid', state.lang));
        }
      };
      reader.readAsText(file);
    }
  });

  // Delegated form submit (Dictation Write Mode)
  rootEl.addEventListener('submit', (ev) => {
    if (!ev.target.hasAttribute('data-dict-write-form')) return;
    ev.preventDefault();
    const item = uiState.dictItem;
    if (!item || item.answered) return;
    const input = ev.target.querySelector('input[name="arabicAnswer"]');
    const typed = (input ? input.value : item.typed || '').trim();
    if (!typed) return;
    clearAutoAdvance();
    item.typed = typed;
    item.answered = true;
    const normTyped = normalizeArabic(typed);
    const normTarget = normalizeArabic(item.targetToken);
    const normBase = normalizeArabic(data.words[item.wi]?.[0] || '');
    item.isCorrect = normTyped === normTarget || (normBase && normTyped === normBase);
    if (state.learned[String(item.wi)]) {
      state = gradeWord(state, item.wi, item.isCorrect ? 'know' : 'learning');
      saveProgress(state);
    } else {
      state = touchStudyDay(state);
      saveProgress(state);
    }
    if (item.isCorrect) {
      uiState.dictAutoPending = true;
      autoAdvanceTimer = setTimeout(() => advanceDictationNext(), 1050);
    }
    render();
  });

  // Escape key closes modal/sheet
  window.addEventListener('keydown', (ev) => {
    if (ev.key === 'Escape') {
      clearAutoAdvance();
      if (uiState.openWordIdx !== null) {
        stopAllAudio();
        uiState.openWordIdx = null;
        render();
      } else if (uiState.lesson) {
        stopAllAudio();
        uiState.lesson = null;
        render();
      }
    }
  });

  applyThemeAndLang();
  render();
}
