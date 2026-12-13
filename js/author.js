// Autoria i centre (pantalla d'entrada, informe i peu).
import { L } from './i18n.js';

export const AUTHOR = { name: 'Rubén Vallejo Sáez', school: 'ISVH', email: 'ruben.vallejo@isvh.cat' };
export const COURSE = {
  module: () => L('MP0061 Anatomofisiologia i Patologia Bàsiques', 'MP0061 Anatomofisiología y Patología Básicas'),
  cycle: () => L('CFGM Farmàcia i Parafarmàcia', 'CFGM Farmacia y Parafarmacia'),
  group: 'FAR 1L', ra: () => L('RA3 · La malaltia · 3.6 Terminologia sanitària', 'RA3 · La enfermedad · 3.6 Terminología sanitaria'),
  school: 'Institut d’FP Sanitària Vall d’Hebron',
};
export function authorLine() {
  return `<p class="author small">${L('Aplicació creada per', 'Aplicación creada por')} <b>${AUTHOR.name}</b> · ${COURSE.school} (${AUTHOR.school}) · <a href="mailto:${AUTHOR.email}">${AUTHOR.email}</a></p>`;
}
