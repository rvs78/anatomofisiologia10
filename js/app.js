// Desxifra · entrada, ruta, capçalera, instruccions, glossari, desar la partida, pantalla completa i encaminador.
import * as A11y from './a11y.js';
import { AUTHOR, COURSE, authorLine } from './author.js';
import { L, LANG, setLang, locale, tx } from './i18n.js';
import * as St from './state.js';
import * as fx from './fx.js';
import { $, $$, esc, ic, modal, toast, dissect, piece, pct, fmt1 } from './ui.js';
import { PHASES, BASICS, KINDS, W } from '../data/content.js';
import { CASES } from '../data/cases.js';
import { grade, phaseStats, consultStats, stars } from './grading.js';
import * as Phase from './phase.js';
import * as Consult from './consult.js';
import * as Report from './report.js';

export const PASSWORD = 'alumnesfar';
export const EMAIL_RE = /^[^@\s]+@isvh\.cat$/i;
const app = $('#app');
let glossOK = true;

/* ================================================================ API per als mòduls */
const api = {
  get S() { return St.get(); },
  go, rerender: () => { render(false); window.scrollTo(0, 0); }, setGloss: v => { glossOK = v; header(); }, setItem: () => {},
};

/* ================================================================ navegació (historial + transicions) */
function go(view, { push = true } = {}) {
  const S = St.get(); S.view = view; St.save();
  if (push) history.pushState({ v: view }, '');
  render(true); window.scrollTo(0, 0);
}
addEventListener('popstate', e => { const S = St.get(); if (!S) return; S.view = e.state?.v || { screen: 'home' }; St.save(); render(true); });

function render(animate = false) {
  const draw = () => {
    const S = St.get();
    A11y.stopReading?.();
    if (!S) return login();
    const v = S.view || { screen: 'home' };
    if (!unlocked(S, v)) { S.view = { screen: 'home' }; return render(); }
    document.body.dataset.screen = v.screen;
    glossOK = true; header();
    if (v.screen === 'basics') return Phase.basics(app, api);
    if (v.screen === 'phase') return Phase.phase(app, api, v.id);
    if (v.screen === 'consult') return Consult.render(app, api);
    if (v.screen === 'report') return Report.render(app, api);
    return home();
  };
  if (animate && document.startViewTransition && !fx.reduced()) document.startViewTransition(draw); else draw();
}

/* ================================================================ ruta i desbloqueig */
function stops(S) {
  const ph = id => S.phases[id];
  return [
    { id: 'basics', n: 0, name: L('Fonaments', 'Fundamentos'), color: 'var(--ink)', done: S.basics.done, open: true, view: { screen: 'basics' },
      blurb: L('Arrel, prefix i sufix: què diu cada peça. Càpsula de vídeo i paraula que es desmunta.', 'Raíz, prefijo y sufijo: qué dice cada pieza. Cápsula de vídeo y palabra que se desmonta.') },
    ...PHASES.map((p, i) => ({ id: p.id, n: p.n, name: tx(p.title), color: p.color, done: !!ph(p.id)?.done, open: i === 0 ? S.basics.done : !!ph(PHASES[i - 1].id)?.done, view: { screen: 'phase', id: p.id },
      blurb: tx(p.lead), stats: phaseStats(S, p), kind: p.kind })),
    { id: 'consult', n: 4, name: L('Consulta a la farmàcia', 'Consulta en la farmacia'), color: 'var(--pharma)', done: S.consult.done, open: PHASES.every(p => ph(p.id)?.done), view: { screen: 'consult' },
      blurb: L('Cinc pacients et pregunten què vol dir el diagnòstic. Explica-ho, rep la recepta i lliura el medicament.', 'Cinco pacientes te preguntan qué significa el diagnóstico. Explícalo, recibe la receta y entrega el medicamento.') },
  ];
}
function unlocked(S, v) {
  if (v.screen === 'home' || v.screen === 'report') return true;
  const st = stops(S).find(s => (v.screen === 'phase' ? s.id === v.id : s.id === v.screen));
  return !!st?.open;
}

/* ================================================================ capçalera */
function header() {
  const S = St.get(), tools = $('#tools'), score = $('#score');
  if (!S) { tools.innerHTML = fsBtn() + `<button class="tbtn icon" data-t="a11y" aria-label="${L('Accessibilitat', 'Accesibilidad')}" title="${L('Accessibilitat', 'Accesibilidad')}">${ic('a11y')}</button>`; score.innerHTML = ''; bindTools(); saveBar(); return; }
  const v = S.view || {};
  tools.innerHTML = `
    <button class="tbtn menu" data-t="menu" aria-expanded="false">${ic('list')}<span>${L('Menú', 'Menú')}</span></button>
    ${v.screen !== 'home' ? `<button class="tbtn" data-t="home">${ic('map')}<span>${L('Ruta', 'Ruta')}</span></button>` : ''}
    <button class="tbtn" data-t="help">${ic('help')}<span>${L('Instruccions', 'Instrucciones')}</span></button>
    <button class="tbtn" data-t="gloss" ${glossOK ? '' : 'disabled title="' + L('Durant els exercicis el glossari es tanca: respon de memòria.', 'Durante los ejercicios el glosario se cierra: responde de memoria.') + '"'}>${ic('book')}<span>${L('Glossari', 'Glosario')}</span></button>
    <button class="tbtn" data-t="report">${ic('pdf')}<span>${L('Informe', 'Informe')}</span></button>
    <button class="tbtn" data-t="load" title="${L('Carrega una partida desada en un fitxer', 'Carga una partida guardada en un archivo')}">${ic('upload')}<span>${L('Carrega partida', 'Cargar partida')}</span></button>
    <button class="tbtn icon langb" data-t="lang" title="${L('Cambiar a español', 'Canviar a català')}" aria-label="${L('Cambiar a español', 'Canviar a català')}"><b>${L('ES', 'CA')}</b></button>
    ${fsBtn()}
    <button class="tbtn icon" data-t="a11y" title="${L('Accessibilitat', 'Accesibilidad')}" aria-label="${L('Accessibilitat', 'Accesibilidad')}">${ic('a11y')}</button>
    <button class="tbtn icon" data-t="sound" aria-pressed="${fx.sound.enabled()}" title="${L('So', 'Sonido')}" aria-label="${L('So', 'Sonido')}">${ic(fx.sound.enabled() ? 'sound' : 'mute')}</button>
    <button class="tbtn icon" data-t="exit" title="${L('Surt', 'Salir')}" aria-label="${L('Surt', 'Salir')}">${ic('exit')}</button>`;
  bindTools(); updateScore();
}
const fsOK = () => !!(document.fullscreenEnabled || document.webkitFullscreenEnabled);
const fsOn = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
const fsBtn = () => fsOK() ? `<button class="tbtn icon" data-t="fs" aria-pressed="${fsOn()}" title="${fsOn() ? L('Surt de la pantalla completa', 'Sal de la pantalla completa') : L('Pantalla completa', 'Pantalla completa')}" aria-label="${L('Pantalla completa', 'Pantalla completa')}">${ic(fsOn() ? 'shrink' : 'expand')}</button>` : '';
export function toggleFullscreen() {
  const d = document, el = d.documentElement;
  try {
    const r = fsOn() ? (d.exitFullscreen || d.webkitExitFullscreen).call(d) : (el.requestFullscreen || el.webkitRequestFullscreen).call(el, { navigationUI: 'hide' });
    r?.catch?.(() => toast(L('Aquest navegador no permet la pantalla completa.', 'Este navegador no permite la pantalla completa.'), 'info'));
  } catch { toast(L('Aquest navegador no permet la pantalla completa.', 'Este navegador no permite la pantalla completa.'), 'info'); }
}
document.addEventListener('fullscreenchange', () => header());
document.addEventListener('webkitfullscreenchange', () => header());
function bindTools() {
  const tools = $('#tools');
  $$('.tbtn', tools).forEach(b => b.onclick = () => {
    const S = St.get();
    ({
      menu: () => { const o = tools.classList.toggle('open'); b.setAttribute('aria-expanded', o); },
      home: () => go({ screen: 'home' }), help: () => instructions(true), gloss: glossary, report: () => go({ screen: 'report' }),
      lang: () => setLang(LANG === 'es' ? 'ca' : 'es'), fs: toggleFullscreen, a11y: a11yModal, load: loadInside,
      sound: () => { fx.sound.toggle(); header(); },
      exit: () => { if (confirm(L('Vols sortir? La partida queda desada en aquest navegador.', '¿Quieres salir? La partida queda guardada en este navegador.'))) { St.logout(); try { sessionStorage.removeItem('desxifra-session'); } catch { /* */ } history.replaceState(null, ''); render(); } },
    })[b.dataset.t]?.();
    if (b.dataset.t !== 'menu') tools.classList.remove('open');
  });
}
addEventListener('desxifra:score', () => updateScore());
function updateScore() {
  const S = St.get(); if (!S) return;
  $('#score').innerHTML = `<span class="pts" title="${L('Punts', 'Puntos')}">${ic('star')} <b>${S.game.points}</b></span><span class="streak ${S.game.streak >= 3 ? 'hot' : ''}" title="${L('Encerts seguits a la primera', 'Aciertos seguidos a la primera')}">×${S.game.streak}</span>`;
  saveBar();
}

/* ================================================================ barra inferior: desa la partida */
const hhmm = t => new Date(t).toLocaleTimeString(locale(), { hour: '2-digit', minute: '2-digit' });
function saveBar() {
  const bar = $('#savebar'), S = St.get();
  if (!S) { bar.hidden = true; document.body.classList.remove('has-savebar'); return; }
  bar.hidden = false; document.body.classList.add('has-savebar');
  bar.innerHTML = `<button class="btn small" data-save>${ic('check')} ${L('Desa la partida', 'Guarda la partida')}</button>
    <button class="btn ghost small" data-export title="${L('Per continuar en un altre ordinador o mòbil', 'Para continuar en otro ordenador o móvil')}">${ic('download')} ${L('Descarrega-la', 'Descárgala')}</button>
    <button class="btn ghost small" data-load title="${L('Carrega una partida desada en un fitxer', 'Carga una partida guardada en un archivo')}">${ic('upload')} ${L('Carrega’n una', 'Carga una')}</button>
    <p class="small"><b>${L('Desada a les', 'Guardada a las')} ${hhmm(S.savedAt || Date.now())}</b><span class="savehint"> · ${L('En aquest navegador, torna a entrar amb el mateix correu. En un altre dispositiu, descarrega la partida i carrega-la a l’entrada.', 'En este navegador, vuelve a entrar con el mismo correo. En otro dispositivo, descarga la partida y cárgala en la entrada.')}</span></p>`;
  $('[data-save]', bar).onclick = () => {
    const ok = St.save() && St.stored(); saveBar();
    toast(ok ? `${ic('check')} ${L('Partida desada en aquest navegador. Pots tancar i continuar més tard.', 'Partida guardada en este navegador. Puedes cerrar y continuar más tarde.')}` : L("No s'ha pogut desar: el navegador no deixa guardar dades (mode privat?). Descarrega la partida.", 'No se ha podido guardar: el navegador no deja guardar datos (¿modo privado?). Descarga la partida.'), ok ? 'ok' : 'ko', 3200);
    fx.sound.play(ok ? 'bonus' : 'miss');
  };
  $('[data-export]', bar).onclick = exportGame;
  $('[data-load]', bar).onclick = loadInside;
}
/** Carregar una partida sense sortir: es llegeix el fitxer, es canvia a aquella partida i es torna a la ruta. */
function loadInside() {
  const cur = St.get();
  if (cur) St.save();
  importGame(r => {
    if (cur && r.email !== cur.email && !confirm(L(`El fitxer és la partida de ${r.email}. Vols continuar amb aquesta partida? (La de ${cur.email} queda desada en aquest navegador.)`, `El archivo es la partida de ${r.email}. ¿Quieres continuar con esta partida? (La de ${cur.email} queda guardada en este navegador.)`))) return;
    St.start(r.email, r.name);
    dispatchEvent(new CustomEvent('desxifra:login', { detail: r.email }));
    St.get().view = { screen: 'home' }; St.save();
    history.replaceState({ v: St.get().view }, '');
    render(true); window.scrollTo(0, 0);
    toast(`${ic('check')} ${L(`Partida carregada: ${esc(St.get().name)} · ${St.get().game.points} punts. Continua on ho vas deixar.`, `Partida cargada: ${esc(St.get().name)} · ${St.get().game.points} puntos. Continúa donde lo dejaste.`)}`, 'ok', 5000);
  }, { inside: true });
}
function exportGame() {
  const f = St.exportFile(); if (!f) return;
  const d = new Date(), p = n => String(n).padStart(2, '0');
  const name = `${L('Desxifra', 'Descifra')}_${f.email.split('@')[0]}_${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}.desxifra.json`;
  const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([JSON.stringify(f)], { type: 'application/json' })); a.download = name; document.body.append(a); a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  toast(`${ic('check')} ${L(`Partida descarregada (${name}). A l'altre dispositiu, prem «Carrega una partida» a l'entrada.`, `Partida descargada (${name}). En el otro dispositivo, pulsa «Cargar una partida» en la entrada.`)}`, 'ok', 6000);
}
function importGame(onDone, { inside = false } = {}) {
  const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json';
  inp.onchange = async () => {
    const file = inp.files?.[0]; if (!file) return;
    let obj; try { obj = JSON.parse(await file.text()); } catch { obj = null; }
    let r = St.readFile(obj);
    if (!r.ok && r.why === 'newer' && confirm(L(`En aquest navegador ja hi ha una partida més recent de ${r.email}. La vols substituir per la del fitxer?`, `En este navegador ya hay una partida más reciente de ${r.email}. ¿Quieres sustituirla por la del archivo?`))) r = St.readFile(obj, { force: true });
    if (!r.ok) { if (r.why !== 'newer') toast(r.why === 'sig' ? L("El fitxer s'ha modificat i no es pot carregar.", 'El archivo se ha modificado y no se puede cargar.') : L('Aquest fitxer no és una partida de Desxifra.', 'Este archivo no es una partida de Descifra.'), 'ko', 4000); return; }
    if (!inside) toast(`${ic('check')} ${L(`Partida de ${r.email} carregada. Escriu la contrasenya i entra.`, `Partida de ${r.email} cargada. Escribe la contraseña y entra.`)}`, 'ok', 4500);
    onDone?.(r);
  };
  inp.click();
}

/* ================================================================ entrada */
function login() {
  document.body.dataset.screen = 'login'; header();
  const hero = W('des|xi|fra', 'prs', 'des|ci|fra');
  app.innerHTML = `
  <section class="login">
    <div class="loginart">
      <div class="logos"><img src="./assets/img/logo/isvh-blanc.png" alt="Institut d’FP Sanitària Vall d’Hebron"><img src="./assets/img/logo/ceb-blanc.png" alt="Consorci d’Educació de Barcelona"></div>
      <div class="herowrap"><p class="heroeyebrow">${COURSE.ra()}</p>
        <h1 class="heroword">${dissect(hero, { size: 'hero', split: false })}</h1>
        <p class="herolead">${L('Repassa la terminologia mèdica peça a peça: sufixos, prefixos i arrels. I després, a la farmàcia, explica-ho als pacients.', 'Repasa la terminología médica pieza a pieza: sufijos, prefijos y raíces. Y después, en la farmacia, explícaselo a los pacientes.')}</p>
        <div class="legend">${['p', 'r', 's'].map(k => `<span class="lg k-${k}"><i></i>${tx(KINDS[k])}</span>`).join('')}</div>
        <p class="course small">${COURSE.module()} · ${COURSE.cycle()} · ${COURSE.group}</p></div>
    </div>
    <form id="login" class="card" novalidate>
      <h2>${L('Entra', 'Entra')}</h2>
      <fieldset class="langpick"><legend>${L('Idioma', 'Idioma')}</legend>
        <label><input type="radio" name="lang" value="ca" ${LANG === 'ca' ? 'checked' : ''}><span>Català</span></label>
        <label><input type="radio" name="lang" value="es" ${LANG === 'es' ? 'checked' : ''}><span>Español</span></label></fieldset>
      <label class="field">${L('Nom i cognoms', 'Nombre y apellidos')}<input name="name" autocomplete="name" required></label>
      <label class="field">${L('Correu del centre', 'Correo del centro')}<input name="email" type="email" autocomplete="email" placeholder="nom.cognom@isvh.cat" required></label>
      <label class="field">${L('Contrasenya de classe', 'Contraseña de clase')}<input name="password" type="password" autocomplete="current-password" required></label>
      <div class="fb ok" id="resume" hidden></div>
      <div class="fb ko" id="fb" hidden></div>
      <button class="btn big" type="submit">${ic('play')} ${L('Comença', 'Empieza')}</button>
      <div class="row between tight"><button type="button" class="linkbtn" data-import>${ic('upload')} ${L('Carrega una partida', 'Cargar una partida')}</button>
        <button type="button" class="linkbtn" data-a11y>${ic('a11y')} ${L('Accessibilitat', 'Accesibilidad')}</button>
        ${fsOK() ? `<button type="button" class="linkbtn" data-fsbtn>${ic('expand')} ${L('Pantalla completa', 'Pantalla completa')}</button>` : ''}</div>
      <p class="muted small">${L('La partida es desa sola en aquest navegador. Per continuar en un altre dispositiu, descarrega-la i carrega-la aquí.', 'La partida se guarda sola en este navegador. Para continuar en otro dispositivo, descárgala y cárgala aquí.')}</p>
      ${authorLine()}
    </form>
  </section>`;
  const last = St.lastUser(); if (last) $('[name=email]').value = last;
  const resume = () => {
    const sm = St.summary(String($('[name=email]').value).trim().toLowerCase()), box = $('#resume');
    box.hidden = !sm;
    if (sm?.name && !$('[name=name]').value.trim()) $('[name=name]').value = sm.name;
    if (sm) box.innerHTML = `${ic('check')}<span>${L('Hi ha una partida desada', 'Hay una partida guardada')}: ${sm.points} ${L('punts', 'puntos')} · ${sm.phases}/3 ${L('fases', 'fases')} · ${sm.cases}/5 ${L('pacients', 'pacientes')} · ${new Date(sm.savedAt).toLocaleString(locale(), { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}. ${L('Continuaràs on ho vas deixar.', 'Continuarás donde lo dejaste.')}</span>`;
  };
  $('[name=email]').addEventListener('input', resume); resume();
  $$('[name=lang]').forEach(r => r.onchange = () => {
    const f = new FormData($('#login')); try { sessionStorage.setItem('dx-login', JSON.stringify({ name: f.get('name'), email: f.get('email') })); } catch { /* */ }
    setLang(r.value);
  });
  try { const keep = JSON.parse(sessionStorage.getItem('dx-login') || 'null'); if (keep) { $('[name=name]').value = keep.name || ''; if (keep.email) $('[name=email]').value = keep.email; sessionStorage.removeItem('dx-login'); resume(); } } catch { /* */ }
  $('[data-a11y]').onclick = a11yModal;
  $('#login [data-fsbtn]')?.addEventListener('click', toggleFullscreen);
  $('[data-import]').onclick = () => importGame(r => { $('[name=email]').value = r.email; if (r.name) $('[name=name]').value = r.name; resume(); $('[name=password]').focus(); });
  $('#login').onsubmit = e => {
    e.preventDefault();
    const f = new FormData(e.target), fail = m => { const fb = $('#fb'); fb.hidden = false; fb.innerHTML = `${ic('x')}<span>${m}</span>`; fx.shake($('#login')); fx.sound.play('miss'); };
    const email = String(f.get('email')).trim().toLowerCase(), name = String(f.get('name')).trim();
    if (!name) return fail(L('Escriu el teu nom i cognoms.', 'Escribe tu nombre y apellidos.'));
    if (!EMAIL_RE.test(email)) return fail(L('Fes servir el correu del centre (@isvh.cat).', 'Usa el correo del centro (@isvh.cat).'));
    if (f.get('password') !== PASSWORD) return fail(L('La contrasenya no és correcta. Demana-la al professor.', 'La contraseña no es correcta. Pídesela al profesor.'));
    St.start(email, name); fx.sound.play('level'); dispatchEvent(new CustomEvent('desxifra:login', { detail: email }));
    history.replaceState({ v: St.get().view }, '');
    render(true);
    if (!St.get().seen.instructions) instructions();
  };
}

/* ================================================================ ruta */
function home() {
  const S = St.get(), list = stops(S), g = grade(S), cs = consultStats(S);
  const next = list.find(s => s.open && !s.done);
  const allDone = list.every(s => s.done);
  app.innerHTML = `
  <section class="screen home">
    <div class="hello"><div><p class="muted">${L('Hola', 'Hola')}, ${esc(S.name.split(' ')[0])}</p>
      <h1>${allDone ? L('Ruta completada. Desa l’informe en PDF.', 'Ruta completada. Guarda el informe en PDF.') : L('La teva ruta de repàs', 'Tu ruta de repaso')}</h1>
      <p>${L('Cada parada s’obre quan acabes l’anterior. La partida es desa sola.', 'Cada parada se abre cuando terminas la anterior. La partida se guarda sola.')}</p></div>
      <div class="hellostats"><div><b>${fmt1(g.final)}</b><span>${L('nota provisional', 'nota provisional')}</span></div><div><b>${S.game.points}</b><span>${L('punts', 'puntos')}</span></div></div></div>
    <div class="gamefile"><span>${ic('upload')} ${L('Vens d’un altre ordinador o mòbil?', '¿Vienes de otro ordenador o móvil?')}</span>
      <button class="btn ghost small" data-loadgame>${ic('upload')} ${L('Carrega una partida', 'Carga una partida')}</button>
      <button class="btn ghost small" data-savegame>${ic('download')} ${L('Descarrega la partida', 'Descarga la partida')}</button></div>
    <ol class="route">${list.map(s => {
      const state = s.done ? 'done' : s.open ? 'open' : 'locked';
      const prog = s.stats ? `<div class="sprog"><i style="--w:${Math.round(s.stats.done / s.stats.total * 100)}%"></i><span>${s.stats.done}/${s.stats.total} ${L('exercicis', 'ejercicios')}</span>${s.done ? Phase.starRow(stars(s.stats.acc)) : ''}</div>`
        : s.id === 'consult' ? `<div class="sprog"><i style="--w:${Math.round(cs.done / cs.total * 100)}%"></i><span>${cs.done}/${cs.total} ${L('pacients', 'pacientes')}</span></div>` : '';
      return `<li class="stopcard ${state} ${next === s ? 'next' : ''}" style="--pc:${s.color}">
        <span class="stopn">${s.done ? ic('check') : s.open ? s.n : ic('lock')}</span>
        <div class="stopbody"><h2>${esc(s.name)}</h2><p>${esc(s.blurb)}</p>${s.kind ? `<p class="small">${piece(s.kind === 's' ? '-itis' : s.kind === 'p' ? 'taqui-' : 'hepat/o', s.kind)} …</p>` : ''}${prog}</div>
        <button class="btn ${next === s ? 'big' : 'ghost'}" data-s="${s.id}" ${s.open ? '' : `disabled aria-disabled="true" title="${L('Acaba la parada anterior', 'Termina la parada anterior')}"`}>${s.done ? L('Repassa', 'Repasa') : next === s ? L('Comença', 'Empieza') : s.open ? L('Continua', 'Continúa') : L('Tancada', 'Cerrada')}</button>
      </li>`;
    }).join('')}
      <li class="stopcard report ${allDone ? 'next' : ''}" style="--pc:var(--suf)"><span class="stopn">${ic('pdf')}</span><div class="stopbody"><h2>${L('Informe i lliurament', 'Informe y entrega')}</h2><p>${L('Nota, estadístiques, termes per repassar i recomanacions. Desa’l en PDF i lliura’l a Classroom.', 'Nota, estadísticas, términos para repasar y recomendaciones. Guárdalo en PDF y entrégalo en Classroom.')}</p></div>
        <button class="btn ${allDone ? 'big' : 'ghost'}" data-s="report">${ic('pdf')} ${L('Obre l’informe', 'Abre el informe')}</button></li></ol>
  </section>`;
  $('[data-loadgame]', app).onclick = loadInside;
  $('[data-savegame]', app).onclick = exportGame;
  $$('[data-s]', app).forEach(b => b.onclick = () => {
    if (b.dataset.s === 'report') return go({ screen: 'report' });
    const s = list.find(x => x.id === b.dataset.s); if (!s?.open) return;
    if (s.done && s.view.screen === 'phase') { const st = St.phase(s.id); st.step = 'done'; }
    go(s.view);
  });
}

/* ================================================================ instruccions pas a pas */
function instructions(force = false) {
  const S = St.get();
  const pages = [
    [L('Benvinguda', 'Bienvenida'), `<p>${L('Avui repasses com es <b>desxifren</b> els termes mèdics del RA3. Cada paraula és un trencaclosques de peces:', 'Hoy repasas cómo se <b>descifran</b> los términos médicos del RA3. Cada palabra es un rompecabezas de piezas:')}</p>
      <div class="instrdemo">${dissect(W('taqui|càrdia', 'pr', 'taqui|cardia'), { size: 'lg' })}</div>
      <div class="legend">${['p', 'r', 's'].map(k => `<span class="lg k-${k}"><i></i>${tx(KINDS[k])}</span>`).join('')}</div><p>${L('Els colors sempre volen dir el mateix.', 'Los colores siempre significan lo mismo.')}</p>`],
    [L('La ruta', 'La ruta'), `<ol class="flow"><li>${ic('spark')} <b>${L('Fonaments', 'Fundamentos')}</b>: ${L('què és cada peça.', 'qué es cada pieza.')}</li><li>${ic('star')} <b>${L('Sufixos', 'Sufijos')}</b> → <b>${L('Prefixos', 'Prefijos')}</b> → <b>${L('Arrels', 'Raíces')}</b>: ${L('una fase darrere l’altra.', 'una fase detrás de otra.')}</li><li>${ic('cross')} <b>${L('Consulta a la farmàcia', 'Consulta en la farmacia')}</b>: ${L('s’obre quan acabes les tres fases.', 'se abre cuando terminas las tres fases.')}</li><li>${ic('pdf')} <b>${L('Informe', 'Informe')}</b>: ${L('el desaràs en PDF.', 'lo guardarás en PDF.')}</li></ol>`],
    [L('Cada fase', 'Cada fase'), `<ol class="flow"><li>${ic('card')} <b>${L('Fitxa', 'Ficha')}</b>: ${L('5 termes amb imatge. Intenta recordar què volen dir abans de girar cada targeta.', '5 términos con imagen. Intenta recordar qué significan antes de girar cada tarjeta.')}</li><li>${ic('bulb')} <b>${L('Truc', 'Truco')}</b> ${L('per memoritzar-los.', 'para memorizarlos.')}</li><li>${ic('list')} <b>${L('15 exercicis', '15 ejercicios')}</b>: ${L('7 de termes generals i 8 per aparells i sistemes. Tens 2 intents per exercici.', '7 de términos generales y 8 por aparatos y sistemas. Tienes 2 intentos por ejercicio.')}</li></ol><p class="note">${ic('book')} ${L('Durant els exercicis, la fitxa i el glossari es tanquen: respon de memòria.', 'Durante los ejercicios, la ficha y el glosario se cierran: responde de memoria.')}</p>`],
    [L('La consulta', 'La consulta'), `<p>${L('Arriben 5 pacients amb un full del CAP. Et pregunten «què tinc?».', 'Llegan 5 pacientes con una hoja del CAP. Te preguntan «¿qué tengo?».')}</p><ol class="flow"><li>${ic('card')} ${L('Llegeix el diagnòstic.', 'Lee el diagnóstico.')}</li><li>${ic('chat')} ${L('Explica-li’l amb paraules planeres al quadre de resposta.', 'Explícaselo con palabras sencillas en el cuadro de respuesta.')}</li><li>${ic('check')} ${L('Si t’entén, et dona la recepta; si no, et demana que ho revisis.', 'Si te entiende, te da la receta; si no, te pide que lo revises.')}</li><li>${ic('pill')} ${L('Agafa el medicament correcte i lliura’l.', 'Coge el medicamento correcto y entrégalo.')}</li></ol><p class="note">${ic('help')} ${L('El botó Ajuda dona una pista però resta 5 punts.', 'El botón Ayuda da una pista pero resta 5 puntos.')}</p>`],
    [L('Punts i nota', 'Puntos y nota'), `<table class="mini"><tr><td>${L('Encert a la primera', 'Acierto a la primera')}</td><td><b>+10</b></td></tr><tr><td>${L('Encert a la segona', 'Acierto a la segunda')}</td><td><b>+5</b></td></tr><tr><td>${L('Error', 'Error')}</td><td><b>−3</b></td></tr><tr><td>${L('Pista o ajuda', 'Pista o ayuda')}</td><td><b>−5</b></td></tr><tr><td>${L('3 encerts seguits a la primera', '3 aciertos seguidos a la primera')}</td><td><b>+15</b></td></tr></table>
      <p>${L('La <b>nota</b> (1–10) compta les tres fases (70 %) i la consulta (30 %).', 'La <b>nota</b> (1–10) cuenta las tres fases (70 %) y la consulta (30 %).')}</p>`],
    [L('Desa i lliura', 'Guarda y entrega'), `<ol class="flow"><li>${ic('check')} ${L('La partida es desa sola. També tens el botó <b>Desa la partida</b> a baix.', 'La partida se guarda sola. También tienes el botón <b>Guarda la partida</b> abajo.')}</li><li>${ic('download')} ${L('Per canviar d’ordinador, <b>descarrega la partida</b> i carrega-la a l’entrada.', 'Para cambiar de ordenador, <b>descarga la partida</b> y cárgala en la entrada.')}</li><li>${ic('pdf')} ${L('Al final, obre l’<b>Informe</b> → <b>Desa en PDF</b> → tria «Desa com a PDF».', 'Al final, abre el <b>Informe</b> → <b>Guardar en PDF</b> → elige «Guardar como PDF».')}</li><li>${ic('upload')} ${L('Puja el PDF a la tasca de <b>Google Classroom</b>.', 'Sube el PDF a la tarea de <b>Google Classroom</b>.')}</li></ol>`],
  ];
  let i = 0;
  const { el, close } = modal(`<div class="envelope"><div class="envhead"><span class="muted small">${L('Instruccions', 'Instrucciones')} · <b data-pg></b></span><h2></h2></div><div class="envbody"></div>
    <div class="row between"><div class="dots">${pages.map(() => '<i></i>').join('')}</div><div class="row"><button class="btn ghost" data-prev aria-label="${L('Anterior', 'Anterior')}">${ic('back')}</button><button class="btn" data-next></button></div></div></div>`,
    { cls: 'wide', label: L('Instruccions', 'Instrucciones'), onClose: () => { if (S) { S.seen.instructions = true; St.save(); } } });
  const show = () => {
    $('.envhead h2', el).textContent = pages[i][0]; $('.envbody', el).innerHTML = pages[i][1]; $('[data-pg]', el).textContent = `${i + 1}/${pages.length}`;
    $$('.dots i', el).forEach((d, k) => d.classList.toggle('on', k === i));
    $('[data-prev]', el).disabled = i === 0;
    $('[data-next]', el).innerHTML = i === pages.length - 1 ? `${ic('check')} ${L('Som-hi!', '¡Vamos!')}` : `${L('Següent', 'Siguiente')} ${ic('arrow')}`;
  };
  $('[data-prev]', el).onclick = () => { i--; show(); };
  $('[data-next]', el).onclick = () => { if (i === pages.length - 1) close(); else { i++; show(); fx.sound.play('open'); } };
  show();
}

/* ================================================================ glossari de peces */
function glossary() {
  if (!glossOK) { toast(L('Durant els exercicis el glossari es tanca: respon de memòria.', 'Durante los ejercicios el glosario se cierra: responde de memoria.'), 'info'); return; }
  const { el } = modal(`<h2>${ic('book')} ${L('Glossari de peces', 'Glosario de piezas')}</h2>
    <label class="field"><span class="sr">${L('Cerca', 'Busca')}</span><input type="search" placeholder="${L('Cerca una peça o un significat…', 'Busca una pieza o un significado…')}" autofocus></label>
    <div class="glist">${PHASES.map(ph => `<h3 style="color:${ph.color}">${esc(tx(ph.title))}</h3>${ph.table.map(g => g.rows.map(([a, b, c]) => `<div class="gitem" data-q="${esc((tx(a) + ' ' + tx(b) + ' ' + tx(c)).toLowerCase())}">${piece(tx(a), ph.kind)}<span>${esc(tx(b))}</span><em>${esc(tx(c))}</em></div>`).join('')).join('')}`).join('')}</div>`, { cls: 'wide', label: L('Glossari', 'Glosario') });
  $('input', el).oninput = e => { const q = e.target.value.toLowerCase().trim(); $$('.gitem', el).forEach(g => { g.hidden = q && !g.dataset.q.includes(q); }); };
}

/* ================================================================ accessibilitat */
function a11yModal() {
  const { el } = modal(A11y.panelHTML(), { label: L('Accessibilitat', 'Accesibilidad') });
  A11y.bindPanel(el, () => {});
}

/* ================================================================ inici */
$('.bname').textContent = L('Desxifra', 'Descifra');
// La sessió dura mentre la pestanya és oberta (recarregar no fa sortir); en un ordinador compartit, cada alumne entra amb el seu correu.
const SESSION = 'desxifra-session';
try { const em = sessionStorage.getItem(SESSION); if (em && St.load(em)) { St.start(em); history.replaceState({ v: St.get().view }, ''); } } catch { /* */ }
addEventListener('desxifra:login', e => { try { sessionStorage.setItem(SESSION, e.detail); } catch { /* */ } });
render();
