// Idioma de l'aplicació (català o castellà). Es tria a l'entrada i es desa en aquest navegador.
// L(ca, es) retorna el text en l'idioma actiu; tx({ca, es}) llegeix els textos bilingües de data/.
export const LANGS = ['ca', 'es'];
const KEY = 'desxifra-lang';

function read() {
  try {
    const q = new URLSearchParams(globalThis.location?.search || '').get('lang');
    if (LANGS.includes(q)) { localStorage.setItem(KEY, q); return q; }
    const s = globalThis.localStorage?.getItem(KEY);
    if (LANGS.includes(s)) return s;
  } catch { /* sense emmagatzematge (node, mode privat) */ }
  return null;
}
const chosen = read();
export const LANG = chosen || 'ca';
export const needsChoice = () => !chosen;
export const locale = () => (LANG === 'es' ? 'es-ES' : 'ca-ES');
export const L = (ca, es) => (LANG === 'es' && es != null ? es : ca);
/** Text bilingüe de les dades: { ca, es } → text de l'idioma actiu. */
export const tx = v => v == null ? '' : typeof v === 'string' ? v : (v[LANG] ?? v.ca);
export function setLang(l, reload = true) {
  try { localStorage.setItem(KEY, l); } catch { /* */ }
  if (reload) { const u = new URL(location.href); u.searchParams.delete('lang'); location.replace(u.toString()); }
}
if (globalThis.document) {
  document.documentElement.lang = LANG;
  document.title = L('Desxifra · Terminologia mèdica · RA3 La malaltia', 'Descifra · Terminología médica · RA3 La enfermedad');
}
