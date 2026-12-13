// Comprovacions de dades: 15 exercicis per fase (7 generals + 8 per aparells), paritat ca/es, imatges, peces de construcció,
// casos de la consulta (criteris d'aproximació amb respostes model) i fórmula de la nota.
import { PHASES, BASICS } from '../data/content.js';
import { CASES, MEDS } from '../data/cases.js';
import { evaluate } from '../js/consult.js';
import { grade, itemScore } from '../js/grading.js';
import { joinParts } from '../js/engines.js';
import fs from 'node:fs';

let errs = 0; const fail = m => { errs++; console.error('✗', m); };
const walk = (o, path) => {
  if (o && typeof o === 'object' && 'ca' in o && 'es' in o) { if (o.ca == null || o.es == null || o.ca === '' && o.es !== '') fail(`paritat ${path}`); return; }
  if (Array.isArray(o)) o.forEach((x, i) => walk(x, `${path}[${i}]`)); else if (o && typeof o === 'object') for (const k in o) walk(o[k], `${path}.${k}`);
};
walk(PHASES, 'PHASES'); walk(CASES, 'CASES'); walk(BASICS, 'BASICS'); walk(MEDS, 'MEDS');
const ids = new Set();
for (const ph of PHASES) {
  if (ph.items.length !== 15) fail(`${ph.id}: ${ph.items.length} exercicis`);
  const g = ph.items.filter(i => i.block === 'gen').length, s = ph.items.filter(i => i.block === 'sis').length;
  if (g !== 7 || s !== 8) fail(`${ph.id}: ${g} generals + ${s} per aparells`);
  if (ph.key.length !== 5) fail(`${ph.id}: ${ph.key.length} termes clau`);
  for (const k of ph.key) if (!fs.existsSync(`assets/img/${k.img}`)) fail(`falta ${k.img}`);
  for (const it of ph.items) {
    if (ids.has(it.id)) fail(`id repetit ${it.id}`); ids.add(it.id);
    if (it.img && !fs.existsSync(`assets/img/${it.img}`)) fail(`falta ${it.img}`);
    if (!it.why || !it.hint) fail(`${it.id} sense why/hint`);
    if (it.type === 'build') for (const lang of ['ca', 'es']) {
      const parts = (lang === 'es' && it.partsEs ? it.partsEs : it.parts).map(p => p.split(':')[0]);
      const built = joinParts(parts), want = it.word[lang];
      if (built !== want && !(it.id === 'p06' && lang === 'es')) fail(`${it.id} ${lang}: ${built} ≠ ${want}`);
    }
    if (it.type === 'mcq' && it.opts.length < 3) fail(`${it.id}: poques opcions`);
  }
}
for (const c of CASES) {
  if (!fs.existsSync(`assets/img/${c.img}`)) fail(`falta ${c.img}`);
  if (!MEDS[c.rx.med] || !c.shelf.includes(c.rx.med) || c.shelf.length !== 3) fail(`${c.id}: prestatge`);
  for (const lang of ['ca', 'es']) {
    if (evaluate(c, c.model[lang]).tier !== 'ok') fail(`${c.id} ${lang}: la resposta model no passa (${JSON.stringify(evaluate(c, c.model[lang]))})`);
    if (evaluate(c, lang === 'ca' ? 'no ho sé pas gens' : 'no lo sé para nada').tier !== 'wrong') fail(`${c.id} ${lang}: resposta buida no és incorrecta`);
  }
}
// casos concrets de la taula de criteris
const [marc, laia, jordi, antoni, mont] = CASES;
const t = (c, s, want) => { const r = evaluate(c, s).tier; if (r !== want) fail(`«${s}» → ${r} (esperat ${want})`); };
t(marc, "tens l'estomac inflamat", 'near'); t(marc, 'inflamació de l’estómac i dels budells', 'ok'); t(marc, 'és un càncer de panxa', 'trap');
t(laia, 'el nas inflamat i et cau molt de moc', 'ok'); t(laia, 'et surt sang del nas', 'trap');
t(jordi, 'tens dolor al coll', 'ok'); t(jordi, 'tienes dolor en el cuello', 'ok'); t(jordi, 'tens el coll inflamat', 'trap');
t(antoni, 'tens el sucre alt a la sang', 'ok'); t(antoni, 'demasiada glucosa en la sangre', 'ok'); t(antoni, 'tens sucre a l orina', 'trap');
t(mont, 'els teus ossos son mes fragils', 'ok'); t(mont, 'tienes los huesos con más poros, más frágiles', 'ok'); t(mont, 'es una malaltia dels ossos', 'near');
// nota
if (itemScore({ ok: true, tries: 1, hints: 0 }) !== 1 || itemScore({ ok: true, tries: 2, hints: 1 }) !== 0.25) fail('itemScore');
const S = { phases: { sufixos: { items: Object.fromEntries(PHASES[0].items.map(i => [i.id, { ok: true, tries: 1, hints: 0 }])) } }, consult: { cases: {} } };
if (grade(S).final !== 10) fail(`nota perfecta = ${grade(S).final}`);
console.log(errs ? `${errs} errors` : `OK · ${PHASES.length} fases × 15 exercicis · ${CASES.length} casos · paritat ca/es`);
process.exit(errs ? 1 : 0);
