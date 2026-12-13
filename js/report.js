// Informe A4 imprimible: capçalera del centre, nota, rúbrica, estadístiques, consulta, termes per repassar i recomanacions.
// Es desa en PDF amb la finestra d'impressió del navegador («Desa com a PDF») i es lliura a Google Classroom.
import { L, LANG, tx, locale } from './i18n.js';
import * as St from './state.js';
import * as A11y from './a11y.js';
import { $, $$, esc, ic, pct, fmt1, dissect, word, modal, toast } from './ui.js';
import { PHASES, SYSTEMS } from '../data/content.js';
import { CASES, MEDS } from '../data/cases.js';
import { grade, rubric, phaseStats, systemStats, consultStats, explainScore, medScore, qualif, formatTime, LEVELS, WEIGHTS, stars } from './grading.js';
import { AUTHOR, COURSE } from './author.js';

const bar = (label, v, color) => `<div class="hbar"><span>${label}</span><i style="--w:${v == null ? 0 : Math.round(v * 100)}%;${color ? `--c:${color}` : ''}"></i><b>${pct(v)}</b></div>`;
const lvl = l => l ? `<span class="lvl" style="--lc:${l.color}">${l.id}</span>` : '<span class="muted">—</span>';

export function recommendations(S) {
  const out = [];
  PHASES.forEach(ph => {
    const s = phaseStats(S, ph), name = tx(ph.title);
    if (s.done < s.total) out.push(L(`Acaba la fase «${name}»: has fet ${s.done} de ${s.total} exercicis.`, `Termina la fase «${name}»: has hecho ${s.done} de ${s.total} ejercicios.`));
    else if (s.acc < 0.75) out.push(L(`<b>${name}</b>: torna a fer la fitxa i gira les targetes abans de mirar-les. Truc: ${esc(tx(ph.tricks[0].big))} — ${esc(tx(ph.tricks[0].txt))}`, `<b>${name}</b>: vuelve a hacer la ficha y gira las tarjetas antes de mirarlas. Truco: ${esc(tx(ph.tricks[0].big))} — ${esc(tx(ph.tricks[0].txt))}`));
    else if (s.acc < 0.9) out.push(L(`<b>${name}</b>: gairebé dominat. Repassa només els termes de la llista «Per repassar».`, `<b>${name}</b>: casi dominado. Repasa solo los términos de la lista «Para repasar».`));
    if (s.done === s.total && s.gen != null && s.sis != null && s.sis < s.gen - 0.15) out.push(L(`A «${name}» encertes més els termes generals que els termes en context. Practica amb el prospecte d’un medicament: busca-hi 5 termes i separa’ls en peces.`, `En «${name}» aciertas más los términos generales que los términos en contexto. Practica con el prospecto de un medicamento: busca 5 términos y sepáralos en piezas.`));
  });
  const hints = S.log.filter(e => e.r === 'hint').length;
  if (hints > 4) out.push(L(`Has fet servir ${hints} pistes o ajudes. Abans de demanar-ne una, intenta recordar la peça durant 10 segons: l’esforç de recordar és el que la fixa a la memòria.`, `Has usado ${hints} pistas o ayudas. Antes de pedir una, intenta recordar la pieza durante 10 segundos: el esfuerzo de recordar es lo que la fija en la memoria.`));
  const cs = consultStats(S);
  if (cs.explain != null && cs.explain < 0.75) out.push(L('Quan expliquis un terme a un pacient, segueix l’ordre: <b>on</b> (arrel) → <b>què li passa</b> (sufix) → <b>matís</b> (prefix), amb paraules planeres.', 'Cuando expliques un término a un paciente, sigue el orden: <b>dónde</b> (raíz) → <b>qué le pasa</b> (sufijo) → <b>matiz</b> (prefijo), con palabras sencillas.'));
  if (cs.med != null && cs.med < 1) out.push(L('Abans d’agafar una capsa, llegeix el principi actiu i la dosi de la recepta i compara-ho amb l’envàs.', 'Antes de coger una caja, lee el principio activo y la dosis de la receta y compáralo con el envase.'));
  out.push(L('Fes-te targetes de colors (violeta prefixos, verd arrels, gerd sufixos) i repassa-les avui, d’aquí a 2 dies i d’aquí a una setmana.', 'Hazte tarjetas de colores (violeta prefijos, verde raíces, granate sufijos) y repásalas hoy, dentro de 2 días y dentro de una semana.'));
  out.push(L('Material de repàs: presentació «L’estudi de la malaltia», diapositives 24–29 (manifestacions per aparells) i 60–68 (terminologia), i la pàgina 6 de l’activitat de reforç.', 'Material de repaso: presentación «L’estudi de la malaltia», diapositivas 24–29 (manifestaciones por aparatos) y 60–68 (terminología), y la página 6 de la actividad de refuerzo.'));
  return out;
}

export function render(app, api) {
  const S = api.S, g = grade(S), rub = rubric(S), sys = systemStats(S), cs = consultStats(S), a11y = A11y.activeLabels();
  api.setGloss(true);
  const phs = PHASES.map(ph => ({ ph, s: phaseStats(S, ph) }));
  const doneItems = phs.reduce((n, x) => n + x.s.done, 0), totalItems = phs.reduce((n, x) => n + x.s.total, 0);
  const t0 = Math.min(...[S.basics.t0, ...PHASES.map(p => S.phases[p.id]?.t0), S.consult.t0].filter(Boolean)) || S.created;
  const t1 = Math.max(...[S.basics.t1, ...PHASES.map(p => S.phases[p.id]?.t1), S.consult.t1].filter(Boolean), 0) || Date.now();
  const hits = S.log.filter(e => e.r === 'hit').length, miss = S.log.filter(e => e.r === 'miss').length, hints = S.log.filter(e => e.r === 'hint').length;
  const complete = doneItems === totalItems && cs.done === cs.total;
  const recs = recommendations(S);
  const missed = phs.flatMap(x => x.s.missed.map(it => ({ ph: x.ph, it })));

  app.innerHTML = `
  <div class="reporttools no-print">
    <button class="btn ghost" data-home>${ic('map')} ${L('Torna a la ruta', 'Vuelve a la ruta')}</button>
    <button class="btn big" data-pdf>${ic('download')} ${L('Descarrega el PDF', 'Descarga el PDF')}</button>
    <button class="btn ghost" data-print>${ic('pdf')} ${L('Imprimeix', 'Imprime')}</button>
    <p class="small muted" data-pdfmsg>${L('El PDF es desa a la carpeta de <b>Baixades</b>. Puja’l a la tasca de Google Classroom.', 'El PDF se guarda en la carpeta de <b>Descargas</b>. Súbelo a la tarea de Google Classroom.')}</p>
  </div>
  <article class="report sheet" id="report">
    <header class="rlogos"><img src="./assets/img/logo/ceb.png" alt="Consorci d’Educació de Barcelona"><img src="./assets/img/logo/isvh.png" alt="Institut d’FP Sanitària Vall d’Hebron"></header>
    <table class="rhead"><tr><th>${L('Cicle formatiu', 'Ciclo formativo')}</th><td>${COURSE.cycle()}</td><th>${L('Grup', 'Grupo')}</th><td>${COURSE.group}</td></tr>
      <tr><th>${L('Mòdul', 'Módulo')}</th><td>${COURSE.module()}</td><th>RA</th><td>${COURSE.ra()}</td></tr>
      <tr><th>${L('Alumne/a', 'Alumno/a')}</th><td><b>${esc(S.name)}</b> · ${esc(S.email)}</td><th>${L('Data', 'Fecha')}</th><td>${new Date().toLocaleDateString(locale(), { day: '2-digit', month: '2-digit', year: 'numeric' })}</td></tr></table>
    <div class="rtitle"><div><h1>${L('Informe de resultats · Desxifra', 'Informe de resultados · Descifra')}</h1>
      <p>${L('Activitat de repàs de terminologia mèdica', 'Actividad de repaso de terminología médica')} · ${L('temps', 'tiempo')} ${formatTime(t1 - t0)} · ${doneItems}/${totalItems} ${L('exercicis', 'ejercicios')} · ${cs.done}/${cs.total} ${L('pacients', 'pacientes')}</p>
      ${complete ? '' : `<p class="warn">${ic('alert')} ${L('Activitat no acabada: la nota es calcula amb el que s’ha fet.', 'Actividad no terminada: la nota se calcula con lo que se ha hecho.')}</p>`}</div>
      <div class="gradebox"><b>${fmt1(g.final)}</b><span>${qualif(g.final, L)}</span></div></div>

    <section class="rsec"><h2>${L('Nota', 'Nota')}</h2>
      <div class="comp"><div><span>${L('Fases (sufixos, prefixos, arrels)', 'Fases (sufijos, prefijos, raíces)')} · ${WEIGHTS.K * 100} %</span><b>${pct(g.K)}</b></div>
        <div><span>${L('Consulta a la farmàcia', 'Consulta en la farmacia')} · ${WEIGHTS.A * 100} %</span><b>${pct(g.A)}</b></div>
        <div><span>${L('Punts de joc', 'Puntos de juego')}</span><b>${S.game.points}</b></div><div><span>${L('Millor ratxa', 'Mejor racha')}</span><b>${S.game.best}</b></div></div>
      <p class="small muted">${L('Nota = 1 + 9 × (0,70 · fases + 0,30 · consulta). Cada exercici: 1 a la primera, 0,5 a la segona, 0 si es mostra la solució; cada pista −0,25. Consulta: 75 % explicació al pacient + 25 % lectura de la recepta.', 'Nota = 1 + 9 × (0,70 · fases + 0,30 · consulta). Cada ejercicio: 1 a la primera, 0,5 a la segunda, 0 si se muestra la solución; cada pista −0,25. Consulta: 75 % explicación al paciente + 25 % lectura de la receta.')}${A11y.nese() ? L(' Mode NESE: les pistes no resten.', ' Modo NESE: las pistas no restan.') : ''}</p></section>

    <section class="rsec"><h2>${L('Rúbrica', 'Rúbrica')}</h2>
      <table class="rub"><thead><tr><th>${L('Criteri', 'Criterio')}</th><th>${L('Encert', 'Acierto')}</th><th>${L('Nivell', 'Nivel')}</th></tr></thead>
      <tbody>${rub.map(c => `<tr><td><b>${c.id}</b> ${esc(L(c.ca, c.es))}</td><td>${pct(c.acc)}</td><td>${lvl(c.level)} <span class="small">${c.level ? esc(L(c.level.ca, c.level.es)) : ''}</span></td></tr>`).join('')}</tbody></table>
      <p class="small muted">${LEVELS.map(l => `${l.id} ${L(l.ca, l.es)} (${l.id === 'NA' ? '< 50 %' : `≥ ${l.min * 100} %`})`).join(' · ')}</p></section>

    <section class="rsec"><h2>${L('Estadístiques per fase', 'Estadísticas por fase')}</h2>
      <table class="stat"><thead><tr><th>${L('Fase', 'Fase')}</th><th>${L('Fets', 'Hechos')}</th><th>${L('Encert', 'Acierto')}</th><th>${L('A la 1a', 'A la 1.ª')}</th><th>${L('A la 2a', 'A la 2.ª')}</th><th>${L('Solució', 'Solución')}</th><th>${L('Pistes', 'Pistas')}</th><th>${L('Temps', 'Tiempo')}</th><th>★</th></tr></thead>
      <tbody>${phs.map(({ ph, s }) => `<tr><td><span class="dot" style="--c:${ph.color}"></span>${esc(tx(ph.title))}</td><td>${s.done}/${s.total}</td><td><b>${pct(s.acc)}</b></td><td>${s.first}</td><td>${s.second}</td><td>${s.failed}</td><td>${s.hints}</td><td>${s.time ? formatTime(s.time) : '—'}</td><td>${'★'.repeat(stars(s.acc))}</td></tr>`).join('')}</tbody></table>
      <div class="two"><div><h3>${L('Per bloc', 'Por bloque')}</h3>${phs.map(({ ph, s }) => bar(`${esc(tx(ph.title))} · ${L('generals', 'generales')}`, s.gen, ph.color) + bar(`${esc(tx(ph.title))} · ${L('per aparells', 'por aparatos')}`, s.sis, ph.color)).join('')}</div>
        <div><h3>${L('Per aparells i sistemes', 'Por aparatos y sistemas')}</h3>${Object.entries(SYSTEMS).filter(([k]) => k !== 'gen').map(([k, v]) => bar(esc(tx(v.name)), sys[k])).join('')}
          <h3>${L('Totals', 'Totales')}</h3><p class="small">${L('Encerts', 'Aciertos')} ${hits} · ${L('errors', 'errores')} ${miss} · ${L('pistes i ajudes', 'pistas y ayudas')} ${hints}</p></div></div></section>

    <section class="rsec"><h2>${L('Consulta a la farmàcia', 'Consulta en la farmacia')}</h2>
      <table class="stat cases"><thead><tr><th>${L('Pacient', 'Paciente')}</th><th>${L('Terme', 'Término')}</th><th>${L('Intents', 'Intentos')}</th><th>${L('Ajudes', 'Ayudas')}</th><th>${L('Explicació', 'Explicación')}</th><th>${L('Recepta', 'Receta')}</th></tr></thead>
      <tbody>${CASES.map(c => { const s = S.consult.cases[c.id]; return `<tr><td>${esc(c.name)}, ${c.age}</td><td>${dissect(c.term, { size: 'sm' })}</td><td>${s?.tries ?? '—'}</td><td>${s?.hints ?? '—'}</td><td>${s ? (s.gaveUp ? L('resposta model', 'respuesta modelo') : pct(explainScore(s))) : '—'}</td><td>${s?.med ? (s.med === 'ok' ? `${ic('check')} ${pct(medScore(s))}` : `${ic('x')} 0 %`) : '—'}</td></tr>
        ${s?.answers?.length ? `<tr class="ans"><td colspan="6"><b>${L('Resposta escrita', 'Respuesta escrita')}:</b> «${esc((s.answers.filter(a => a.tier === 'ok').pop() || s.answers[s.answers.length - 1]).text)}»</td></tr>` : ''}`; }).join('')}</tbody></table></section>

    <section class="rsec"><h2>${L('Termes per repassar', 'Términos para repasar')}</h2>
      ${missed.length ? `<ul class="missed">${missed.map(({ ph, it }) => `<li><span class="dot" style="--c:${ph.color}"></span><b>${esc(tx(it.q))}</b> <span>${esc(tx(it.why))}</span></li>`).join('')}</ul>` : `<p>${L('Cap: tots els exercicis fets s’han encertat a la primera.', 'Ninguno: todos los ejercicios hechos se han acertado a la primera.')}</p>`}</section>

    <section class="rsec"><h2>${L('Recomanacions d’estudi', 'Recomendaciones de estudio')}</h2><ol class="recs">${recs.map(r => `<li>${r}</li>`).join('')}</ol></section>

    ${a11y.length ? `<p class="small"><b>${L('Adaptacions actives', 'Adaptaciones activas')}:</b> ${a11y.map(esc).join(' · ')}</p>` : ''}
    <section class="sign"><div><span>${L('Signatura de l’alumne/a', 'Firma del alumno/a')}</span></div><div><span>${L('Validació del professor', 'Validación del profesor')}</span></div></section>
    <footer class="rfoot">Desxifra · ${COURSE.school} (${AUTHOR.school}) · ${AUTHOR.name} · ${AUTHOR.email}</footer>
  </article>`;
  $('[data-home]', app).onclick = () => api.go({ screen: 'home' });
  const base = `${L('Desxifra_Informe', 'Descifra_Informe')}_${S.name.replace(/[^\p{L}\p{N}]+/gu, '_')}`;
  $('[data-print]', app).onclick = () => {
    const prev = document.title; document.title = base;
    window.print();
    setTimeout(() => { document.title = prev; }, 1000);
  };
  $('[data-pdf]', app).onclick = async e => {
    const btn = e.currentTarget, label = btn.innerHTML, msg = $('[data-pdfmsg]', app);
    btn.disabled = true; btn.innerHTML = `${ic('download')} ${L('Generant el PDF…', 'Generando el PDF…')}`;
    try {
      const name = await downloadPdf($('#report', app), base, S.name);
      msg.innerHTML = `${ic('check')} <span>${L(`Descarregat: <b>${esc(name)}</b> (carpeta <b>Baixades</b>). Ara puja’l a la tasca de Google Classroom.`, `Descargado: <b>${esc(name)}</b> (carpeta <b>Descargas</b>). Ahora súbelo a la tarea de Google Classroom.`)}</span>`;
      msg.className = 'small fbline ok';
      toast(`${ic('check')} ${L('PDF descarregat.', 'PDF descargado.')}`, 'ok');
    } catch (err) {
      console.warn(err);
      msg.innerHTML = `${ic('alert')} <span>${L('No s’ha pogut generar el PDF en aquest navegador. Fes servir <b>Imprimeix</b> i tria «Desa com a PDF».', 'No se ha podido generar el PDF en este navegador. Usa <b>Imprime</b> y elige «Guardar como PDF».')}</span>`;
      msg.className = 'small fbline ko';
    } finally { btn.disabled = false; btn.innerHTML = label; }
  };
}

/* ---------------------------------------------------------------- PDF directe (html2pdf.js, local a vendor/) */
let libP = null;
function loadPdfLib() {
  if (window.html2pdf) return Promise.resolve(window.html2pdf);
  return (libP ||= new Promise((res, rej) => {
    const sc = document.createElement('script'); sc.src = './vendor/html2pdf.bundle.min.js';
    sc.onload = () => window.html2pdf ? res(window.html2pdf) : rej(new Error('html2pdf'));
    sc.onerror = () => { libP = null; rej(new Error('html2pdf no carregat')); };
    document.head.append(sc);
  }));
}
/** Genera l'informe en A4 (marges de 10 mm, peu amb número de pàgina) i el descarrega. Retorna el nom del fitxer. */
export async function downloadPdf(el, base, who) {
  const h2p = await loadPdfLib();
  await document.fonts?.ready;
  const filename = `${base}.pdf`;
  document.documentElement.classList.add('pdfmode');
  try {
    await h2p().set({
      margin: [10, 10, 14, 10], filename,
      image: { type: 'jpeg', quality: 0.95 },
      html2canvas: { scale: 2, useCORS: true, backgroundColor: '#ffffff', scrollX: 0, scrollY: 0 },
      jsPDF: { unit: 'mm', format: 'a4', orientation: 'portrait', compress: true },
      pagebreak: { mode: ['css', 'legacy'], avoid: ['.rhead', '.rtitle', '.comp', '.rub tr', '.stat tr', '.hbar', '.missed li', '.recs li', '.sign', '.rsec h2'] },
    }).from(el).toPdf().get('pdf').then(pdf => {
      const n = pdf.internal.getNumberOfPages();
      for (let i = 1; i <= n; i++) {
        pdf.setPage(i); pdf.setFontSize(8); pdf.setTextColor(110);
        pdf.text(`Desxifra · ${who} · ${i}/${n}`, 105, 290, { align: 'center' });
      }
    }).save();
  } finally { document.documentElement.classList.remove('pdfmode'); }
  return filename;
}
