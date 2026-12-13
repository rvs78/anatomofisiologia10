// Motors d'exercici. Cada motor: mount(area, item, env) → { check() → { ok, note? }, reveal(), auto? }.
// env = { rnd, nese, submit() }. El controlador (phase.js) gestiona intents, punts, pistes i retroacció.
// Tot es pot fer amb ratolí, dit (toc-toc o arrossegar) i teclat.
import { L, LANG, tx } from './i18n.js';
import { $, $$, esc, ic, shuffle, norm, lev, toast } from './ui.js';
import * as fx from './fx.js';

const parseTile = s => { const [text, k] = s.split(':'); return { text, k: k || 'x' }; };
/** Uneix peces amb la vocal d'unió: «nefr/o» + «patia» → nefropatia; «olig/o» + «úria» → oligúria. */
export function joinParts(texts) {
  return texts.map((p, i) => {
    if (!p.endsWith('/o')) return p;
    const next = texts[i + 1], stem = p.slice(0, -2);
    if (!next) return stem + 'o';
    return /^[aeiouàèéíòóúïü]/i.test(next) ? stem : stem + 'o';
  }).join('');
}
export const tilesOf = item => (LANG === 'es' && item.partsEs ? item.partsEs : item.parts).map(parseTile);

/* ------------------------------------------------------------------ test (una resposta) */
function mcq(area, item, env) {
  const all = item.opts.map((o, i) => ({ i, text: tx(o) }));
  let opts = shuffle(all, env.rnd);
  if (env.nese && opts.length > 3) { const drop = opts.find(o => o.i !== 0); opts = opts.filter(o => o !== drop); }
  area.innerHTML = `<div class="opts" role="group" aria-label="${L('Opcions', 'Opciones')}">${opts.map((o, k) =>
    `<button class="opt" data-i="${o.i}"><span class="key">${'ABCD'[k]}</span><span>${esc(o.text)}</span></button>`).join('')}</div>`;
  let sel = null;
  $$('.opt', area).forEach(b => b.onclick = () => { if (b.disabled) return; sel = +b.dataset.i; $$('.opt', area).forEach(x => x.classList.toggle('sel', x === b)); env.submit(); });
  return {
    auto: true,
    check() {
      const ok = sel === 0, b = $(`.opt[data-i="${sel}"]`, area);
      if (ok) b.classList.add('good'); else { b.classList.add('bad'); b.disabled = true; b.setAttribute('aria-disabled', 'true'); }
      return { ok };
    },
    reveal() { $(`.opt[data-i="0"]`, area).classList.add('good', 'sol'); $$('.opt', area).forEach(b => b.disabled = true); },
    lock() { $$('.opt', area).forEach(b => b.disabled = true); },
  };
}

/* ------------------------------------------------------------------ vertader o fals */
function tf(area, item) {
  area.innerHTML = `<div class="tfrows">${item.rows.map(([s], i) => `<div class="tfrow" data-r="${i}"><p>${esc(tx(s))}</p>
    <div class="tfbtns" role="radiogroup" aria-label="${L('Vertader o fals', 'Verdadero o falso')}">
      <button class="tfb" data-v="1" role="radio" aria-checked="false">${L('Vertader', 'Verdadero')}</button><button class="tfb" data-v="0" role="radio" aria-checked="false">${L('Fals', 'Falso')}</button></div></div>`).join('')}</div>`;
  const ans = {};
  $$('.tfrow', area).forEach(row => $$('.tfb', row).forEach(b => b.onclick = () => {
    if (row.classList.contains('locked')) return;
    ans[row.dataset.r] = b.dataset.v === '1'; row.classList.remove('bad');
    $$('.tfb', row).forEach(x => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); });
  }));
  return {
    check() {
      if (Object.keys(ans).length < item.rows.length) return { incomplete: L('Respon totes les afirmacions.', 'Responde todas las afirmaciones.') };
      let ok = true;
      item.rows.forEach(([, v], i) => { const row = $(`.tfrow[data-r="${i}"]`, area), good = ans[i] === v; row.classList.toggle('bad', !good); row.classList.toggle('good', good); if (good) row.classList.add('locked'); else { ok = false; delete ans[i]; $$('.tfb', row).forEach(x => { x.classList.remove('on'); x.setAttribute('aria-checked', 'false'); }); } });
      return { ok };
    },
    reveal() { item.rows.forEach(([, v], i) => { const row = $(`.tfrow[data-r="${i}"]`, area); row.classList.add('locked', 'sol'); $$('.tfb', row).forEach(x => x.classList.toggle('on', (x.dataset.v === '1') === v)); }); },
    lock() { $$('.tfrow', area).forEach(r => r.classList.add('locked')); },
  };
}

/* ------------------------------------------------------------------ relacionar (toc a l'esquerra, toc a la dreta) */
function match(area, item, env) {
  const right = shuffle(item.pairs.map((p, i) => ({ i, text: tx(p[1]) })), env.rnd);
  area.innerHTML = `<p class="howto">${ic('hand')} ${L('Toca una peça de l’esquerra i després el seu significat.', 'Toca una pieza de la izquierda y después su significado.')}</p>
  <div class="match"><div class="mcol">${item.pairs.map((p, i) => `<button class="mitem left" data-l="${i}"><b class="pz k-${env.kind}">${esc(tx(p[0]))}</b><i class="badge"></i></button>`).join('')}</div>
  <div class="mcol">${right.map(r => `<button class="mitem right" data-r="${r.i}"><span>${esc(r.text)}</span><i class="badge"></i></button>`).join('')}</div></div>`;
  const pair = {}; let act = null;
  const paint = () => {
    $$('.mitem', area).forEach(b => { b.querySelector('.badge').textContent = ''; b.classList.remove('paired'); });
    Object.entries(pair).forEach(([l, r], n) => {
      const bl = $(`[data-l="${l}"]`, area), br = $(`[data-r="${r}"]`, area);
      [bl, br].forEach(b => { b.classList.add('paired'); b.querySelector('.badge').textContent = n + 1; b.style.setProperty('--pc', `var(--pair${n % 5})`); });
    });
    $$('.left', area).forEach(b => b.classList.toggle('act', b.dataset.l === act));
  };
  $$('.left', area).forEach(b => b.onclick = () => { if (b.classList.contains('locked')) return; act = act === b.dataset.l ? null : b.dataset.l; paint(); });
  $$('.right', area).forEach(b => b.onclick = () => {
    if (b.classList.contains('locked')) return;
    if (act == null) { toast(L('Primer toca una peça de l’esquerra.', 'Primero toca una pieza de la izquierda.'), 'info', 1800); return; }
    for (const k of Object.keys(pair)) if (pair[k] === b.dataset.r) delete pair[k];
    pair[act] = b.dataset.r; act = null; fx.sound.play('open'); paint();
  });
  return {
    check() {
      if (Object.keys(pair).length < item.pairs.length) return { incomplete: L('Relaciona totes les peces.', 'Relaciona todas las piezas.') };
      let ok = true;
      for (const [l, r] of Object.entries(pair)) {
        const good = l === r, bl = $(`[data-l="${l}"]`, area), br = $(`[data-r="${r}"]`, area);
        bl.classList.toggle('bad', !good); br.classList.toggle('bad', !good);
        if (good) { bl.classList.add('locked', 'good'); br.classList.add('locked', 'good'); } else { ok = false; delete pair[l]; }
      }
      paint(); return { ok };
    },
    reveal() { item.pairs.forEach((_, i) => { pair[i] = String(i); }); paint(); $$('.mitem', area).forEach(b => b.classList.add('locked', 'sol')); },
    lock() { $$('.mitem', area).forEach(b => b.classList.add('locked')); },
  };
}

/* ------------------------------------------------------------------ classificar (toc-toc, arrossegar o teclat) */
function bins(area, item, env) {
  const chips = shuffle(item.chips.map(([c, b], i) => ({ i, b, text: tx(c) })), env.rnd);
  area.innerHTML = `<p class="howto">${ic('hand')} ${L('Toca una peça i després la columna (o arrossega-la).', 'Toca una pieza y después la columna (o arrástrala).')}</p>
  <div class="tray" aria-label="${L('Peces per classificar', 'Piezas para clasificar')}">${chips.map(c => `<button class="chip" data-c="${c.i}"><span class="pz k-${env.kind}">${esc(c.text)}</span></button>`).join('')}</div>
  <div class="bins" style="--n:${item.bins.length}">${item.bins.map((b, i) => `<div class="bin" data-b="${i}" tabindex="0" role="button" aria-label="${esc(tx(b))}"><h4>${esc(tx(b))}</h4><div class="binbody"></div></div>`).join('')}</div>`;
  const where = {}; let sel = null;
  const tray = $('.tray', area);
  const put = (chip, bin) => {
    if (chip.classList.contains('locked')) return;
    if (bin) { $('.binbody', bin).append(chip); where[chip.dataset.c] = +bin.dataset.b; chip.classList.add('placed'); fx.stick(chip); fx.sound.play('open'); }
    else { tray.append(chip); delete where[chip.dataset.c]; chip.classList.remove('placed'); }
    chip.classList.remove('sel', 'bad'); sel = null; area.classList.remove('placing');
  };
  area.addEventListener('click', e => {
    if (drag?.moved) return;
    const chip = e.target.closest('.chip'), bin = e.target.closest('.bin');
    if (chip && sel && chip !== sel && chip.closest('.bin')) { put(sel, chip.closest('.bin')); return; } // tocar la columna sobre una peça ja posada
    if (chip && !chip.classList.contains('locked')) {
      if (chip.classList.contains('placed') && !sel) { put(chip, null); return; }
      sel = sel === chip ? null : chip; $$('.chip', area).forEach(c => c.classList.toggle('sel', c === sel)); area.classList.toggle('placing', !!sel); return;
    }
    if (bin && sel) put(sel, bin);
  });
  area.addEventListener('keydown', e => { if ((e.key === 'Enter' || e.key === ' ') && e.target.classList.contains('bin') && sel) { e.preventDefault(); put(sel, e.target); } });
  // arrossegar amb el punter
  let drag = null;
  area.addEventListener('pointerdown', e => { const chip = e.target.closest('.chip'); if (!chip || chip.classList.contains('locked') || e.button > 0) return; drag = { chip, x: e.clientX, y: e.clientY, moved: false }; });
  window.addEventListener('pointermove', e => {
    if (!drag) return;
    if (!drag.moved && Math.hypot(e.clientX - drag.x, e.clientY - drag.y) < 8) return;
    if (!drag.moved) { drag.moved = true; drag.g = drag.chip.cloneNode(true); drag.g.classList.add('dragghost'); document.body.append(drag.g); drag.chip.classList.add('lifting'); }
    drag.g.style.transform = `translate(${e.clientX - 30}px, ${e.clientY - 20}px)`;
    $$('.bin', area).forEach(b => b.classList.remove('hover')); document.elementFromPoint(e.clientX, e.clientY)?.closest('.bin')?.classList.add('hover');
  });
  window.addEventListener('pointerup', e => {
    if (!drag) return; const d = drag;
    if (d.moved) { d.g.remove(); d.chip.classList.remove('lifting'); $$('.bin', area).forEach(b => b.classList.remove('hover')); const bin = document.elementFromPoint(e.clientX, e.clientY)?.closest('.bin'); if (bin && area.contains(bin)) put(d.chip, bin); }
    setTimeout(() => { drag = null; }, 0);
  });
  return {
    check() {
      if (Object.keys(where).length < chips.length) return { incomplete: L('Classifica totes les peces.', 'Clasifica todas las piezas.') };
      let ok = true;
      chips.forEach(c => { const el = $(`.chip[data-c="${c.i}"]`, area), good = where[c.i] === c.b; el.classList.toggle('bad', !good); if (good) el.classList.add('locked', 'good'); else ok = false; });
      if (!ok) setTimeout(() => $$('.chip.bad', area).forEach(c => put(c, null)), 900);
      return { ok };
    },
    reveal() { chips.forEach(c => { const el = $(`.chip[data-c="${c.i}"]`, area); $('.binbody', $(`.bin[data-b="${c.b}"]`, area)).append(el); el.classList.remove('bad'); el.classList.add('locked', 'sol', 'placed'); }); },
    lock() { $$('.chip', area).forEach(c => c.classList.add('locked')); },
  };
}

/* ------------------------------------------------------------------ construir amb peces */
function build(area, item, env) {
  const target = tilesOf(item), extra = (tx(item.extra) || []).map(parseTile);
  const all = shuffle([...target.map((t, i) => ({ ...t, id: `t${i}` })), ...extra.map((t, i) => ({ ...t, id: `x${i}` }))], env.rnd);
  area.innerHTML = `<p class="howto">${ic('hand')} ${L('Toca les peces en ordre per muntar la paraula. Toca una peça muntada per treure-la.', 'Toca las piezas en orden para montar la palabra. Toca una pieza montada para quitarla.')}</p>
  <div class="slot" aria-live="polite"><span class="slotph">${L('La paraula apareixerà aquí', 'La palabra aparecerá aquí')}</span></div>
  <div class="preview" aria-hidden="true"></div>
  <div class="tiles">${all.map(t => `<button class="tile k-${t.k}" data-id="${t.id}">${esc(t.text)}</button>`).join('')}</div>`;
  const seq = [], slot = $('.slot', area), prev = $('.preview', area);
  const paint = () => {
    slot.innerHTML = seq.length ? seq.map(id => { const t = all.find(x => x.id === id); return `<button class="tile k-${t.k} in" data-in="${id}">${esc(t.text)}</button>`; }).join('<span class="plus">+</span>')
      : `<span class="slotph">${L('La paraula apareixerà aquí', 'La palabra aparecerá aquí')}</span>`;
    prev.textContent = seq.length ? joinParts(seq.map(id => all.find(x => x.id === id).text)) : '';
    $$('.tiles .tile', area).forEach(b => b.classList.toggle('used', seq.includes(b.dataset.id)));
    $$('[data-in]', slot).forEach(b => b.onclick = () => { if (area.classList.contains('locked')) return; seq.splice(seq.indexOf(b.dataset.in), 1); paint(); });
  };
  $$('.tiles .tile', area).forEach(b => b.onclick = () => { if (area.classList.contains('locked') || seq.includes(b.dataset.id)) return; seq.push(b.dataset.id); fx.sound.play('open'); paint(); });
  return {
    check() {
      if (seq.length < 2) return { incomplete: L('Munta la paraula amb les peces.', 'Monta la palabra con las piezas.') };
      const ok = seq.length === target.length && seq.every((id, i) => id === `t${i}`);
      slot.classList.toggle('bad', !ok); slot.classList.toggle('good', ok);
      if (ok) prev.textContent = tx(item.word); else setTimeout(() => { seq.length = 0; slot.classList.remove('bad'); paint(); }, 900);
      return { ok };
    },
    reveal() { seq.length = 0; target.forEach((_, i) => seq.push(`t${i}`)); paint(); prev.textContent = tx(item.word); slot.classList.add('sol'); area.classList.add('locked'); },
    lock() { area.classList.add('locked'); },
  };
}

/* ------------------------------------------------------------------ escriure el terme */
function type(area, item, env) {
  area.innerHTML = `<label class="typefield"><span>${L('Escriu el terme', 'Escribe el término')}</span>
    <input type="text" autocomplete="off" autocapitalize="off" spellcheck="false" lang="${LANG}" placeholder="${L('p. ex. hepatitis', 'p. ej. hepatitis')}"></label>
    <p class="small muted">${L('Els accents no compten, però escriu-los si els saps.', 'Los acentos no cuentan, pero escríbelos si los sabes.')}</p>`;
  const inp = $('input', area);
  inp.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); env.submit(); } });
  const accept = tx(item.accept) || [];
  return {
    check() {
      const v = norm(inp.value);
      if (!v) return { incomplete: L('Escriu una resposta.', 'Escribe una respuesta.') };
      const exact = accept.some(a => norm(a) === v);
      const close = !exact && accept.some(a => norm(a).length >= 7 && lev(norm(a), v) <= 1);
      const ok = exact || close;
      inp.classList.toggle('bad', !ok); inp.classList.toggle('good', ok);
      if (!ok) { inp.select(); }
      return { ok, ans: inp.value.trim(), note: close ? L(`Gairebé perfecte: s'escriu «${accept[0]}».`, `Casi perfecto: se escribe «${accept[0]}».`) : null };
    },
    reveal() { inp.value = accept[0]; inp.classList.add('sol'); inp.readOnly = true; },
    lock() { inp.readOnly = true; },
  };
}

export const ENGINES = { mcq, tf, match, bins, build, type };
export const NEEDS_CHECK = { mcq: false, tf: true, match: true, bins: true, build: true, type: true };
