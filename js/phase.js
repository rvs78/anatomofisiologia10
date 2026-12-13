// Parada 0 (fonaments) i fases 1–3: fitxa → truc → 15 exercicis → resum.
import { L, LANG, tx } from './i18n.js';
import * as St from './state.js';
import * as fx from './fx.js';
import * as A11y from './a11y.js';
import { $, $$, esc, ic, dissect, word, piece, toast, seeded, hashStr, pct } from './ui.js';
import { BASICS, PHASES, SYSTEMS, KINDS } from '../data/content.js';
import { ENGINES, NEEDS_CHECK } from './engines.js';
import { phaseStats, stars, formatTime, itemScore } from './grading.js';

const kindName = k => tx(KINDS[k]);
const starRow = n => `<span class="stars" aria-label="${n} ${L('estrelles de 3', 'estrellas de 3')}">${[0, 1, 2].map(i => `<i class="${i < n ? 'on' : ''}">${ic('star')}</i>`).join('')}</span>`;

/* ================================================================== FONAMENTS */
export function basics(app, api) {
  const S = api.S; S.basics.t0 ||= Date.now(); St.save();
  const d = BASICS.demo;
  app.innerHTML = `
  <section class="screen basics">
    <header class="phead" style="--pc:var(--ink)"><span class="stop">0</span><div><h1>${L('Fonaments', 'Fundamentos')}</h1><p class="lead">${esc(tx(BASICS.idea))}</p></div></header>
    <div class="demo card">
      <p class="small muted">${L('Toca la paraula per desmuntar-la.', 'Toca la palabra para desmontarla.')}</p>
      <button class="demoword" aria-expanded="false">${dissect(d.w, { size: 'xl', split: false })}</button>
      <div class="demoparts" hidden>${(d.w[LANG] || d.w.ca).map(([s, k], i) => tx(d.parts[i]) ? `<div class="dp k-${k}"><b>${esc(s)}</b><span>${esc(tx(d.parts[i]))}</span></div>` : '').join('')}
        <p class="whole">= ${esc(tx(d.whole))}</p></div>
    </div>
    <div class="three">${BASICS.pieces.map(p => `<article class="pcard k-${p.k}"><h2>${kindName(p.k)}</h2><p class="where">${esc(tx(p.where))}</p><p>${esc(tx(p.says))}</p>
      <div class="ex">${dissect(p.ex, { size: 'md' })}</div><p class="small">${esc(tx(p.mean))}</p></article>`).join('')}</div>
    <div class="two-col">
      <figure class="capsule card"><video controls preload="metadata" playsinline poster="./assets/video/fonaments-poster.jpg" src="./assets/video/fonaments-${LANG}.mp4"></video>
        <figcaption>${L('Càpsula: com es desmunta una paraula (45 s)', 'Cápsula: cómo se desmonta una palabra (45 s)')}</figcaption></figure>
      <div class="card"><h2>${L('Com es desxifra una paraula', 'Cómo se descifra una palabra')}</h2><ol class="steps5">${BASICS.steps.map(s => `<li>${esc(tx(s))}</li>`).join('')}</ol>
        <p class="note">${ic('bulb')} ${esc(tx(BASICS.note))}</p></div>
    </div>
    <div class="actions end"><button class="btn big" data-go>${ic('play')} ${L('Comença la fase 1: sufixos', 'Empieza la fase 1: sufijos')}</button></div>
  </section>`;
  const dw = $('.demoword', app), dp = $('.demoparts', app);
  dw.onclick = () => { const open = dp.hidden; dp.hidden = !open; dw.setAttribute('aria-expanded', open); $('.dx', dw).classList.toggle('split', open); if (open) fx.sound.play('open'); };
  if (A11y.calm()) $$('video', app).forEach(v => v.removeAttribute('autoplay'));
  $('[data-go]', app).onclick = () => { S.basics.done = true; S.basics.t1 ||= Date.now(); St.save(); api.go({ screen: 'phase', id: PHASES[0].id }); };
}

/* ================================================================== FASES */
export function phase(app, api, id) {
  const ph = PHASES.find(p => p.id === id), st = St.phase(id);
  st.t0 ||= Date.now(); St.save();
  const view = { fitxa, truc, ex: exercise, done: summary }[st.step] || fitxa;
  view(app, api, ph, st);
}
const phHead = (ph, sub) => `<header class="phead" style="--pc:${ph.color}"><span class="stop">${ph.n}</span><div><span class="crumbs">${L('Fase', 'Fase')} ${ph.n} ${L('de', 'de')} 3 · ${sub}</span><h1>${esc(tx(ph.title))}</h1></div></header>`;
const setStep = (api, st, step) => { st.step = step; St.save(); api.rerender(); };

/* ---------- fitxa: idea, 5 termes en targetes que es giren, taula completa */
function fitxa(app, api, ph, st) {
  api.setGloss(true);
  app.innerHTML = `
  <section class="screen fitxa" style="--pc:${ph.color}">
    ${phHead(ph, L('Fitxa', 'Ficha'))}
    <p class="lead">${esc(tx(ph.lead))}</p>
    <h2 class="sec">${L('Els 5 termes més habituals', 'Los 5 términos más habituales')}</h2>
    <p class="muted">${L('Abans de girar cada targeta, intenta recordar què vol dir la peça. Després gira-la i comprova-ho.', 'Antes de girar cada tarjeta, intenta recordar qué significa la pieza. Después gírala y compruébalo.')}</p>
    <div class="flips">${ph.key.map((k, i) => `
      <div class="flip ${st.flipped.includes(i) ? 'on' : ''}" data-k="${i}">
        <button class="face front" aria-label="${L('Gira la targeta', 'Gira la tarjeta')}: ${esc(tx(k.piece))}">
          <img src="./assets/img/${k.img}" alt="${esc(tx(k.alt))}" loading="lazy">
          <span class="pzbig k-${ph.kind}">${esc(tx(k.piece))}</span><span class="q">${ic('help')} ${L('Què vol dir?', '¿Qué significa?')}</span></button>
        <div class="face back" aria-live="polite">
          <span class="pzbig k-${ph.kind}">${esc(tx(k.piece))}</span><p class="mean">= ${esc(tx(k.mean))}</p>
          <div class="ex">${dissect(k.ex, { size: 'md' })}</div><p class="small">${esc(tx(k.exMean))}</p>
          <button class="linkbtn small unflip" data-unflip>${ic('back')} ${L('Imatge', 'Imagen')}</button></div>
      </div>`).join('')}</div>
    <details class="card fulltable"><summary>${ic('list')} ${L('Taula completa de la presentació', 'Tabla completa de la presentación')} (${L('diapositives 60–68', 'diapositivas 60–68')})</summary>
      ${ph.table.map(g => `<h3>${esc(tx(g.group))}</h3><table class="ptable"><thead><tr><th>${kindName(ph.kind)}</th><th>${L('Significat', 'Significado')}</th><th>${L('Exemple', 'Ejemplo')}</th></tr></thead>
      <tbody>${g.rows.map(([a, b, c]) => `<tr><td>${piece(tx(a), ph.kind)}</td><td>${esc(tx(b))}</td><td>${esc(tx(c))}</td></tr>`).join('')}</tbody></table>`).join('')}</details>
    <div class="actions end"><span class="muted small" data-left></span><button class="btn big" data-next>${L('Truc per memoritzar', 'Truco para memorizar')} ${ic('arrow')}</button></div>
  </section>`;
  const left = () => { const n = ph.key.length - st.flipped.length; $('[data-left]', app).textContent = n ? L(`Et falten ${n} targetes per girar.`, `Te faltan ${n} tarjetas por girar.`) : ''; };
  $$('.flip', app).forEach(f => {
    $('.front', f).onclick = () => { f.classList.add('on'); const k = +f.dataset.k; if (!st.flipped.includes(k)) { st.flipped.push(k); St.save(); fx.sound.play('open'); } left(); $('.back [data-unflip]', f).focus(); };
    $('[data-unflip]', f).onclick = () => { f.classList.remove('on'); $('.front', f).focus(); };
  });
  left();
  $('[data-next]', app).onclick = () => {
    if (st.flipped.length < ph.key.length) { toast(L('Gira les 5 targetes abans de continuar: recordar-les és el que t’ajudarà als exercicis.', 'Gira las 5 tarjetas antes de continuar: recordarlas es lo que te ayudará en los ejercicios.'), 'info', 3200); $('.flip:not(.on) .front', app)?.focus(); return; }
    setStep(api, st, 'truc');
  };
}

/* ---------- truc per memoritzar */
function truc(app, api, ph, st) {
  api.setGloss(true);
  app.innerHTML = `
  <section class="screen truc" style="--pc:${ph.color}">
    ${phHead(ph, L('Truc per memoritzar', 'Truco para memorizar'))}
    <p class="lead">${L('Associa cada peça a una imatge o una paraula que ja coneixes. Llegeix-los en veu baixa i tria el que t’agradi més.', 'Asocia cada pieza a una imagen o una palabra que ya conoces. Léelos en voz baja y elige el que más te guste.')}</p>
    <div class="tricks">${ph.tricks.map(tk => `<article class="trick"><h3>${esc(tx(tk.big))}</h3><p>${esc(tx(tk.txt))}</p></article>`).join('')}</div>
    <div class="callout">${ic('bulb')} <p>${L('Ara venen 15 exercicis: <b>7 de termes generals</b> i <b>8 per aparells i sistemes</b>. Durant els exercicis la fitxa i el glossari es tanquen: respon de memòria. Si t’encalles, la pista resta 5 punts.', 'Ahora vienen 15 ejercicios: <b>7 de términos generales</b> y <b>8 por aparatos y sistemas</b>. Durante los ejercicios la ficha y el glosario se cierran: responde de memoria. Si te atascas, la pista resta 5 puntos.')}</p></div>
    <div class="actions between"><button class="btn ghost" data-back>${ic('back')} ${L('Torna a la fitxa', 'Vuelve a la ficha')}</button><button class="btn big" data-next>${ic('play')} ${L('Comença els exercicis', 'Empieza los ejercicios')}</button></div>
  </section>`;
  $('[data-back]', app).onclick = () => setStep(api, st, 'fitxa');
  $('[data-next]', app).onclick = () => { st.i ||= 0; setStep(api, st, 'ex'); fx.sound.play('level'); };
}

/* ---------- exercicis */
function progressBar(ph, st) {
  return `<ol class="pbar" aria-label="${L('Progrés', 'Progreso')}">${ph.items.map((it, i) => {
    const r = st.items[it.id], s = r ? itemScore(r) : null;
    const cls = i === st.i ? 'now' : s == null ? '' : s >= 1 ? 'ok' : s > 0 ? 'mid' : 'ko';
    return `<li class="${cls} ${it.block}${i === 7 ? ' gap' : ''}" title="${i + 1}"><span class="sr">${i + 1}</span></li>`;
  }).join('')}</ol><div class="pblocks"><span>${L('Termes generals', 'Términos generales')}</span><span>${L('Per aparells i sistemes', 'Por aparatos y sistemas')}</span></div>`;
}
function exercise(app, api, ph, st) {
  api.setGloss(false);
  if (st.i >= ph.items.length) { st.step = 'done'; st.done = true; st.t1 ||= Date.now(); St.save(); return summary(app, api, ph, st); }
  const it = ph.items[st.i], S = api.S, sys = SYSTEMS[it.sys];
  if (st.items[it.id]) { st.i++; St.save(); return exercise(app, api, ph, st); } // ja fet (recàrrega abans de «Següent»)
  const kItem = `${ph.id}:${it.id}`;
  St.beginItem(kItem);
  const meta = { ph: ph.id, id: it.id, k: 'K' };
  const rec = { tries: 0, hints: 0, ok: false, freeHints: A11y.nese() };
  const hintsLeft = [tx(it.hint)].filter(Boolean);
  const firstSis = st.i === 7;
  app.innerHTML = `
  <section class="screen ex" id="task" style="--pc:${ph.color}">
    <div class="extop">${phHead(ph, `${L('Exercici', 'Ejercicio')} ${st.i + 1} ${L('de', 'de')} ${ph.items.length}`)}${progressBar(ph, st)}</div>
    ${firstSis ? `<div class="blockbanner">${ic('body')}<div><b>${L('Bloc 2 · Per aparells i sistemes', 'Bloque 2 · Por aparatos y sistemas')}</b><span>${L('Ara els termes surten en el seu context: digestiu, respiratori, circulatori, urinari, locomotor, sentits i pell.', 'Ahora los términos salen en su contexto: digestivo, respiratorio, circulatorio, urinario, locomotor, sentidos y piel.')}</span></div></div>` : ''}
    <article class="excard">
      <div class="exmeta"><span class="sys s-${it.sys}">${ic(sys.icon)} ${esc(tx(sys.name))}</span><span class="etype">${({ mcq: L('Tria', 'Elige'), tf: L('Vertader o fals', 'Verdadero o falso'), match: L('Relaciona', 'Relaciona'), bins: L('Classifica', 'Clasifica'), build: L('Construeix', 'Construye'), type: L('Escriu', 'Escribe') })[it.type]}</span></div>
      <div class="exbody ${it.img ? 'withimg' : ''}">
        ${it.img ? `<figure class="eximg"><img src="./assets/img/${it.img}" alt="" ></figure>` : ''}
        <div class="exmain"><h2 class="prompt">${esc(tx(it.q))}</h2><div class="area"></div></div>
      </div>
      <div class="fb" hidden aria-live="polite"></div>
      <div class="exactions">
        <button class="btn ghost small" data-hint>${ic('bulb')} ${L('Pista', 'Pista')} ${A11y.nese() ? '' : '<small>−5</small>'}</button>
        <span class="tries" data-tries></span>
        <button class="btn" data-check ${NEEDS_CHECK[it.type] ? '' : 'hidden'}>${ic('check')} ${L('Comprova', 'Comprueba')}</button>
        <button class="btn" data-next hidden>${st.i + 1 < ph.items.length ? L('Següent', 'Siguiente') : L('Acaba la fase', 'Termina la fase')} ${ic('arrow')}</button>
      </div>
    </article>
  </section>`;
  const area = $('.area', app), fbEl = $('.fb', app), btnCheck = $('[data-check]', app), btnNext = $('[data-next]', app), btnHint = $('[data-hint]', app);
  const rnd = seeded(hashStr(`${S.email}|${it.id}`));
  let finished = false;
  const env = { rnd, nese: A11y.nese(), kind: ph.kind, submit: () => submit() };
  const eng = ENGINES[it.type](area, it, env);
  const fb = (html, tone) => { fbEl.hidden = false; fbEl.className = `fb ${tone}`; fbEl.innerHTML = html; };
  const showTries = () => { $('[data-tries]', app).textContent = rec.tries === 1 && !rec.ok ? L('Et queda 1 intent', 'Te queda 1 intento') : ''; };
  const decomposition = () => it.show ? `<div class="fbword">${dissect(it.show, { size: 'md' })}</div>` : '';
  const finish = () => {
    finished = true; eng.lock?.();
    rec.score = itemScore(rec); st.items[it.id] = { ...rec }; St.save();
    btnCheck.hidden = true; btnHint.hidden = true; btnNext.hidden = false; btnNext.focus();
  };
  function submit() {
    if (finished) return;
    const r = eng.check();
    if (r.incomplete) { toast(r.incomplete, 'info', 2200); return; }
    rec.tries++; if (r.ans) rec.ans = r.ans;
    if (r.ok) {
      rec.ok = true;
      const first = rec.tries === 1, bonus = St.record(meta, 'hit', { first });
      fx.burst(NEEDS_CHECK[it.type] ? btnCheck : area, first ? `+${10 + bonus}` : '+5', 'gain');
      fx.sound.play(bonus ? 'bonus' : 'hit'); if (bonus) fx.banner(L('Ratxa de 3! +15', '¡Racha de 3! +15'));
      fb(`${ic('check')}<div><b>${first ? L('Molt bé!', '¡Muy bien!') : L('Ara sí!', '¡Ahora sí!')}</b> ${r.note ? `<em>${esc(r.note)}</em> ` : ''}${esc(tx(it.why))}${decomposition()}</div>`, 'ok');
      finish();
    } else {
      St.record(meta, 'miss'); fx.sound.play('miss'); fx.shake($('.excard', app));
      if (rec.tries >= 2) {
        eng.reveal();
        fb(`${ic('x')}<div><b>${L('Aquesta és la solució.', 'Esta es la solución.')}</b> ${esc(tx(it.why))}${decomposition()}<p class="small">${L('Apunta-la: sortirà a l’informe com a terme per repassar.', 'Apúntala: saldrá en el informe como término para repasar.')}</p></div>`, 'ko');
        finish();
      } else fb(`${ic('x')}<div><b>${L('Encara no.', 'Todavía no.')}</b> ${L('Torna-ho a provar: separa la paraula en peces i pensa què vol dir cada una.', 'Vuelve a intentarlo: separa la palabra en piezas y piensa qué significa cada una.')}</div>`, 'ko');
      showTries();
    }
  }
  btnCheck.onclick = submit;
  btnHint.onclick = () => {
    if (!hintsLeft.length) { toast(L('No queden més pistes per a aquest exercici.', 'No quedan más pistas para este ejercicio.'), 'info'); return; }
    rec.hints++; St.record(meta, 'hint', { free: A11y.nese() }); fx.sound.play('hint');
    fb(`${ic('bulb')}<div><b>${L('Pista', 'Pista')}:</b> ${esc(hintsLeft.shift())}</div>`, 'hint'); btnHint.disabled = true;
  };
  btnNext.onclick = () => { st.i++; St.save(); api.rerender(); };
  api.setItem({ ...meta, label: tx(it.q) });
}

/* ---------- resum de fase */
function summary(app, api, ph, st) {
  api.setGloss(true);
  const s = phaseStats(api.S, ph), n = stars(s.acc), next = PHASES[ph.n] || null;
  if (!st.celebrated) { st.celebrated = true; St.save(); fx.sound.play('level'); }
  app.innerHTML = `
  <section class="screen summary" style="--pc:${ph.color}">
    ${phHead(ph, L('Resum', 'Resumen'))}
    <div class="sumhero card"><div>${starRow(n)}<h2>${n === 3 ? L('Fase dominada!', '¡Fase dominada!') : n === 2 ? L('Molt bona feina', 'Muy buen trabajo') : n === 1 ? L('Fase superada', 'Fase superada') : L('Fase acabada: cal repassar-la', 'Fase terminada: hay que repasarla')}</h2>
      <p>${L('Encert', 'Acierto')} <b>${pct(s.acc)}</b> · ${s.first} ${L('a la primera', 'a la primera')} · ${s.second} ${L('a la segona', 'a la segunda')} · ${s.failed} ${L('amb solució', 'con solución')} · ${s.hints} ${L('pistes', 'pistas')} · ${formatTime(s.time)}</p></div>
      <div class="sumbars"><div class="hbar"><span>${L('Termes generals', 'Términos generales')}</span><i style="--w:${Math.round((s.gen || 0) * 100)}%"></i><b>${pct(s.gen)}</b></div>
        <div class="hbar"><span>${L('Per aparells', 'Por aparatos')}</span><i style="--w:${Math.round((s.sis || 0) * 100)}%"></i><b>${pct(s.sis)}</b></div></div></div>
    ${s.missed.length ? `<div class="card"><h2>${L('Per repassar', 'Para repasar')}</h2><ul class="missed">${s.missed.map(it => `<li><b>${esc(tx(it.q))}</b><span>${esc(tx(it.why))}</span></li>`).join('')}</ul></div>`
      : `<div class="callout ok">${ic('check')} <p>${L('Cap exercici per repassar. Excel·lent!', 'Ningún ejercicio para repasar. ¡Excelente!')}</p></div>`}
    <div class="actions between"><button class="btn ghost" data-home>${ic('map')} ${L('Torna a la ruta', 'Vuelve a la ruta')}</button>
      <button class="btn big" data-next>${next ? `${ic('play')} ${L('Fase', 'Fase')} ${next.n}: ${esc(tx(next.title))}` : `${ic('cross')} ${L('Obre la consulta de la farmàcia', 'Abre la consulta de la farmacia')}`}</button></div>
  </section>`;
  if (n === 3) fx.banner(L('3 estrelles!', '¡3 estrellas!'));
  $('[data-home]', app).onclick = () => api.go({ screen: 'home' });
  $('[data-next]', app).onclick = () => api.go(next ? { screen: 'phase', id: next.id } : { screen: 'consult' });
}
export const phaseDone = (S, id) => !!S.phases?.[id]?.done;
export { starRow };
