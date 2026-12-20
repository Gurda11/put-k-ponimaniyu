/**
 * Calm Spaced Repetition System (SRS).
 * 3 calm buttons: "dont" (Не знаю) | "learning" (Изучаю) | "know" (Знаю).
 * Expanding intervals are managed strictly in the background and NEVER displayed.
 */

import { todayEpochDay, touchStudyDay } from './storage.js';

// Hidden expanding intervals (days) for boxes 1..6
const BOX_INTERVALS = [1, 3, 7, 14, 30, 60];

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
      };
    }
  }
  return touchStudyDay({ ...state, learned });
}

export function gradeWord(state, wordIdx, grade) {
  const nowDay = todayEpochDay();
  const key = String(wordIdx);
  const prev = state.learned[key] || { box: 1, due: nowDay, reviews: 0, lastDay: nowDay };

  let nextBox = prev.box;
  let nextDue = nowDay + 1;

  if (grade === 'dont') {
    nextBox = 1;
    // Returns again calmly tomorrow (and stays in current session queue if needed)
    nextDue = nowDay;
  } else if (grade === 'learning') {
    nextBox = Math.max(1, Math.min(2, prev.box));
    nextDue = nowDay + 1;
  } else if (grade === 'know') {
    nextBox = Math.min(6, prev.box + 1);
    const days = BOX_INTERVALS[nextBox - 1] || 30;
    nextDue = nowDay + days;
  }

  return touchStudyDay({
    ...state,
    learned: {
      ...state.learned,
      [key]: {
        box: nextBox,
        due: nextDue,
        reviews: prev.reviews + 1,
        lastDay: nowDay,
      },
    },
  });
}

export function getDueWordIndices(state, limit = 20) {
  const nowDay = todayEpochDay();
  const due = [];
  for (const [k, info] of Object.entries(state.learned)) {
    if (info.due <= nowDay) {
      due.push({ idx: Number(k), due: info.due, box: info.box });
    }
  }
  due.sort((a, b) => a.box - b.box || a.due - b.due || a.idx - b.idx);
  return due.slice(0, limit).map((x) => x.idx);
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
