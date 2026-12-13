// Consulta a la farmàcia: 5 pacients (imatges reutilitzades de «Farmàcia de guàrdia», anatomofisiologia05).
// Cada pacient porta un full de diagnòstic i pla de medicació SIMULAT (finalitat docent, sense validesa) i pregunta què té.
// La resposta de l'alumne es valora amb una taula de criteris d'aproximació: grups de paraules clau (arrels normalitzades,
// sense accents). Tots els grups = correcte · alguns = a prop · cap = incorrecte. Les trampes són confusions habituals.
import { t, W } from './content.js';

/** Medicaments que surten al prestatge (principi actiu, dosi, nom comercial a Espanya, forma, color de la capsa). */
export const MEDS = {
  sro: { pa: t('Sals de rehidratació oral', 'Sales de rehidratación oral'), dose: t('sobres per a 1 L', 'sobres para 1 L'), brand: 'Sueroral', color: '#1f7a8c' },
  lora: { pa: t('Loratadina'), dose: t('10 mg · 20 comprimits', '10 mg · 20 comprimidos'), brand: 'Clarityne', color: '#2f6fd1' },
  ibu: { pa: t('Ibuprofèn', 'Ibuprofeno'), dose: t('600 mg · 40 comprimits', '600 mg · 40 comprimidos'), brand: 'Ibuprofeno EFG', color: '#d9480f' },
  met: { pa: t('Metformina'), dose: t('850 mg · 50 comprimits', '850 mg · 50 comprimidos'), brand: 'Dianben', color: '#5b3fd1' },
  ale: { pa: t('Àcid alendrònic', 'Ácido alendrónico'), dose: t('70 mg · 4 comprimits setmanals', '70 mg · 4 comprimidos semanales'), brand: 'Fosamax Semanal', color: '#8a5a00' },
  ome: { pa: t('Omeprazol'), dose: t('20 mg · 28 càpsules', '20 mg · 28 cápsulas'), brand: 'Omeprazol EFG', color: '#7a2a8a' },
  para: { pa: t('Paracetamol'), dose: t('1 g · 40 comprimits', '1 g · 40 comprimidos'), brand: 'Paracetamol EFG', color: '#3a7d44' },
  ena: { pa: t('Enalapril'), dose: t('10 mg · 28 comprimits', '10 mg · 28 comprimidos'), brand: 'Renitec', color: '#b42318' },
};

const WRONG = t("Mmm… no, crec que això no és el que m'ha dit la doctora. Ho tornes a revisar, si us plau?", 'Mmm… no, creo que esto no es lo que me ha dicho la doctora. ¿Lo vuelves a revisar, por favor?');
const NEAR = t('Vaja, alguna cosa no em quadra.', 'Vaya, algo no me cuadra.');
const SHORT = t("Perdona, no t'he entès. M'ho pots explicar amb una frase?", 'Perdona, no te he entendido. ¿Me lo puedes explicar con una frase?');
export const REPLIES = { WRONG, NEAR, SHORT };

export const CASES = [
  {
    id: 'marc', name: 'Marc', age: 23, img: 'pacients/marc.webp',
    greet: t('Bon dia… Fa dos dies que tinc vòmits i diarrea i em fa mal la panxa. Vinc del CAP.', 'Buenos días… Hace dos días que tengo vómitos y diarrea y me duele la barriga. Vengo del CAP.'),
    ask: t('La metgessa ha escrit «gastroenteritis aguda». Què vol dir? Què tinc?', 'La médica ha escrito «gastroenteritis aguda». ¿Qué significa? ¿Qué tengo?'),
    term: W('gastr|o|enter|itis', 'rlrs'), diag: t('Gastroenteritis aguda'), code: 'A09',
    obs: t('Vòmits i diarrea de 48 h. Sense febre alta. Bona tolerància a líquids en petites quantitats.', 'Vómitos y diarrea de 48 h. Sin fiebre alta. Buena tolerancia a líquidos en pequeñas cantidades.'),
    rx: { med: 'sro', pauta: t("Dissoldre 1 sobre en 1 L d'aigua. Beure a glops petits després de cada deposició. 2 dies.", 'Disolver 1 sobre en 1 L de agua. Beber a sorbos pequeños después de cada deposición. 2 días.') },
    shelf: ['sro', 'ome', 'ibu'],
    groups: [
      { label: t('inflamació (-itis)', 'inflamación (-itis)'), any: ['inflam', 'irrita', 'inflad', 'hinchad'], miss: t("Però… què li passa al meu cos? Què vol dir el final, «-itis»?", 'Pero… ¿qué le pasa a mi cuerpo? ¿Qué significa el final, «-itis»?') },
      { label: t('estómac (gastr/o)', 'estómago (gastr/o)'), any: ['estomac', 'estomag', 'gastric'], miss: t('I on és el problema? Què vol dir «gastr»?', '¿Y dónde está el problema? ¿Qué significa «gastr»?') },
      { label: t('intestí (enter/o)', 'intestino (enter/o)'), any: ['intesti', 'budell', 'intestin', 'tripa'], miss: t('I «enter»? Només és l’estómac?', '¿Y «enter»? ¿Solo es el estómago?') },
    ],
    traps: [{ any: ['cancer', 'tumor'], say: t('Càncer?! No, no, la doctora no ha dit pas això. Torna-ho a mirar, si us plau…', '¿¡Cáncer!? No, no, la doctora no ha dicho eso. Vuelve a mirarlo, por favor…') }],
    hints: [t('Separa el terme en peces: gastr/o + enter/o + -itis.', 'Separa el término en piezas: gastr/o + enter/o + -itis.'), t('gastr/o = estómac; enter/o = intestí.', 'gastr/o = estómago; enter/o = intestino.'), t('-itis = inflamació.', '-itis = inflamación.')],
    model: t("Vol dir que tens l'estómac i l'intestí inflamats. Per això tens vòmits i diarrea.", 'Significa que tienes el estómago y el intestino inflamados. Por eso tienes vómitos y diarrea.'),
    thanks: t("Ah, ara ho entenc: tinc l'estómac i l'intestí inflamats. Moltes gràcies! Aquí tens la recepta.", 'Ah, ahora lo entiendo: tengo el estómago y el intestino inflamados. ¡Muchas gracias! Aquí tienes la receta.'),
    bye: t('Gràcies! Aniré bevent a glopets.', '¡Gracias! Iré bebiendo a sorbitos.'),
  },
  {
    id: 'laia', name: 'Laia', age: 24, img: 'pacients/laia.webp',
    greet: t("Hola! No paro d'esternudar i em raja el nas tot el dia. Em piquen fins i tot els ulls.", '¡Hola! No paro de estornudar y me gotea la nariz todo el día. Me pican hasta los ojos.'),
    ask: t('Al full posa «rinitis al·lèrgica amb rinorrea». Què em passa exactament?', 'En la hoja pone «rinitis alérgica con rinorrea». ¿Qué me pasa exactamente?'),
    term: W('rin|itis', 'rs'), diag: t('Rinitis al·lèrgica amb rinorrea', 'Rinitis alérgica con rinorrea'), code: 'J30.4',
    obs: t('Esternuts, rinorrea aquosa i picor ocular, de predomini primaveral. Sense febre.', 'Estornudos, rinorrea acuosa y picor ocular, de predominio primaveral. Sin fiebre.'),
    rx: { med: 'lora', pauta: t('1 comprimit cada 24 hores. 14 dies.', '1 comprimido cada 24 horas. 14 días.') },
    shelf: ['lora', 'para', 'ena'],
    groups: [
      { label: t('inflamació (-itis)', 'inflamación (-itis)'), any: ['inflam', 'irrita', 'inflad', 'hinchad'], miss: t('Però… què és la «-itis»?', 'Pero… ¿qué es la «-itis»?') },
      { label: t('nas (rin/o)', 'nariz (rin/o)'), any: ['\\bnas\\b', 'nasal', 'nariz', 'fosses', 'fosas'], miss: t('I on? Què vol dir «rin»?', '¿Y dónde? ¿Qué significa «rin»?') },
      { label: t('flux abundant (-rrea)', 'flujo abundante (-rrea)'), any: ['\\bmoc', 'mocs', 'mucosit', 'flux', 'flujo', 'liquid', 'raja', 'degot', 'gotea', 'goteo', 'secreci', 'aigua', 'agua', 'cau', 'cae'], miss: t('I la «rinorrea»? Què vol dir «-rrea»?', '¿Y la «rinorrea»? ¿Qué significa «-rrea»?') },
    ],
    traps: [{ any: ['sang', 'sangr', 'hemorr'], say: t('Sang? Però si no em surt sang del nas! Allò seria «-rràgia», no? Revisa-ho.', '¿Sangre? ¡Pero si no me sale sangre de la nariz! Eso sería «-rragia», ¿no? Revísalo.') }],
    hints: [t('Separa: rin/o + -itis, i rin/o + -rrea. rin/o vol dir nas.', 'Separa: rin/o + -itis, y rin/o + -rrea. rin/o significa nariz.'), t('-itis = inflamació.', '-itis = inflamación.'), t('-rrea = flux abundant (sense sang).', '-rrea = flujo abundante (sin sangre).')],
    model: t("Tens el nas inflamat per una al·lèrgia, i per això et raja molt de moc líquid (rinorrea).", 'Tienes la nariz inflamada por una alergia, y por eso te cae mucho moco líquido (rinorrea).'),
    thanks: t("Ara sí: el nas inflamat per l'al·lèrgia i per això em raja tant. Moltes gràcies! Té la recepta.", 'Ahora sí: la nariz inflamada por la alergia y por eso me gotea tanto. ¡Muchas gracias! Toma la receta.'),
    bye: t('Perfecte, un cada dia. Adéu!', 'Perfecto, uno cada día. ¡Adiós!'),
  },
  {
    id: 'jordi', name: 'Jordi', age: 38, img: 'pacients/jordi.webp',
    greet: t('Bona tarda. Des que vaig dormir malament em fa mal aquí darrere, i no puc girar bé el cap.', 'Buenas tardes. Desde que dormí mal me duele aquí detrás, y no puedo girar bien la cabeza.'),
    ask: t('El metge diu que és una «cervicàlgia». Què és això?', 'El médico dice que es una «cervicalgia». ¿Qué es eso?'),
    term: W('cervic|àlgia', 'rs', 'cervic|algia'), diag: t('Cervicàlgia mecànica', 'Cervicalgia mecánica'), code: 'M54.2',
    obs: t('Dolor cervical de 3 dies després d’una mala postura. Sense pèrdua de força ni formigueig als braços.', 'Dolor cervical de 3 días tras una mala postura. Sin pérdida de fuerza ni hormigueo en los brazos.'),
    rx: { med: 'ibu', pauta: t('1 comprimit cada 8 hores amb menjar. 5 dies.', '1 comprimido cada 8 horas con comida. 5 días.') },
    shelf: ['ibu', 'lora', 'ena'],
    groups: [
      { label: t('dolor (-àlgia)', 'dolor (-algia)'), any: ['dolor', '\\bmal\\b', 'duele', 'molesti', 'fa mal'], miss: t('I què em passa al coll? Què vol dir «-àlgia»?', '¿Y qué me pasa en el cuello? ¿Qué significa «-algia»?') },
      { label: t('coll (cervic/o)', 'cuello (cervic/o)'), any: ['\\bcoll\\b', 'cervical', 'clatell', 'cuello', 'nuca', 'cervicals', 'cervicales'], miss: t('I on? Què vol dir «cervic»?', '¿Y dónde? ¿Qué significa «cervic»?') },
    ],
    traps: [{ any: ['inflam', 'itis'], say: t('Inflamat? Jo creia que «-itis» era una altra cosa… aquí posa «-àlgia». Revisa-ho.', '¿Inflamado? Yo creía que «-itis» era otra cosa… aquí pone «-algia». Revísalo.') }],
    hints: [t('Separa: cervic/o + -àlgia.', 'Separa: cervic/o + -algia.'), t('cervic/o = coll (zona cervical).', 'cervic/o = cuello (zona cervical).'), t('-àlgia = dolor.', '-algia = dolor.')],
    model: t('Vol dir que tens dolor al coll, a la zona cervical.', 'Significa que tienes dolor en el cuello, en la zona cervical.'),
    thanks: t('Ah, dolor al coll! Doncs sí que és això. Gràcies, noi! Aquí tens la recepta.', '¡Ah, dolor en el cuello! Pues sí que es eso. ¡Gracias! Aquí tienes la receta.'),
    bye: t('Amb menjar, entesos. Gràcies!', 'Con comida, entendido. ¡Gracias!'),
  },
  {
    id: 'antoni', name: 'Antoni', age: 58, img: 'pacients/antoni.webp',
    greet: t('Mira què diu l’informe que tinc al mòbil, que jo no ho entenc gaire…', 'Mira lo que dice el informe que tengo en el móvil, que yo no lo entiendo mucho…'),
    ask: t('Posa «diabetis tipus 2 amb hiperglucèmia». Em pots explicar què és la «hiperglucèmia»?', 'Pone «diabetes tipo 2 con hiperglucemia». ¿Me puedes explicar qué es la «hiperglucemia»?'),
    term: W('hiper|gluc|èmia', 'prs', 'hiper|gluc|emia'), diag: t('Diabetis mellitus tipus 2 amb hiperglucèmia', 'Diabetes mellitus tipo 2 con hiperglucemia'), code: 'E11.65',
    obs: t('Glucèmia en dejú elevada en dues analítiques. Inicia tractament i dieta.', 'Glucemia en ayunas elevada en dos analíticas. Inicia tratamiento y dieta.'),
    rx: { med: 'met', pauta: t('1 comprimit cada 12 hores, amb l’esmorzar i el sopar. Tractament crònic.', '1 comprimido cada 12 horas, con el desayuno y la cena. Tratamiento crónico.') },
    shelf: ['met', 'ibu', 'ale'],
    groups: [
      { label: t('excés (hiper-)', 'exceso (hiper-)'), any: ['\\balt', 'elevad', 'excess', 'exceso', 'massa', 'demasiad', 'molt', 'mucho', 'mucha', 'augment', 'aument', 'per sobre', 'por encima', '\\bmes\\b', '\\bmas\\b'], miss: t('I com la tinc, la glucosa? Què vol dir «hiper-»?', '¿Y cómo la tengo, la glucosa? ¿Qué significa «hiper-»?') },
      { label: t('glucosa (gluc/o)', 'glucosa (gluc/o)'), any: ['glucos', 'sucre', 'azucar'], miss: t('Però de què en tinc massa? Què vol dir «gluc»?', '¿Pero de qué tengo demasiado? ¿Qué significa «gluc»?') },
      { label: t('a la sang (-èmia)', 'en la sangre (-emia)'), any: ['\\bsang', 'sangre', 'sanguin'], miss: t('I on la tinc alta? Què vol dir «-èmia»?', '¿Y dónde la tengo alta? ¿Qué significa «-emia»?') },
    ],
    traps: [{ any: ['orina'], say: t("A l'orina? Jo diria que «-èmia» no és això… Revisa-ho.", '¿En la orina? Yo diría que «-emia» no es eso… Revísalo.') }],
    hints: [t('Separa: hiper- + gluc/o + -èmia.', 'Separa: hiper- + gluc/o + -emia.'), t('hiper- = excés, per sobre del normal; gluc/o = glucosa (sucre).', 'hiper- = exceso, por encima de lo normal; gluc/o = glucosa (azúcar).'), t('-èmia = a la sang.', '-emia = en la sangre.')],
    model: t('Vol dir que tens la glucosa (el sucre) a la sang més alta del normal.', 'Significa que tienes la glucosa (el azúcar) en la sangre más alta de lo normal.'),
    thanks: t('Sucre alt a la sang… ara ho entenc. Gràcies per explicar-m’ho tan clar! Té la recepta.', 'Azúcar alto en la sangre… ahora lo entiendo. ¡Gracias por explicármelo tan claro! Toma la receta.'),
    bye: t('Amb l’esmorzar i el sopar. Gràcies!', 'Con el desayuno y la cena. ¡Gracias!'),
  },
  {
    id: 'montserrat', name: 'Montserrat', age: 72, img: 'pacients/montserrat.webp',
    greet: t('Bon dia, maca. Vinc de fer-me una prova dels ossos, una densitometria.', 'Buenos días. Vengo de hacerme una prueba de los huesos, una densitometría.'),
    ask: t('La doctora diu que tinc «osteoporosi». Què vol dir, això?', 'La doctora dice que tengo «osteoporosis». ¿Qué significa eso?'),
    term: W('oste|o|porosi', 'rlx', 'oste|o|porosis'), diag: t('Osteoporosi postmenopàusica', 'Osteoporosis posmenopáusica'), code: 'M81.0',
    obs: t('Densitometria amb pèrdua de massa òssia. Sense fractures. Dieta rica en calci i exercici suau.', 'Densitometría con pérdida de masa ósea. Sin fracturas. Dieta rica en calcio y ejercicio suave.'),
    rx: { med: 'ale', pauta: t('1 comprimit un cop per setmana, en dejú, amb un got ple d’aigua. No estirar-se en 30 minuts. Tractament crònic.', '1 comprimido una vez por semana, en ayunas, con un vaso lleno de agua. No tumbarse en 30 minutos. Tratamiento crónico.') },
    shelf: ['ale', 'met', 'ome'],
    groups: [
      { label: t('os (oste/o)', 'hueso (oste/o)'), any: ['\\bos\\b', '\\bossos\\b', 'ossi', 'hueso', 'osea', 'oseo', 'esquelet', 'esqueleto'], miss: t('I on és el problema? Què vol dir «oste»?', '¿Y dónde está el problema? ¿Qué significa «oste»?') },
      { label: t('porus, fràgil (porosi)', 'poros, frágil (porosis)'), any: ['poros', 'porus', 'forat', 'agujer', 'fragil', 'debil', 'perd', 'densitat', 'densidad', 'trenc', 'romp', 'fractur', 'menys massa', 'menos masa', 'buit', 'hueco'], miss: t('Però què els passa, als ossos? Què vol dir «porosi»?', 'Pero ¿qué les pasa a los huesos? ¿Qué significa «porosis»?') },
    ],
    traps: [{ any: ['inflam'], say: t('Inflamats? No, filla, no em fan mal ni estan inflats… Torna-ho a mirar.', '¿Inflamados? No, no me duelen ni están hinchados… Vuelve a mirarlo.') }],
    hints: [t('Separa: oste/o + porosi.', 'Separa: oste/o + porosis.'), t('oste/o = os.', 'oste/o = hueso.'), t('porosi ve de «porus»: l’os té més forats i és més fràgil.', 'porosis viene de «poro»: el hueso tiene más agujeros y es más frágil.')],
    model: t('Vol dir que els ossos s’han tornat més porosos i fràgils, i es poden trencar més fàcilment.', 'Significa que los huesos se han vuelto más porosos y frágiles, y se pueden romper más fácilmente.'),
    thanks: t('Ossos més fràgils… ara ho entenc, i tindré més cura. Moltes gràcies, maca. Aquí tens la recepta.', 'Huesos más frágiles… ahora lo entiendo, y tendré más cuidado. Muchas gracias. Aquí tienes la receta.'),
    bye: t('Un cop per setmana i dreta mitja hora. Entesos!', 'Una vez por semana y de pie media hora. ¡Entendido!'),
  },
];
