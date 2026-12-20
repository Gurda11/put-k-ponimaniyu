/**
 * Smart Pedagogical Algorithms (zero AI, 100% deterministic & verified data):
 * 1. Smart Ayah-Unlock Recommender: finds verified context ayahs that are 1–3 words
 *    away from being 100% readable so learners get immediate "Aha!" moments.
 * 2. Surah Comprehension Analyzer: computes real learned word coverage for each of the 7 surahs.
 * 3. Word of the Day Selector: deterministic meaningful daily word from high-frequency corpus.
 * 4. Smart POS-Matched Distractor Picker: selects pedagogically realistic quiz choices.
 * 5. Calm Milestones & Weekly Rhythm (zero streaks, zero penalties, pure quiet encouragement).
 */

import { normalizeArabic } from './i18n.js';
import { todayKey } from './storage.js';
import { computeCoverage, getDueWordIndices } from './srs.js';

/**
 * Find the nearest locked verified context ayah (missing 1..5 words)
 * so the app can offer a targeted "Unlock this ayah" mini-lesson!
 */
export function findNextUnlockableAyah(state, data) {
  const known = new Set(Object.keys(state.learned).map(Number));
  let best = null;
  for (const [ref, idxs] of data.contextAyahs) {
    if (!idxs || !idxs.length) continue;
    const missing = idxs.filter((i) => !known.has(i));
    if (missing.length === 0) continue;
    if (!best || missing.length < best.missing.length || (missing.length === best.missing.length && idxs.length > best.total)) {
      best = {
        ref,
        total: idxs.length,
        have: idxs.length - missing.length,
        missing,
        allWords: idxs,
      };
    }
  }
  return best;
}

/**
 * Count how many verified context ayahs are currently 100% unlocked.
 */
export function countUnlockedContextAyahs(state, data) {
  const known = new Set(Object.keys(state.learned).map(Number));
  let count = 0;
  for (const [, idxs] of data.contextAyahs) {
    if (idxs.length > 0 && idxs.every((i) => known.has(i))) count++;
  }
  return count;
}

function softNormArabic(s) {
  return String(s || '')
    .replace(/([\u064B-\u0650])\u0651/g, '\u0651$1') // canonical shadda before vowel
    .replace(/[\u06D6-\u06ED\u0640\u0652\u06E1\u0653\u0654\u0655\u06DF\u06E0]/g, '')
    .replace(/[ٱأإآ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .trim();
}

let tokenIndexCache = null;
let tokenIndexDataRef = null;
function getTokenIndex(data) {
  if (tokenIndexCache && tokenIndexDataRef === data) return tokenIndexCache;
  const wfExact = new Map();
  const wfSoft = new Map();
  const wfPlain = new Map();
  if (Array.isArray(data.wordforms)) {
    for (const wf of data.wordforms) {
      if (!wf || wf[2] < 0) continue;
      const raw = String(wf[0] || '').replace(/[\u06D6-\u06DC\u06DE-\u06ED]/g, '').trim();
      if (raw && !wfExact.has(raw)) wfExact.set(raw, wf[2]);
      const sn = softNormArabic(wf[0]);
      if (sn && !wfSoft.has(sn)) wfSoft.set(sn, wf[2]);
      const pn = normalizeArabic(wf[0]);
      if (pn && !wfPlain.has(pn)) wfPlain.set(pn, wf[2]);
    }
  }
  const wSoft = new Map();
  const wPlain = new Map();
  data.words.forEach((w, idx) => {
    const sn = softNormArabic(w[0]);
    if (sn) {
      if (!wSoft.has(sn)) wSoft.set(sn, idx);
      const snNoCase = sn.replace(/[\u064B-\u0650]$/, '');
      if (snNoCase && !wSoft.has(snNoCase)) wSoft.set(snNoCase, idx);
    }
    const pn = normalizeArabic(w[0]);
    if (pn && !wPlain.has(pn)) wPlain.set(pn, idx);
  });
  tokenIndexDataRef = data;
  tokenIndexCache = { wfExact, wfSoft, wfPlain, wSoft, wPlain };
  return tokenIndexCache;
}

const VOCALIZED_PREFIXES = ['وَال', 'فَال', 'بِال', 'لِل', 'ال', 'وَ', 'فَ', 'بِ', 'لِ'];

/**
 * Resolve an Arabic ayah token to a verified word index in data.words.
 * Prefers exact vocalized wordforms, then vocalized lemmas (keeping harakat to prevent
 * collisions like بِسْمِ vs سَمّ or قُلْ vs قَلَّ or مَلِكِ vs مَلَك or جِنَّة vs جَنَّة).
 */
export function resolveAyahTokenWordIdx(tok, data) {
  if (!tok || !data) return undefined;
  const { wfExact, wfSoft, wfPlain, wSoft, wPlain } = getTokenIndex(data);
  const raw = String(tok).replace(/[\u06D6-\u06DC\u06DE-\u06ED]/g, '').trim();
  if (raw && wfExact.has(raw)) return wfExact.get(raw);

  const sn = softNormArabic(tok);
  if (sn && wfSoft.has(sn)) return wfSoft.get(sn);

  const snNoCase = sn.replace(/[\u064B-\u0650]$/, '');
  if (sn && wSoft.has(sn)) return wSoft.get(sn);
  if (snNoCase && wSoft.has(snNoCase)) return wSoft.get(snNoCase);

  for (const p of VOCALIZED_PREFIXES) {
    if (snNoCase.startsWith(p)) {
      const rest = snNoCase.slice(p.length);
      if (normalizeArabic(rest).length < 3) continue;
      if (wSoft.has(rest)) return wSoft.get(rest);
      const restNoLeadingShadda = rest.replace(/^(.)\u0651/, '$1');
      if (wSoft.has(restNoLeadingShadda)) return wSoft.get(restNoLeadingShadda);
    }
  }

  const pn = normalizeArabic(tok);
  if (pn && wfPlain.has(pn)) return wfPlain.get(pn);
  if (pn && wPlain.has(pn)) return wPlain.get(pn);
  return undefined;
}

let surahWordIndexCache = null;
let surahWordIndexDataRef = null;
export function getSurahWordStats(state, data) {
  if (!surahWordIndexCache || surahWordIndexDataRef !== data) {
    surahWordIndexDataRef = data;
    surahWordIndexCache = data.surahs.map((s) => {
      const wordSet = new Set();
      for (const a of s.ay || []) {
        for (const tok of String(a.ar || '').split(/\s+/)) {
          const wi = resolveAyahTokenWordIdx(tok, data);
          if (wi !== undefined) wordSet.add(wi);
        }
      }
      return Array.from(wordSet);
    });
  }

  return data.surahs.map((s, idx) => {
    const all = surahWordIndexCache[idx] || [];
    const learned = all.filter((wi) => !!state.learned[String(wi)]);
    const missing = all.filter((wi) => !state.learned[String(wi)]);
    return {
      surahIdx: idx,
      num: s.num,
      ru: s.ru,
      de: s.de,
      en: s.en,
      totalWords: all.length,
      learnedWords: learned.length,
      missingWords: missing,
      pct: all.length ? Math.round((learned.length / all.length) * 100) : 0,
    };
  });
}

/**
 * Deterministic "Word of the Day" from rich content words (with root + ayah) in top 400.
 */
export function getWordOfTheDayIdx(data, date = new Date()) {
  const pool = [];
  const limit = Math.min(450, data.words.length);
  for (let i = 0; i < limit; i++) {
    const w = data.words[i];
    if (w && w[2] && w[6] && data.ayahs[w[6]] && w[3] && w[4] && w[5]) {
      pool.push(i);
    }
  }
  if (!pool.length) return 1;
  const dayNum = Math.floor(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86400000);
  return pool[dayNum % pool.length];
}

/**
 * Compute calm weekly rhythm (Mon..Sun of current week) — NO streak penalty, just calm presence dots.
 */
export function getWeeklyRhythm(state, lang, now = new Date()) {
  const labels = {
    ru: ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'],
    de: ['Mo', 'Di', 'Mi', 'Do', 'Fr', 'Sa', 'So'],
    en: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
  }[lang] || ['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'];

  const monOffset = (now.getDay() + 6) % 7;
  const monday = new Date(now);
  monday.setDate(now.getDate() - monOffset);
  const today = todayKey(now);
  const studiedSet = new Set(state.studyDays || []);

  return labels.map((label, idx) => {
    const d = new Date(monday);
    d.setDate(monday.getDate() + idx);
    const key = todayKey(d);
    return {
      label,
      key,
      done: studiedSet.has(key),
      isToday: key === today,
    };
  });
}

/**
 * Smart POS-matched distractor picker for quizzes & dictation.
 */
export function pickSmartDistractors(targetIdx, data, lang, count = 3) {
  const target = data.words[targetIdx];
  const targetPos = target?.[10] || '';
  const targetMeaning = lang === 'de' ? target?.[4] : lang === 'en' ? target?.[5] : target?.[3];
  const usedMeanings = new Set([String(targetMeaning || '').toLowerCase()]);
  const out = [];

  // Search nearby frequency band with matching POS first
  const bandStart = Math.max(0, targetIdx - 80);
  const bandEnd = Math.min(data.words.length, targetIdx + 120);
  const samePos = [];
  const fallback = [];

  for (let i = bandStart; i < bandEnd; i++) {
    if (i === targetIdx) continue;
    const w = data.words[i];
    const m = lang === 'de' ? w[4] : lang === 'en' ? w[5] : w[3];
    if (!m || usedMeanings.has(m.toLowerCase())) continue;
    if (w[10] === targetPos) samePos.push({ idx: i, m });
    else fallback.push({ idx: i, m });
  }

  const shuffleLocal = (arr) => [...arr].sort(() => Math.random() - 0.5);
  for (const cand of [...shuffleLocal(samePos), ...shuffleLocal(fallback)]) {
    if (out.length >= count) break;
    const low = cand.m.toLowerCase();
    if (!usedMeanings.has(low)) {
      usedMeanings.add(low);
      out.push(cand);
    }
  }
  return out;
}

/**
 * Garden overall stage (0..5) based on learned count & average box strength.
 */
export function getGardenOverview(state) {
  const entries = Object.values(state.learned);
  const count = entries.length;
  if (count === 0) return { stage: 0, count: 0, blooming: 0 };
  const blooming = entries.filter((x) => (x.box || 1) >= 4).length;
  let stage = 1;
  if (count >= 100 || blooming >= 20) stage = 5;
  else if (count >= 50 || blooming >= 10) stage = 4;
  else if (count >= 25) stage = 3;
  else if (count >= 10) stage = 2;
  return { stage, count, blooming };
}

/**
 * Calm, meaningful milestones (no guilt, no countdowns, pure encouragement).
 */
export function computeMilestones(state, data) {
  const learnedCount = Object.keys(state.learned).length;
  const cov = computeCoverage(state, data.words, data.meta.freqSum);
  const unlockedCtx = countUnlockedContextAyahs(state, data);
  const fatiha = getSurahWordStats(state, data)[0] || { learnedWords: 0, totalWords: 19 };
  const days = (state.studyDays || []).length;
  const alpha = (state.alphaDone || []).length;
  const taj = (state.tajDone || []).length;

  const defs = [
    {
      id: 'first-5',
      cur: learnedCount,
      target: 5,
      ru: ['Первая пятёрка', 'Изучить первые 5 слов'],
      de: ['Die ersten fünf', 'Die ersten 5 Wörter lernen'],
      en: ['First five', 'Learn your first 5 words'],
    },
    {
      id: 'gate-20',
      cur: learnedCount,
      target: 20,
      ru: ['Первые ворота', 'Пройти первые 20 слов'],
      de: ['Erstes Tor', 'Die ersten 20 Wörter meistern'],
      en: ['First gate', 'Master the first 20 words'],
    },
    {
      id: 'first-ctx',
      cur: unlockedCtx,
      target: 1,
      ru: ['Первый аят целиком', 'Открыть 1 аят в контекстном чтении'],
      de: ['Erster ganzer Vers', '1 Vers im Kontextlesen öffnen'],
      en: ['First full ayah', 'Unlock 1 ayah in context reading'],
    },
    {
      id: 'fatiha',
      cur: fatiha.learnedWords,
      target: Math.max(1, fatiha.totalWords),
      ru: ['Аль-Фатиха по словам', `Понимать слова первой суры (${fatiha.totalWords})`],
      de: ['Al-Fatiha Wort für Wort', `Wörter der ersten Sure (${fatiha.totalWords})`],
      en: ['Al-Fatiha word by word', `Understand Surah 1 words (${fatiha.totalWords})`],
    },
    {
      id: 'hundred',
      cur: learnedCount,
      target: 100,
      ru: ['Сто ключей', 'Изучить 100 записей таблицы'],
      de: ['Hundert Schlüssel', '100 Einträge lernen'],
      en: ['One hundred keys', 'Learn 100 table entries'],
    },
    {
      id: 'cov-50',
      cur: Math.floor(cov),
      target: 50,
      ru: ['Половина текста Корана', 'Достичь 50% покрытия по частотности'],
      de: ['Hälfte des Korantextes', '50% Häufigkeits-Abdeckung erreichen'],
      en: ['Half the Quran text', 'Reach 50% frequency coverage'],
    },
    {
      id: 'tajwid-3',
      cur: taj,
      target: 3,
      ru: ['Красивое чтение', 'Пройти 3 урока Таджвида'],
      de: ['Schöne Rezitation', '3 Tadschwīd-Lektionen abschließen'],
      en: ['Beautiful recitation', 'Complete 3 Tajwid lessons'],
    },
    {
      id: 'alpha-all',
      cur: alpha,
      target: 29,
      ru: ['Алфавит освоен', 'Изучить все 29 арабских букв'],
      de: ['Alphabet gemeistert', 'Alle 29 arabischen Buchstaben'],
      en: ['Alphabet mastered', 'Learn all 29 Arabic letters'],
    },
    {
      id: 'days-7',
      cur: days,
      target: 7,
      ru: ['Семь дней на пути', 'Заниматься в 7 разных дней (в своём ритме)'],
      de: ['Sieben Tage auf dem Weg', 'An 7 Tagen lernen (im eigenen Rhythmus)'],
      en: ['Seven days on the path', 'Study on 7 different days (at your own pace)'],
    },
    {
      id: 'top-500',
      cur: learnedCount,
      target: 500,
      ru: ['500 частых слов (~80%)', 'Около 80% встречающихся слов Корана'],
      de: ['500 häufige Wörter (~80%)', 'Etwa 80% der vorkommenden Koran-Wörter'],
      en: ['500 frequent words (~80%)', 'About 80% of occurring Quranic words'],
    },
  ];

  return defs.map((m) => ({
    ...m,
    done: m.cur >= m.target,
    pct: Math.min(100, Math.round((Math.min(m.cur, m.target) / m.target) * 100)),
  }));
}

/**
 * Smart Next-Step Insight for Home Screen ("Что даст наибольший результат сейчас").
 */
export function getSmartHomeRecommendation(state, data) {
  const due = getDueWordIndices(state, 30);
  const learnedCount = Object.keys(state.learned).length;
  const nextAyah = findNextUnlockableAyah(state, data);
  const fatiha = getSurahWordStats(state, data)[0];
  const nextGate = Math.ceil((learnedCount + 1) / 20) * 20;
  const toNextGate = Math.max(1, nextGate - learnedCount);

  return {
    dueCount: due.length,
    nextAyah,
    fatiha,
    nextGate,
    toNextGate,
  };
}
