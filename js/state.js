// Estat de l'alumne (localStorage, una clau per correu) i fitxer de partida per canviar de dispositiu.
import { hashStr } from './ui.js';

const ROOT = 'desxifra-v1';
let S = null;

const blank = (email, name) => ({
  v: 1, email, name, created: Date.now(), savedAt: null,
  view: { screen: 'home' },
  basics: { done: false, t0: null, t1: null },
  phases: {},   // id → { step: 'fitxa'|'truc'|'ex'|'done', i, items: { id: { score, tries, hints, ok, ans } }, flipped: [], t0, t1, done }
  consult: { i: 0, cases: {}, t0: null, t1: null, done: false }, // cases: id → { step, tries, hints, answers: [], ok, gaveUp, med, medTries, t0, t1, done }
  log: [],      // { ph, id, k: 'K'|'A', r: 'hit'|'miss'|'hint', t, free? }
  game: { points: 0, streak: 0, best: 0 },
  snap: null, seen: {},
});

const key = email => `${ROOT}:${email}`;
export function load(email) { try { const raw = localStorage.getItem(key(email)); return raw ? JSON.parse(raw) : null; } catch { return null; } }
export function lastUser() { try { return localStorage.getItem(`${ROOT}:last`); } catch { return null; } }
export function start(email, name) {
  S = load(email) || blank(email, name);
  if (name) S.name = name;
  try { localStorage.setItem(`${ROOT}:last`, email); } catch { /* */ }
  save(); return S;
}
export const get = () => S;
export function save() { if (!S) return false; S.savedAt = Date.now(); try { localStorage.setItem(key(S.email), JSON.stringify(S)); return true; } catch { return false; } }
export const stored = () => { try { return !!(S && localStorage.getItem(key(S.email))); } catch { return false; } };
export function logout() { try { localStorage.removeItem(`${ROOT}:last`); } catch { /* */ } S = null; }

export function phase(id) { return (S.phases[id] ||= { step: 'fitxa', i: 0, items: {}, flipped: [], t0: null, t1: null, done: false }); }
export function caseState(id) { return (S.consult.cases[id] ||= { step: 'arrive', tries: 0, hints: 0, answers: [], ok: false, gaveUp: false, med: null, medTries: 0, t0: Date.now(), t1: null, done: false }); }

/* ---------------------------------------------------------------- punts (motivació) */
export function addPoints(n) { S.game.points = Math.max(0, S.game.points + n); }
/** Registra un esdeveniment: r = 'hit' | 'miss' | 'hint'. first = encert a la primera (ratxa). Retorna el bonus de ratxa. */
export function record(meta, r, { first = false, pts = null, free = false } = {}) {
  S.log.push({ ...meta, r, t: Date.now(), ...(free ? { free: 1 } : {}) });
  let bonus = 0;
  if (r === 'hit') {
    addPoints(pts ?? (first ? 10 : 5));
    if (first) { S.game.streak++; S.game.best = Math.max(S.game.best, S.game.streak); if (S.game.streak % 3 === 0) { bonus = 15; addPoints(15); } }
  } else if (r === 'miss') { addPoints(-3); S.game.streak = 0; }
  else if (r === 'hint' && !free) addPoints(-5);
  save();
  try { window.dispatchEvent(new Event('desxifra:score')); } catch { /* */ }
  return bonus;
}
/** En començar un ítem: si ja s'havia començat (recàrrega a mig ítem) es treuen les seves entrades i es tornen els punts. */
export function beginItem(k) {
  if (S.snap?.k === k) { S.game = { ...S.snap.game }; S.log = S.log.filter(e => `${e.ph}:${e.id}` !== k); }
  else S.snap = { k, game: { ...S.game } };
  save();
}

/* ---------------------------------------------------------------- partida en fitxer */
const FILE_APP = 'desxifra-partida';
const sign = json => hashStr(`DX·${json}·FAR1L·RA3`).toString(36);
export function exportFile() {
  if (!S) return null; save();
  const json = JSON.stringify(S);
  return { app: FILE_APP, v: 1, exported: Date.now(), email: S.email, sig: sign(json), state: json };
}
export function readFile(obj, { force = false } = {}) {
  if (!obj || obj.app !== FILE_APP || typeof obj.state !== 'string') return { ok: false, why: 'format' };
  if (sign(obj.state) !== obj.sig) return { ok: false, why: 'sig' };
  let st; try { st = JSON.parse(obj.state); } catch { return { ok: false, why: 'format' }; }
  if (st?.v !== 1 || !st.email || !Array.isArray(st.log) || !st.phases || !st.game) return { ok: false, why: 'format' };
  const local = load(st.email);
  if (!force && local && (local.savedAt || 0) > (st.savedAt || 0)) return { ok: false, why: 'newer', email: st.email };
  try { localStorage.setItem(key(st.email), obj.state); localStorage.setItem(`${ROOT}:last`, st.email); } catch { return { ok: false, why: 'storage' }; }
  return { ok: true, email: st.email, name: st.name };
}
export function summary(email) {
  const s = load(email); if (!s) return null;
  const ph = Object.values(s.phases || {}).filter(p => p.done).length, cs = Object.values(s.consult?.cases || {}).filter(c => c.done).length;
  return { name: s.name, points: s.game?.points || 0, phases: ph, cases: cs, basics: !!s.basics?.done, savedAt: s.savedAt || s.created };
}
