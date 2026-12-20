/**
 * Minimal geometric inline SVG icons (zero living creatures — no turtle icon!).
 * Includes calm botanical growth SVGs for "My Garden".
 */

function svg(paths, size = 20) {
  return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths}</svg>`;
}

export const Icons = {
  home: (s = 20) => svg('<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5"/>', s),
  path: (s = 20) => svg('<circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="5" r="2.5"/><path d="M8.5 19H15a3.5 3.5 0 0 0 0-7H9a3.5 3.5 0 0 1 0-7h6.5"/>', s),
  practice: (s = 20) => svg('<path d="M12 3v18"/><path d="M4.5 7.5 12 3l7.5 4.5"/><path d="M4.5 16.5 12 21l7.5-4.5"/><path d="M4.5 7.5v9"/><path d="M19.5 7.5v9"/>', s),
  library: (s = 20) => svg('<path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/>', s),
  settings: (s = 20) => svg('<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 1 1-4 0v-.09a1.65 1.65 0 0 0-1-1.51 1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 1 1 0-4h.09a1.65 1.65 0 0 0 1.51-1 1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06a1.65 1.65 0 0 0 1.82.33h.08a1.65 1.65 0 0 0 1-1.51V3a2 2 0 1 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82v.08a1.65 1.65 0 0 0 1.51 1H21a2 2 0 1 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>', s),
  sun: (s = 18) => svg('<circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M4.93 19.07l1.41-1.41m11.32-11.32 1.41-1.41"/>', s),
  moon: (s = 18) => svg('<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"/>', s),
  play: (s = 17) => svg('<polygon points="6 4 20 12 6 20 6 4" fill="currentColor" stroke="none"/>', s),
  pause: (s = 17) => svg('<rect x="6" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/><rect x="14" y="4" width="4" height="16" rx="1" fill="currentColor" stroke="none"/>', s),
  volume: (s = 17) => svg('<polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/><path d="M18.8 5.8a9 9 0 0 1 0 12.4"/>', s),
  tempo: (s = 16) => svg('<path d="M3 12h3l2-5 4 10 2-5h7"/>', s),
  headphones: (s = 19) => svg('<path d="M3 18v-6a9 9 0 0 1 18 0v6"/><path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z"/><path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z"/>', s),
  repeat: (s = 19) => svg('<path d="m17 2 4 4-4 4"/><path d="M3 11V9a4 4 0 0 1 4-4h14"/><path d="m7 22-4-4 4-4"/><path d="M21 13v2a4 4 0 0 1-4 4H3"/>', s),
  bookOpen: (s = 19) => svg('<path d="M2 4h6a4 4 0 0 1 4 4v13a3 3 0 0 0-3-3H2z"/><path d="M22 4h-6a4 4 0 0 0-4 4v13a3 3 0 0 1 3-3h7z"/>', s),
  roots: (s = 19) => svg('<circle cx="12" cy="5" r="2.5"/><circle cx="6" cy="19" r="2.5"/><circle cx="18" cy="19" r="2.5"/><path d="M12 7.5v4.5m0 0-4.5 5m4.5-5 4.5 5"/>', s),
  check: (s = 18) => svg('<polyline points="20 6 9 17 4 12"/>', s),
  close: (s = 20) => svg('<line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>', s),
  arrowRight: (s = 18) => svg('<line x1="5" y1="12" x2="19" y2="12"/><polyline points="12 5 19 12 12 19"/>', s),
  arrowLeft: (s = 18) => svg('<line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/>', s),
  external: (s = 15) => svg('<path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/><polyline points="15 3 21 3 21 9"/><line x1="10" y1="14" x2="21" y2="3"/>', s),
  refresh: (s = 16) => svg('<path d="M21 12a9 9 0 1 1-2.64-6.36L21 8"/><polyline points="21 3 21 8 16 8"/>', s),
  download: (s = 17) => svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/>', s),
  upload: (s = 17) => svg('<path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="17 8 12 3 7 8"/><line x1="12" y1="3" x2="12" y2="15"/>', s),
};

/**
 * Calm botanical illustration (stages 0..5: seed -> sprout -> leaves -> bud -> blossom -> fruit).
 * Purely botanical / geometric — no living creatures.
 */
export function plantSvg(stage, size = 44) {
  const s = Math.max(0, Math.min(5, Math.round(stage || 0)));
  const soil = '<ellipse cx="24" cy="39" rx="13" ry="3.2" fill="#8A6B49" opacity="0.35"/>';
  if (s === 0) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">${soil}<ellipse cx="24" cy="36" rx="4.5" ry="3" fill="#A67C2E"/></svg>`;
  }
  if (s === 1) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">${soil}<path d="M24 38V24" stroke="#14532D" stroke-width="2.4" stroke-linecap="round"/><path d="M24 25c0-6 6-9 10-7-1 5-5 8-10 7Z" fill="#2E7D52"/></svg>`;
  }
  if (s === 2) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">${soil}<path d="M24 38V19" stroke="#14532D" stroke-width="2.4" stroke-linecap="round"/><path d="M24 27c-6 0-10-4-11-9 5-1 10 3 11 9Z" fill="#2E7D52"/><path d="M24 23c6 0 10-4 11-9-5-1-10 3-11 9Z" fill="#3FA37C"/></svg>`;
  }
  if (s === 3) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">${soil}<path d="M24 38V16" stroke="#14532D" stroke-width="2.4" stroke-linecap="round"/><path d="M24 29c-6 0-10-4-11-9 5-1 10 3 11 9Z" fill="#2E7D52"/><path d="M24 25c6 0 10-4 11-9-5-1-10 3-11 9Z" fill="#3FA37C"/><path d="M24 16c-3-4-2-8 0-10 2 2 3 6 0 10Z" fill="#A67C2E"/></svg>`;
  }
  if (s === 4) {
    return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">${soil}<path d="M24 38V16" stroke="#14532D" stroke-width="2.4" stroke-linecap="round"/><path d="M24 30c-6 0-10-4-11-9 5-1 10 3 11 9Z" fill="#2E7D52"/><path d="M24 26c6 0 10-4 11-9-5-1-10 3-11 9Z" fill="#3FA37C"/><circle cx="24" cy="13" r="4.5" fill="#A67C2E"/><circle cx="19" cy="15" r="3" fill="#D4AF6A" opacity="0.85"/><circle cx="29" cy="15" r="3" fill="#D4AF6A" opacity="0.85"/><circle cx="24" cy="10" r="2.6" fill="#FAF7F0"/></svg>`;
  }
  return `<svg width="${size}" height="${size}" viewBox="0 0 48 48" fill="none" aria-hidden="true">${soil}<path d="M24 38V14" stroke="#14532D" stroke-width="2.6" stroke-linecap="round"/><path d="M24 31c-7 0-11-4-12-10 6-1 11 3 12 10Z" fill="#14532D"/><path d="M24 27c7 0 11-4 12-10-6-1-11 3-12 10Z" fill="#2E7D52"/><path d="M24 20c-5 0-8-3-9-7 4-1 8 2 9 7Z" fill="#3FA37C"/><circle cx="24" cy="12" r="5" fill="#A67C2E"/><circle cx="22.3" cy="10.4" r="1.4" fill="#FAF7F0" opacity="0.7"/></svg>`;
}
