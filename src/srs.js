/**
 * Adaptive Spaced Repetition System (SM-2 / FSRS-lite inspired).
 * 3 calm buttons: "dont" (Не знаю) | "learning" (Изучаю) | "know" (Знаю).
 * Ease factor, stability, and intervals are managed silently in the background —
 * NEVER exposed as stressful countdowns or numbers on buttons.
 */

import { todayEpochDay, touchStudyDay } from './storage.js';

const BASE_INTERVALS = [1, 3, 7, 15, 32, 68];

export function markWordsLearned(state, wordIndices) {
  const nowDay = todayEpochDay();
  const learned = { ...state.learned };
  for (const idx of wordIndices) {
    const key = String(idx);
    if (!learned[key]) {
      learned[key] = {
        box: 1,
        due: nowDay + 1,
        reviews: 1,
        lastDay: nowDay,
        ef: 2.3,
        lapses: 0,
      };
    }
  }
  return touchStudyDay({ ...state, learned });
}

export function gradeWord(state, wordIdx, grade) {
  const nowDay = todayEpochDay();
  const key = String(wordIdx);
  const prev = state.learned[key] || { box: 1, due: nowDay, reviews: 0, lastDay: nowDay, ef: 2.3, lapses: 0 };
  let ef = Number(prev.ef) || 2.3;
  let lapses = Number(prev.lapses) || 0;
  let nextBox = prev.box || 1;
  let nextDue = nowDay + 1;

  if (grade === 'dont') {
    nextBox = 1;
    ef = Math.max(1.4, ef - 0.25);
    lapses += 1;
    nextDue = nowDay; // surfaces calmly again soon
  } else if (grade === 'learning') {
    nextBox = Math.max(1, Math.min(2, nextBox));
    ef = Math.max(1.5, ef - 0.08);
    nextDue = nowDay + 1;
  } else if (grade === 'know') {
    nextBox = Math.min(6, nextBox + 1);
    ef = Math.min(2.8, ef + 0.12);
    const base = BASE_INTERVALS[nextBox - 1] || 30;
    const scaled = Math.max(1, Math.round(base * (ef / 2.3)));
    nextDue = nowDay + scaled;
  }

  return touchStudyDay({
    ...state,
    learned: {
      ...state.learned,
      [key]: {
        box: nextBox,
        due: nextDue,
        reviews: (prev.reviews || 0) + 1,
        lastDay: nowDay,
        ef: Number(ef.toFixed(2)),
        lapses,
      },
    },
  });
}

/**
 * Prioritize due words intelligently:
 * 1) Weakest / most lapsed words first, 2) overdue longest, 3) highest Quran frequency.
 */
export function getDueWordIndices(state, limit = 20) {
  const nowDay = todayEpochDay();
  const due = [];
  for (const [k, info] of Object.entries(state.learned)) {
    if ((info.due || 0) <= nowDay) {
      due.push({
        idx: Number(k),
        due: info.due || 0,
        box: info.box || 1,
        lapses: info.lapses || 0,
      });
    }
  }
  due.sort((a, b) => a.box - b.box || b.lapses - a.lapses || a.due - b.due || a.idx - b.idx);
  return due.slice(0, limit).map((x) => x.idx);
}

export function getWeakWordIndices(state, limit = 10) {
  return Object.entries(state.learned)
    .filter(([, info]) => (info.lapses || 0) > 0 || (info.box || 1) === 1)
    .sort((a, b) => (b[1].lapses || 0) - (a[1].lapses || 0) || (a[1].box || 1) - (b[1].box || 1))
    .slice(0, limit)
    .map(([k]) => Number(k));
}

export function getAllLearnedIndices(state) {
  return Object.keys(state.learned)
    .map(Number)
    .filter(Number.isInteger)
    .sort((a, b) => a - b);
}

/**
 * Honest coverage percentage based on real frequency sum of the 5,086 table entries.
 * Never exceeds 100.0%.
 */
export function computeCoverage(state, words, totalFreq) {
  let sum = 0;
  for (const k of Object.keys(state.learned)) {
    const w = words[Number(k)];
    if (w) sum += Number(w[1]) || 0;
  }
  if (!totalFreq || totalFreq <= 0) return 0;
  return Math.min(100, (sum / totalFreq) * 100);
}

/**
 * Find next unlearned batch of `size` words starting from optional startIdx.
 */
export function getNextLessonWords(state, totalWords, size = 5, startIdx = 0) {
  const out = [];
  for (let i = startIdx; i < totalWords && out.length < size; i++) {
    if (!state.learned[String(i)]) out.push(i);
  }
  if (out.length === 0 && startIdx > 0) {
    for (let i = 0; i < totalWords && out.length < size; i++) {
      if (!state.learned[String(i)]) out.push(i);
    }
  }
  return out;
}

/**
 * Current level (1..51, 100 entries per level).
 */
export function getCurrentLevel(state, totalWords) {
  const totalLevels = Math.ceil(totalWords / 100);
  for (let lvl = 1; lvl <= totalLevels; lvl++) {
    const start = (lvl - 1) * 100;
    const end = Math.min(lvl * 100, totalWords);
    let done = 0;
    for (let i = start; i < end; i++) {
      if (state.learned[String(i)]) done++;
    }
    if (done < end - start) return lvl;
  }
  return totalLevels;
}
