/**
 * Audio playback manager:
 * - Quranic ayahs: inline HTML5 <audio> via Husary (EveryAyah 128kbps) with 1.0x / 0.75x speed.
 * - Arabic alphabet (29 letters): offline embedded base64 MP3 clips.
 * - Single words: gentle browser Web Speech API fallback (ar-SA / ar).
 */

const HUSARY_BASE = 'https://everyayah.com/data/Husary_128kbps/';

export function getHusaryUrl(ref) {
  const [s, a] = String(ref || '').split(':');
  const ss = String(Number(s) || 0).padStart(3, '0');
  const aa = String(Number(a) || 0).padStart(3, '0');
  return `${HUSARY_BASE}${ss}${aa}.mp3`;
}

let activeAudio = null;
let activeId = null;
const listeners = new Set();

export function onAudioChange(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

function emit(payload) {
  for (const fn of listeners) fn(payload);
}

export function stopAllAudio() {
  if (activeAudio) {
    try {
      activeAudio.pause();
      activeAudio.currentTime = 0;
    } catch {}
    activeAudio = null;
  }
  activeId = null;
  try {
    if (window.speechSynthesis) window.speechSynthesis.cancel();
  } catch {}
  emit({ id: null, state: 'idle' });
}

export function getAudioState() {
  if (!activeAudio || !activeId) return { id: null, state: 'idle' };
  return {
    id: activeId,
    state: activeAudio.paused ? 'paused' : 'playing',
  };
}

export function playInlineAudio(id, src, rate = 1.0) {
  // Toggle pause if same audio is currently playing
  if (activeAudio && activeId === id && !activeAudio.paused) {
    activeAudio.pause();
    emit({ id, state: 'paused' });
    return;
  }
  stopAllAudio();

  try {
    const audio = new Audio(src);
    audio.preload = 'auto';
    audio.playbackRate = rate;
    activeAudio = audio;
    activeId = id;
    emit({ id, state: 'loading' });

    audio.addEventListener('playing', () => {
      if (activeId === id) emit({ id, state: 'playing' });
    });
    audio.addEventListener('ended', () => {
      if (activeId === id) {
        activeAudio = null;
        activeId = null;
        emit({ id: null, state: 'idle' });
      }
    });
    audio.addEventListener('error', () => {
      if (activeId === id) {
        activeAudio = null;
        activeId = null;
        emit({ id, state: 'error' });
      }
    });

    const p = audio.play();
    if (p && typeof p.catch === 'function') {
      p.catch(() => {
        if (activeId === id) {
          activeAudio = null;
          activeId = null;
          emit({ id, state: 'error' });
        }
      });
    }
  } catch {
    emit({ id, state: 'error' });
  }
}

export function speakArabicWord(text, slow = false) {
  stopAllAudio();
  if (!('speechSynthesis' in window) || !text) {
    return { ok: false };
  }
  try {
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = 'ar-SA';
    u.rate = slow ? 0.55 : 0.85;
    const voices = window.speechSynthesis.getVoices?.() || [];
    const arVoice = voices.find((v) => /^ar/i.test(v.lang));
    if (arVoice) u.voice = arVoice;
    window.speechSynthesis.speak(u);
    return { ok: true, hasArabicVoice: !!arVoice };
  } catch {
    return { ok: false };
  }
}
