/**
 * Settings View:
 * - Language (RU / DE / EN)
 * - Theme (Light Sand & Emerald / Night Emerald)
 * - Lesson size (5 / 6 / 7 words)
 * - Transliteration toggle
 * - Honest localStorage explanation + JSON Backup Export / Import + safe 2-step Reset
 * - Honest numbers (4,823 / 5,086 / 18,993) & verified sources disclosure
 */

import { Icons } from '../icons.js';
import { t } from '../i18n.js';
import { esc } from '../components.js';

export function renderSettingsView(data, state, uiState) {
  const lang = state.lang;
  const sources = t('sourcesBody', lang);

  return `
    <div class="card">
      <p class="eyebrow">${esc(t('secAppearance', lang))}</p>
      <h2>${esc(t('settingsTitle', lang))}</h2>

      <!-- Language -->
      <div style="margin-top:14px;">
        <p class="small-note" style="font-weight:700;margin-bottom:8px;">${esc(t('languageLabel', lang))}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          ${[
            ['ru', 'Русский'],
            ['de', 'Deutsch'],
            ['en', 'English'],
          ]
            .map(([code, label]) => `<button type="button" class="seg-btn" aria-pressed="${lang === code}" data-set-lang="${code}">${esc(label)}</button>`)
            .join('')}
        </div>
      </div>

      <!-- Theme -->
      <div style="margin-top:16px;">
        <p class="small-note" style="font-weight:700;margin-bottom:8px;">${esc(t('themeLabel', lang))}</p>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button type="button" class="seg-btn" aria-pressed="${state.theme === 'day'}" data-set-theme="day">${esc(t('themeDay', lang))}</button>
          <button type="button" class="seg-btn" aria-pressed="${state.theme === 'night'}" data-set-theme="night">${esc(t('themeNight', lang))}</button>
        </div>
      </div>

      <!-- Lesson Size (5 / 6 / 7) -->
      <div style="margin-top:16px;">
        <p class="small-note" style="font-weight:700;margin-bottom:8px;">${esc(t('lessonSizeLabel', lang))}</p>
        <div style="display:flex;gap:8px;">
          ${[5, 6, 7]
            .map((sz) => `<button type="button" class="seg-btn" aria-pressed="${state.lessonSize === sz}" data-set-lesson-size="${sz}">${sz}</button>`)
            .join('')}
        </div>
      </div>

      <!-- Transliteration -->
      <div style="margin-top:16px;display:flex;align-items:center;justify-content:space-between;gap:12px;">
        <span style="font-size:15px;font-weight:600;">${esc(t('translitLabel', lang))}</span>
        <button type="button" class="seg-btn" aria-pressed="${state.showTranslit}" data-toggle-translit="1">
          ${esc(state.showTranslit ? t('onLabel', lang) : t('offLabel', lang))}
        </button>
      </div>
    </div>

    <!-- Honest Storage & JSON Backup -->
    <div class="card">
      <p class="eyebrow">${esc(t('secStorage', lang))}</p>
      <p class="small-note" style="margin-bottom:14px;">${esc(t('storageHonestNote', lang))}</p>

      <div style="display:grid;gap:10px;">
        <button type="button" class="btn btn-primary btn-full" data-export-backup="1">
          ${Icons.download(17)} <span>${esc(t('exportBackup', lang))}</span>
        </button>
        <label class="btn btn-secondary btn-full" style="cursor:pointer;">
          ${Icons.upload(17)} <span>${esc(t('importBackup', lang))}</span>
          <input type="file" accept="application/json,.json" data-import-backup="1" style="display:none;">
        </label>
      </div>

      <div class="hairline"></div>

      ${uiState.confirmReset ? `
        <div class="card-soft" style="border-color:var(--danger);">
          <p class="small-note" style="margin-bottom:10px;font-weight:700;">${esc(t('resetConfirm', lang))}</p>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-secondary btn-sm" data-cancel-reset="1">${esc(t('cancel', lang))}</button>
            <button type="button" class="btn btn-danger btn-sm" data-confirm-reset="1">${esc(t('confirmReset', lang))}</button>
          </div>
        </div>
      ` : `
        <button type="button" class="btn btn-danger btn-sm" data-ask-reset="1">${esc(t('resetProgress', lang))}</button>
      `}
    </div>

    <!-- Honest Numbers & Sources -->
    <div class="card">
      <p class="eyebrow">${esc(t('secSources', lang))}</p>
      ${sources.map((p) => `<p class="small-note" style="margin-bottom:10px;">${esc(p)}</p>`).join('')}
      <p class="small-note" style="margin-top:8px;"><strong>${esc(t('teacherNote', lang))}</strong></p>
    </div>
  `;
}
