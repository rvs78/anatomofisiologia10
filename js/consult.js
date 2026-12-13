// Parada 4 · Consulta a la farmàcia. Per a cada pacient:
// arriba → et dona el full (diagnòstic i pla de medicació, SIMULAT) → pregunta «què tinc?» → respons al quadre de notificació
// → taula de criteris d'aproximació (correcte / a prop / incorrecte / trampa) → si l'entén, et dona la recepta
// → tries el medicament al prestatge → la teva mà li lliura la capsa al taulell.
import { L, LANG, tx, locale } from './i18n.js';
import * as St from './state.js';
import * as fx from './fx.js';
import * as A11y from './a11y.js';
import { $, $$, esc, ic, dissect, word, toast, norm, shuffle, seeded, hashStr, wait } from './ui.js';
import { CASES, MEDS, REPLIES } from '../data/cases.js';

/** Taula de criteris d'aproximació. Retorna { tier: 'ok'|'near'|'wrong'|'trap'|'short', hit:[bool], say? }. */
export function evaluate(c, text, nese = false) {
  const n = ` ${norm(text)} `;
  if (n.trim().split(' ').filter(Boolean).length < 3) return { tier: 'short', hit: c.groups.map(() => false) };
  const test = p => new RegExp(p).test(n);
  const hit = c.groups.map(g => g.any.some(test)), count = hit.filter(Boolean).length;
  const need = nese ? Math.max(1, c.groups.length - 1) : c.groups.length;
  if (count >= need) return { tier: 'ok', hit };
  const trap = (c.traps || []).find(tr => tr.any.some(test));
  if (trap) return { tier: 'trap', hit, say: trap.say };
  if (count > 0) return { tier: 'near', hit, say: c.groups[hit.indexOf(false)].miss };
  return { tier: 'wrong', hit };
}

export function medBox(id, { cls = '' } = {}) {
  const m = MEDS[id];
  return `<span class="medbox ${cls}" style="--mc:${m.color}"><span class="band"></span><b class="pa">${esc(tx(m.pa))}</b><span class="dose">${esc(tx(m.dose))}</span><span class="brand">${esc(m.brand)}</span><span class="rxmark" aria-hidden="true">℞</span></span>`;
}

function sheet(c, S, { rxOnly = false } = {}) {
  const today = new Date().toLocaleDateString(locale(), { day: '2-digit', month: '2-digit', year: 'numeric' });
  const rx = `<div class="rxblock"><h4>${ic('pill')} ${L('Pla de medicació', 'Plan de medicación')}</h4>
    <p class="rxmed"><b>${esc(tx(MEDS[c.rx.med].pa))}</b> ${esc(tx(MEDS[c.rx.med].dose))} <span class="muted">(${esc(MEDS[c.rx.med].brand)})</span></p>
    <p>${esc(tx(c.rx.pauta))}</p></div>`;
  if (rxOnly) return `<div class="doc rx"><div class="docstripe">${L('Recepta · SIMULACIÓ DOCENT', 'Receta · SIMULACIÓN DOCENTE')}</div><div class="docbody">
    <p class="small"><b>${esc(c.name)}</b>, ${c.age} ${L('anys', 'años')} · ${today}</p>${rx}
    <p class="docfoot">${L('Dispensació sota supervisió del farmacèutic.', 'Dispensación bajo supervisión del farmacéutico.')}</p></div></div>`;
  return `<div class="doc"><div class="docstripe">${L('Full de diagnòstic i pla de medicació · SIMULACIÓ DOCENT', 'Hoja de diagnóstico y plan de medicación · SIMULACIÓN DOCENTE')}</div>
    <div class="docbody">
      <dl class="docgrid"><div><dt>${L('Pacient', 'Paciente')}</dt><dd>${esc(c.name)} · ${c.age} ${L('anys', 'años')}</dd></div><div><dt>CIP</dt><dd>SIMU ${String(1000 + CASES.indexOf(c) * 137).padStart(4, '0')} 0000</dd></div>
        <div><dt>${L('Data', 'Fecha')}</dt><dd>${today}</dd></div><div><dt>${L('Professional', 'Profesional')}</dt><dd>Dra. M. Soler · ${L('Medicina de família', 'Medicina de familia')}</dd></div></dl>
      <div class="diag"><span class="dt">${L('Diagnòstic principal', 'Diagnóstico principal')} · ${L('CIM-10', 'CIE-10')} ${c.code}</span><p class="dterm">${esc(tx(c.diag))}</p></div>
      <p class="obs"><b>${L('Observacions', 'Observaciones')}:</b> ${esc(tx(c.obs))}</p>
      ${rx}
      <p class="docfoot">${L('Document simulat amb finalitat docent. Sense validesa clínica.', 'Documento simulado con finalidad docente. Sin validez clínica.')}</p>
    </div></div>`;
}

export function render(app, api) {
  const S = api.S, C = S.consult; C.t0 ||= Date.now(); St.save();
  api.setGloss(false);
  if (C.i >= CASES.length) { C.done = true; C.t1 ||= Date.now(); St.save(); return finale(app, api); }
  const c = CASES[C.i], cs = St.caseState(c.id);
  const firstName = c.name;
  app.innerHTML = `
  <section class="screen consult" id="task">
    <header class="phead" style="--pc:var(--pharma)"><span class="stop">4</span><div><span class="crumbs">${L('Consulta a la farmàcia', 'Consulta en la farmacia')} · ${L('pacient', 'paciente')} ${C.i + 1} ${L('de', 'de')} ${CASES.length}</span><h1>${esc(firstName)}, ${c.age} ${L('anys', 'años')}</h1></div>
      <ol class="pdots">${CASES.map((x, i) => `<li class="${S.consult.cases[x.id]?.done ? 'ok' : i === C.i ? 'now' : ''}"><img src="./assets/img/${x.img}" alt=""><span class="sr">${esc(x.name)}</span></li>`).join('')}</ol></header>
    <div class="counter">
      <div class="scene" data-scene>
        <img class="patient" src="./assets/img/${c.img}" alt="${esc(firstName)} ${L('al taulell de la farmàcia', 'en el mostrador de la farmacia')}">
        <div class="bubble" aria-live="polite"><b>${esc(firstName)}</b><p></p></div>
        <span class="aitag">${L('Imatge generada amb IA', 'Imagen generada con IA')}</span>
      </div>
      <aside class="cpanel" data-panel></aside>
    </div>
  </section>`;
  const scene = $('[data-scene]', app), panel = $('[data-panel]', app), bubble = $('.bubble', app);
  const meta = { ph: 'consulta', id: c.id, k: 'A' };
  const say = async (text, tone = '') => {
    bubble.className = `bubble ${tone}`; const p = $('p', bubble);
    if (A11y.calm()) { p.textContent = text; return; }
    p.textContent = ''; bubble.classList.add('typing');
    for (let i = 0; i <= text.length; i += 3) { p.textContent = text.slice(0, i); await wait(12); }
    p.textContent = text; bubble.classList.remove('typing');
  };
  const set = step => { cs.step = step; St.save(); show(); };

  function show() {
    ({ arrive, sheet: sheetStep, rx: rxStep, shelf, deliver })[cs.step]?.() || arrive();
  }
  function arrive() {
    say(tx(c.greet));
    panel.innerHTML = `<div class="pstep"><h2>${ic('chat')} ${L('Arriba un pacient', 'Llega un paciente')}</h2>
      <p>${L(`${firstName} et saluda i et dona un full del CAP. Llegeix-lo amb atenció: et preguntarà què vol dir el diagnòstic.`, `${firstName} te saluda y te da una hoja del CAP. Léela con atención: te preguntará qué significa el diagnóstico.`)}</p>
      <p class="note">${ic('alert')} ${L('El tècnic no diagnostica: explica amb paraules planeres el terme que ha escrit el metge.', 'El técnico no diagnostica: explica con palabras sencillas el término que ha escrito el médico.')}</p>
      <button class="btn big" data-n>${ic('card')} ${L('Agafa el full', 'Coge la hoja')}</button></div>`;
    $('[data-n]', panel).onclick = () => { fx.sound.play('open'); set('sheet'); };
    return true;
  }
  function sheetStep() {
    say(tx(c.ask));
    const hintsLeft = c.hints.slice(cs.hints);
    panel.innerHTML = `${sheet(c, S)}
      <div class="notif" role="region" aria-label="${L('Resposta al pacient', 'Respuesta al paciente')}">
        <div class="notifhead">${ic('chat')}<b>${L('Resposta per a', 'Respuesta para')} ${esc(firstName)}</b><span class="muted small">${L('ara', 'ahora')}</span></div>
        <p class="small muted">${L('Explica-li amb una o dues frases què vol dir', 'Explícale con una o dos frases qué significa')} <b>${esc(word(c.term))}</b>${L(". Separa el terme en peces i fes servir paraules que ell entengui.", '. Separa el término en piezas y usa palabras que entienda.')}</p>
        <textarea rows="3" placeholder="${L('Vol dir que…', 'Significa que…')}" lang="${LANG}" spellcheck="true"></textarea>
        <div class="hintbox" aria-live="polite">${c.hints.slice(0, cs.hints).map(h => `<p>${ic('bulb')} ${esc(tx(h))}</p>`).join('')}</div>
        <div class="row between"><button class="btn ghost small" data-help ${hintsLeft.length ? '' : 'disabled'}>${ic('help')} ${L('Ajuda', 'Ayuda')} ${A11y.nese() ? '' : '<small>−5</small>'}</button>
          <span class="small muted" data-tr>${cs.tries ? `${L('Intents', 'Intentos')}: ${cs.tries}` : ''}</span>
          <button class="btn" data-send>${ic('arrow')} ${L('Envia', 'Envía')}</button></div>
        <div data-giveup></div>
      </div>`;
    const ta = $('textarea', panel);
    ta.focus({ preventScroll: true });
    ta.addEventListener('keydown', e => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) $('[data-send]', panel).click(); });
    const giveUp = () => {
      if (cs.tries < 3) return;
      $('[data-giveup]', panel).innerHTML = `<button class="linkbtn small" data-model>${ic('eye')} ${L('Mostra la resposta model (aquest cas no puntuarà)', 'Muestra la respuesta modelo (este caso no puntuará)')}</button>`;
      $('[data-model]', panel).onclick = () => {
        cs.gaveUp = true; cs.answers.push({ text: '—', tier: 'model' }); St.save();
        say(`${L('Ah, d’acord…', 'Ah, vale…')} ${tx(c.model)}`, 'ok');
        $('.notif', panel).innerHTML = `<div class="fb ko">${ic('eye')}<div><b>${L('Resposta model', 'Respuesta modelo')}:</b> ${esc(tx(c.model))}<div class="fbword">${dissect(c.term, { size: 'md' })}</div></div></div>
          <button class="btn" data-go>${L('Continua', 'Continúa')} ${ic('arrow')}</button>`;
        $('[data-go]', panel).onclick = () => set('rx');
      };
    };
    giveUp();
    $('[data-help]', panel).onclick = () => {
      const h = c.hints[cs.hints]; if (!h) return;
      cs.hints++; cs.freeHints = A11y.nese(); St.record(meta, 'hint', { free: A11y.nese() }); fx.sound.play('hint'); St.save();
      $('.hintbox', panel).insertAdjacentHTML('beforeend', `<p>${ic('bulb')} ${esc(tx(h))}</p>`);
      if (cs.hints >= c.hints.length) $('[data-help]', panel).disabled = true;
    };
    $('[data-send]', panel).onclick = async () => {
      const text = ta.value.trim(), r = evaluate(c, text, A11y.nese());
      if (r.tier === 'short') { say(tx(REPLIES.SHORT)); ta.focus(); return; }
      cs.tries++; cs.answers.push({ text, tier: r.tier, hit: r.hit, t: Date.now() }); St.save();
      $('[data-tr]', panel).textContent = `${L('Intents', 'Intentos')}: ${cs.tries}`;
      if (r.tier === 'ok') {
        cs.ok = true; St.save();
        const first = cs.tries === 1, bonus = St.record(meta, 'hit', { first, pts: first ? 20 : 10 });
        fx.burst($('[data-send]', panel), first ? `+${20 + bonus}` : '+10', 'gain'); fx.sound.play('bonus');
        await say(tx(c.thanks), 'ok');
        $('.notif', panel).innerHTML = `<div class="fb ok">${ic('check')}<div><b>${L(`${firstName} ho ha entès.`, `${firstName} lo ha entendido.`)}</b>
          <table class="crit"><caption>${L('Criteris de la resposta', 'Criterios de la respuesta')}</caption>${c.groups.map((g, i) => `<tr><td>${r.hit[i] ? ic('check') : ic('x')}</td><td>${esc(tx(g.label))}</td></tr>`).join('')}</table>
          <div class="fbword">${dissect(c.term, { size: 'md' })}</div></div></div>
          <button class="btn big" data-go>${ic('card')} ${L('Agafa la recepta', 'Coge la receta')}</button>`;
        $('[data-go]', panel).onclick = () => set('rx');
        return;
      }
      St.record(meta, 'miss'); fx.sound.play('miss'); fx.shake($('.notif', panel));
      const reply = r.tier === 'trap' ? tx(r.say) : r.tier === 'near' ? `${tx(REPLIES.NEAR)} ${tx(r.say)}` : tx(REPLIES.WRONG);
      say(reply, 'ko');
      ta.select(); giveUp();
    };
    return true;
  }
  function rxStep() {
    say(cs.gaveUp ? L('Aquí tens la recepta.', 'Aquí tienes la receta.') : tx(c.thanks), 'ok');
    panel.innerHTML = `<div class="pstep"><h2>${ic('card')} ${L('La recepta', 'La receta')}</h2>${sheet(c, S, { rxOnly: true })}
      <p>${L('Llegeix el principi actiu i la dosi. Després, agafa la capsa correcta del prestatge.', 'Lee el principio activo y la dosis. Después, coge la caja correcta de la estantería.')}</p>
      <button class="btn big" data-n>${ic('pill')} ${L('Ves al prestatge', 'Ve a la estantería')}</button></div>`;
    $('[data-n]', panel).onclick = () => set('shelf');
    return true;
  }
  function shelf() {
    const rnd = seeded(hashStr(`${S.email}|${c.id}|shelf`)), order = shuffle(c.shelf, rnd);
    const mmeta = { ph: 'consulta', id: `${c.id}:med`, k: 'A' };
    say(L('Quin em donaràs?', '¿Cuál me darás?'));
    panel.innerHTML = `<div class="pstep"><h2>${ic('pill')} ${L('Tria el medicament de la recepta', 'Elige el medicamento de la receta')}</h2>
      <p class="small">${L('Recepta', 'Receta')}: <b>${esc(tx(MEDS[c.rx.med].pa))}</b> ${esc(tx(MEDS[c.rx.med].dose))}</p>
      <div class="shelf">${order.map(m => `<button class="shelfbtn" data-m="${m}" aria-label="${esc(tx(MEDS[m].pa))} ${esc(tx(MEDS[m].dose))}">${medBox(m)}</button>`).join('')}</div>
      <div class="fb" hidden></div></div>`;
    $$('.shelfbtn', panel).forEach(b => b.onclick = () => {
      cs.medTries++;
      if (b.dataset.m === c.rx.med) {
        cs.med = 'ok'; St.save(); St.record(mmeta, 'hit', { first: cs.medTries === 1 }); fx.sound.play('hit'); fx.burst(b, cs.medTries === 1 ? '+10' : '+5', 'gain');
        set('deliver');
      } else {
        St.record(mmeta, 'miss'); fx.sound.play('miss'); fx.shake(b); b.disabled = true;
        const fbEl = $('.fb', panel); fbEl.hidden = false; fbEl.className = 'fb ko';
        fbEl.innerHTML = `${ic('x')}<div>${L(`Aquesta capsa és <b>${esc(tx(MEDS[b.dataset.m].pa))}</b>. No és la de la recepta: torna a llegir el principi actiu.`, `Esta caja es <b>${esc(tx(MEDS[b.dataset.m].pa))}</b>. No es la de la receta: vuelve a leer el principio activo.`)}</div>`;
        if (cs.medTries >= 2) { cs.med = 'ko'; St.save(); setTimeout(() => set('deliver'), 1600); }
      }
    });
    return true;
  }
  function deliver() {
    const m = MEDS[c.rx.med];
    cs.done = true; cs.t1 ||= Date.now(); St.save();
    scene.innerHTML = `<div class="handscene ${A11y.calm() ? 'still' : ''}"><img src="./assets/img/pacients/ma-taulell.webp" alt="${L('La teva mà lliura la capsa al pacient per sobre del taulell.', 'Tu mano entrega la caja al paciente por encima del mostrador.')}">
      <div class="handbox" style="--mc:${m.color}"><span class="band"></span><b>${esc(tx(m.pa))}</b><span>${esc(tx(m.dose))}</span><small>${esc(m.brand)}</small></div></div>
      <div class="bubble ok" aria-live="polite"><b>${esc(firstName)}</b><p></p></div><span class="aitag">${L('Imatge generada amb IA', 'Imagen generada con IA')}</span>`;
    const bub = $('.bubble', scene);
    const sayB = t => { $('p', bub).textContent = t; };
    setTimeout(() => sayB(tx(c.bye)), A11y.calm() ? 0 : 900);
    fx.sound.play('level');
    const last = C.i + 1 >= CASES.length;
    panel.innerHTML = `<div class="pstep"><h2>${ic('check')} ${L('Medicament lliurat', 'Medicamento entregado')}</h2>
      <p>${cs.med === 'ok' ? L(`Has lliurat <b>${esc(tx(m.pa))}</b> (${esc(m.brand)}) a ${esc(firstName)}.`, `Has entregado <b>${esc(tx(m.pa))}</b> (${esc(m.brand)}) a ${esc(firstName)}.`)
        : L(`El farmacèutic ha revisat la dispensació i ha agafat la capsa correcta: <b>${esc(tx(m.pa))}</b>.`, `El farmacéutico ha revisado la dispensación y ha cogido la caja correcta: <b>${esc(tx(m.pa))}</b>.`)}</p>
      <div class="casesum"><div>${dissect(c.term, { size: 'md' })}</div><p>${esc(tx(c.model))}</p></div>
      <p class="note small">${ic('alert')} ${L('Recorda: els medicaments amb recepta es dispensen sota la supervisió del farmacèutic.', 'Recuerda: los medicamentos con receta se dispensan bajo la supervisión del farmacéutico.')}</p>
      <button class="btn big" data-n>${last ? `${ic('pdf')} ${L('Acaba la consulta', 'Termina la consulta')}` : `${L('Següent pacient', 'Siguiente paciente')} ${ic('arrow')}`}</button></div>`;
    $('[data-n]', panel).onclick = () => { C.i++; St.save(); api.rerender(); };
    return true;
  }
  show();
}

function finale(app, api) {
  api.setGloss(true);
  fx.sound.play('bonus');
  app.innerHTML = `<section class="screen summary" style="--pc:var(--pharma)">
    <header class="phead" style="--pc:var(--pharma)"><span class="stop">4</span><div><span class="crumbs">${L('Consulta a la farmàcia', 'Consulta en la farmacia')}</span><h1>${L('Consulta tancada', 'Consulta cerrada')}</h1></div></header>
    <div class="sumhero card"><div><h2>${L('Has atès els 5 pacients', 'Has atendido a los 5 pacientes')}</h2><p>${L('Ja pots obrir l’informe, desar-lo en PDF i lliurar-lo a Classroom.', 'Ya puedes abrir el informe, guardarlo en PDF y entregarlo en Classroom.')}</p></div></div>
    <div class="actions between"><button class="btn ghost" data-home>${ic('map')} ${L('Torna a la ruta', 'Vuelve a la ruta')}</button><button class="btn big" data-rep>${ic('pdf')} ${L('Obre l’informe', 'Abre el informe')}</button></div></section>`;
  $('[data-home]', app).onclick = () => api.go({ screen: 'home' });
  $('[data-rep]', app).onclick = () => api.go({ screen: 'report' });
}
