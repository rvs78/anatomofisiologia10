// Càlcul de puntuacions, nota, rúbrica i estadístiques (funcions pures, provades a tests/check.mjs).
import { PHASES } from '../data/content.js';
import { CASES } from '../data/cases.js';

export const WEIGHTS = { K: 0.7, A: 0.3 };
export const LEVELS = [
  { id: 'AE', min: 0.9, color: '#138a4a', ca: 'Assoliment excel·lent', es: 'Logro excelente' },
  { id: 'AN', min: 0.75, color: '#1f6fae', ca: 'Assoliment notable', es: 'Logro notable' },
  { id: 'AS', min: 0.5, color: '#a86b00', ca: 'Assoliment satisfactori', es: 'Logro satisfactorio' },
  { id: 'NA', min: 0, color: '#b42318', ca: 'No assolit', es: 'No logrado' },
];
export const levelFor = acc => acc == null ? null : LEVELS.find(l => acc >= l.min);
const mean = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : null;

/** Puntuació d'un ítem (0–1): 1 a la primera, 0,5 a la segona, 0 si no; cada pista −0,25 (en mode NESE no resta). */
export function itemScore(r) {
  if (!r) return null;
  const base = r.ok ? (r.tries <= 1 ? 1 : 0.5) : 0;
  return Math.max(0, base - 0.25 * (r.freeHints ? 0 : r.hints || 0));
}
/** Explicació al pacient (0–1): 1 si l'entén a la primera; −0,25 per intent fallit i per ajuda; 0 si es mostra la resposta model. */
export function explainScore(c) {
  if (!c || !c.ok) return c?.gaveUp ? 0 : null;
  const wrong = Math.max(0, (c.tries || 1) - 1);
  return Math.max(0.25, 1 - 0.25 * wrong - 0.25 * (c.freeHints ? 0 : c.hints || 0));
}
/** Lectura de la recepta (0–1): capsa correcta a la primera 1, a la segona 0,5, si no 0. */
export const medScore = c => c?.med == null ? null : c.med === 'ok' ? (c.medTries <= 1 ? 1 : 0.5) : 0;

export function phaseStats(S, ph) {
  const st = S.phases?.[ph.id], recs = ph.items.map(it => ({ it, r: st?.items?.[it.id] })).filter(x => x.r);
  const sc = recs.map(x => itemScore(x.r));
  const first = recs.filter(x => x.r.ok && x.r.tries <= 1).length, second = recs.filter(x => x.r.ok && x.r.tries > 1).length;
  const failed = recs.filter(x => !x.r.ok).length, hints = recs.reduce((n, x) => n + (x.r.hints || 0), 0);
  const errors = recs.reduce((n, x) => n + Math.max(0, (x.r.tries || 0) - (x.r.ok ? 1 : 0)), 0);
  const block = b => mean(recs.filter(x => x.it.block === b).map(x => itemScore(x.r)));
  return { done: recs.length, total: ph.items.length, acc: mean(sc), first, second, failed, hints, errors, gen: block('gen'), sis: block('sis'),
    time: st?.t0 ? (st.t1 || Date.now()) - st.t0 : 0, missed: recs.filter(x => itemScore(x.r) < 1).map(x => x.it) };
}
export function systemStats(S) {
  const out = {};
  for (const ph of PHASES) for (const it of ph.items) {
    const r = S.phases?.[ph.id]?.items?.[it.id]; if (!r || it.block !== 'sis') continue;
    (out[it.sys] ||= []).push(itemScore(r));
  }
  return Object.fromEntries(Object.entries(out).map(([k, v]) => [k, mean(v)]));
}
export function consultStats(S) {
  const rows = CASES.map(c => ({ c, s: S.consult?.cases?.[c.id] })).filter(x => x.s);
  const ex = rows.map(x => explainScore(x.s)).filter(v => v != null), md = rows.map(x => medScore(x.s)).filter(v => v != null);
  return { rows, explain: mean(ex), med: mean(md), done: rows.filter(x => x.s.done).length, total: CASES.length,
    acc: ex.length ? (md.length ? 0.75 * mean(ex) + 0.25 * mean(md) : mean(ex)) : null };
}
export function grade(S) {
  const scores = [];
  for (const ph of PHASES) for (const it of ph.items) { const r = S.phases?.[ph.id]?.items?.[it.id]; if (r) scores.push(itemScore(r)); }
  const K = mean(scores), A = consultStats(S).acc;
  if (K == null && A == null) return { K, A, final: null };
  const v = A == null ? K : K == null ? A : WEIGHTS.K * K + WEIGHTS.A * A;
  return { K, A, final: Math.round((1 + 9 * v) * 10) / 10 };
}
export function rubric(S) {
  const [s, p, r] = PHASES.map(ph => phaseStats(S, ph).acc), cs = consultStats(S);
  return [
    { id: 'C1', ca: 'Sufixos: què li passa o què s’hi fa', es: 'Sufijos: qué le pasa o qué se le hace', acc: s },
    { id: 'C2', ca: 'Prefixos: quant, com o si falta', es: 'Prefijos: cuánto, cómo o si falta', acc: p },
    { id: 'C3', ca: 'Arrels: on (òrgans i estructures)', es: 'Raíces: dónde (órganos y estructuras)', acc: r },
    { id: 'C4', ca: 'Explicar el terme al pacient amb paraules planeres', es: 'Explicar el término al paciente con palabras sencillas', acc: cs.explain },
    { id: 'C5', ca: 'Lectura de la recepta i dispensació', es: 'Lectura de la receta y dispensación', acc: cs.med },
  ].map(c => ({ ...c, level: levelFor(c.acc) }));
}
export function qualif(n, L) {
  if (n == null) return '—';
  return n >= 9 ? L('Excel·lent', 'Sobresaliente') : n >= 7 ? L('Notable') : n >= 6 ? L('Bé', 'Bien') : n >= 5 ? L('Suficient', 'Suficiente') : L('Insuficient', 'Insuficiente');
}
export function formatTime(ms) { const m = Math.round(ms / 60000); return m < 60 ? `${m} min` : `${Math.floor(m / 60)} h ${m % 60} min`; }
export const stars = acc => acc == null ? 0 : acc >= 0.9 ? 3 : acc >= 0.75 ? 2 : acc >= 0.5 ? 1 : 0;
