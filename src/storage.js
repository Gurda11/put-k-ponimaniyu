/**
 * Local-first progress persistence via localStorage + JSON backup/restore.
 * Zero streaks, zero points, zero guilt. Preserves progress across updates.
 */

export const STORAGE_KEY = 'pk_quran_progress_v2';
const LEGACY_KEYS = ['quran_progress', 'put_k_ponimaniyu_progress'];

export function todayKey(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function todayEpochDay(date = new Date()) {
  return Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
}

export function createDefaultState() {
  return {
    version: 2,
    lang: 'ru',
    theme: 'night', // 'day' (Warm Sand #FAF7F0 / #14532D) | 'night' (Emerald Arch Sanctuary)
    branch: null, // 'reader' | 'beginner' | null
    lessonSize: 5, // 5 | 6 | 7
    showTranslit: true,
    // learned: { [wordIdx]: { box: 1..6, due: epochDay, reviews: number, lastDay: epochDay } }
    learned: {},
    // unique YYYY-MM-DD days user studied (no streak penalty!)
    studyDays: [],
    alphaDone: [],
    tajDone: [],
    surahDone: [],
    gatesPassed: [],
  };
}

let storageAvailable = true;

export function isStorageAvailable() {
  return storageAvailable;
}

export function sanitizeState(raw) {
  const base = createDefaultState();
  if (!raw || typeof raw !== 'object') return base;

  const lang = ['ru', 'de', 'en'].includes(raw.lang) ? raw.lang : base.lang;
  const theme = raw.theme === 'night' || raw.theme === 'dark' ? 'night' : 'day';
  const branch = raw.branch === 'reader' || raw.branch === 'beginner' ? raw.branch : null;
  const lessonSize = [5, 6, 7].includes(Number(raw.lessonSize)) ? Number(raw.lessonSize) : 5;
  const showTranslit = raw.showTranslit !== false;

  const learned = {};
  const nowDay = todayEpochDay();

  // Support v2 format
  if (raw.learned && typeof raw.learned === 'object') {
    for (const [k, v] of Object.entries(raw.learned)) {
      const idx = Number(k);
      if (!Number.isInteger(idx) || idx < 0 || idx >= 5086) continue;
      if (v && typeof v === 'object') {
        learned[String(idx)] = {
          box: Math.max(1, Math.min(6, Number(v.box) || 1)),
          due: Number.isFinite(Number(v.due)) ? Number(v.due) : nowDay + 1,
          reviews: Math.max(0, Number(v.reviews) || 0),
          lastDay: Number.isFinite(Number(v.lastDay)) ? Number(v.lastDay) : nowDay,
        };
      }
    }
  }

  // Migrate legacy v1 format (stages + srs) if present
  if (raw.stages && typeof raw.stages === 'object') {
    const oldSrs = raw.srs && typeof raw.srs === 'object' ? raw.srs : {};
    for (const [k, st] of Object.entries(raw.stages)) {
      const idx = Number(k);
      if (!Number.isInteger(idx) || idx < 0 || idx >= 5086 || Number(st) < 1) continue;
      if (!learned[String(idx)]) {
        const s = oldSrs[String(idx)];
        learned[String(idx)] = {
          box: Array.isArray(s) ? Math.max(1, Math.min(6, Number(s[0]) || 1)) : 1,
          due: Array.isArray(s) && Number.isFinite(Number(s[1])) ? Number(s[1]) : nowDay + 1,
          reviews: Array.isArray(s) ? Math.max(0, Number(s[2]) || 0) : 1,
          lastDay: nowDay,
        };
      }
    }
  }

  const daySet = new Set();
  if (Array.isArray(raw.studyDays)) {
    for (const d of raw.studyDays) {
      if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) daySet.add(d);
    }
  }
  if (raw.activity && typeof raw.activity === 'object') {
    for (const d of Object.keys(raw.activity)) {
      if (/^\d{4}-\d{2}-\d{2}$/.test(d)) daySet.add(d);
    }
  }

  const cleanIntArr = (arr, max) =>
    Array.isArray(arr)
      ? Array.from(new Set(arr.map(Number).filter((x) => Number.isInteger(x) && x >= 0 && x < max)))
      : [];

  return {
    version: 2,
    lang,
    theme,
    branch,
    lessonSize,
    showTranslit,
    learned,
    studyDays: Array.from(daySet).sort(),
    alphaDone: cleanIntArr(raw.alphaDone || raw.learnedLetters, 29),
    tajDone: cleanIntArr(raw.tajDone, 13),
    surahDone: cleanIntArr(raw.surahDone, 7),
    gatesPassed: cleanIntArr(raw.gatesPassed, 5087),
  };
}

export function loadProgress() {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) {
      storageAvailable = true;
      return sanitizeState(JSON.parse(raw));
    }
    for (const legacyKey of LEGACY_KEYS) {
      const leg = window.localStorage.getItem(legacyKey);
      if (leg) {
        const migrated = sanitizeState(JSON.parse(leg));
        saveProgress(migrated);
        return migrated;
      }
    }
    // Probe write availability
    window.localStorage.setItem('__pk_probe__', '1');
    window.localStorage.removeItem('__pk_probe__');
    storageAvailable = true;
    return createDefaultState();
  } catch {
    storageAvailable = false;
    return createDefaultState();
  }
}

export function saveProgress(state) {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    storageAvailable = true;
    return true;
  } catch {
    storageAvailable = false;
    return false;
  }
}

export function touchStudyDay(state) {
  const day = todayKey();
  if (state.studyDays.includes(day)) return state;
  return { ...state, studyDays: [...state.studyDays, day].sort() };
}
