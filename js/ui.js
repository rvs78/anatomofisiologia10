// Utilitats de DOM, icones, termes disseccionats, finestres modals i avisos.
import { L, LANG, tx } from './i18n.js';

export const $ = (s, r = document) => r.querySelector(s);
export const $$ = (s, r = document) => [...r.querySelectorAll(s)];
export const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
export const ic = (name, cls = '') => `<svg class="ic ${cls}" aria-hidden="true"><use href="#i-${name}"/></svg>`;
export const pct = v => v == null ? '—' : `${Math.round(v * 100)} %`;
export const fmt1 = n => n == null ? '—' : n.toFixed(1).replace('.', ',');
export const wait = ms => new Promise(r => setTimeout(r, ms));

/** Terme disseccionat (element signatura): peces pintades segons el tipus. w = W(...) de data/content.js. */
export function dissect(w, { size = '', split = true, cls = '' } = {}) {
  const segs = w?.[LANG] || w?.ca || [];
  const name = { p: L('prefix', 'prefijo'), r: L('arrel', 'raíz'), s: L('sufix', 'sufijo'), l: L("vocal d'unió", 'vocal de unión'), x: '' };
  return `<span class="dx ${split ? 'split' : ''} ${size} ${cls}" aria-label="${esc(segs.map(s => s[0]).join(''))}">${segs.map(([s, k], i) =>
    `<span class="pc k-${k}" style="--i:${i}" title="${esc(name[k] || '')}">${esc(s)}</span>`).join('')}</span>`;
}
export const word = w => (w?.[LANG] || w?.ca || []).map(s => s[0]).join('');
/** Peça solta («hepat/o», «-itis», «taqui-») amb el color del tipus. */
export const piece = (text, k) => `<span class="pz k-${k}">${esc(text)}</span>`;

export function toast(html, tone = 'info', ms = 2800) {
  let box = $('#toasts');
  if (!box) { box = document.createElement('div'); box.id = 'toasts'; box.setAttribute('aria-live', 'polite'); document.body.append(box); }
  while (box.children.length >= 2) box.firstElementChild.remove();
  const el = document.createElement('div'); el.className = `toast ${tone}`; el.innerHTML = html; box.append(el);
  setTimeout(() => { el.classList.add('out'); setTimeout(() => el.remove(), 400); }, ms);
}

/** Finestra modal. Retorna { el, close }. */
export function modal(html, { cls = '', onClose, label = '' } = {}) {
  const prev = document.activeElement;
  const wrap = document.createElement('div');
  wrap.className = 'modalwrap';
  wrap.innerHTML = `<div class="modal ${cls}" role="dialog" aria-modal="true" aria-label="${esc(label)}" tabindex="-1">
    <button class="iconbtn close" data-close aria-label="${L('Tanca', 'Cerrar')}">${ic('x')}</button>${html}</div>`;
  document.body.append(wrap);
  const el = $('.modal', wrap);
  const close = () => { wrap.remove(); document.removeEventListener('keydown', onKey); prev?.focus?.(); onClose?.(); };
  const onKey = e => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  wrap.addEventListener('click', e => { if (e.target === wrap || e.target.closest('[data-close]')) close(); });
  requestAnimationFrame(() => (el.querySelector('[autofocus]') || el).focus());
  return { el, close };
}

/** Generador pseudoaleatori amb llavor (mateix ordre en recarregar). */
export function hashStr(s) { let h = 2166136261; for (const c of String(s)) { h ^= c.charCodeAt(0); h = Math.imul(h, 16777619); } return h >>> 0; }
export function seeded(seed) { let a = seed >>> 0 || 1; return () => { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function shuffle(arr, rnd = Math.random) { const a = [...arr]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

/** Normalitza per comparar respostes escrites: minúscules, sense accents, sense punt volat ni guions. */
export const norm = s => String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[·•]/g, '').replace(/[-‐]/g, ' ').replace(/\s+/g, ' ').trim();
export function lev(a, b) {
  const m = a.length, n = b.length, d = Array.from({ length: m + 1 }, (_, i) => [i, ...Array(n).fill(0)]);
  for (let j = 1; j <= n; j++) d[0][j] = j;
  for (let i = 1; i <= m; i++) for (let j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
  return d[m][n];
}
export { tx };
