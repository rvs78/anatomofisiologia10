# Spec 001 · Desxifra (RA3 · terminologia sanitària)

Font de contingut: presentació «L'estudi de la malaltia · CFGM Farmàcia» (Drive `1N6Y_yDem6To47kYWMqEdg00acl112gm5`, diapositives 24–29 i 60–68) i «Activitat de reforç RA3» (pàg. 6).

## Requisits

| ID | Requisit | Acceptació |
| --- | --- | --- |
| REQ-01 | Entrada amb nom, correu `@isvh.cat`, contrasenya de classe, idioma (ca/es), logotips ISVH i Consorci, autor i correu | Errors explicats; idioma triat al mateix formulari |
| REQ-02 | Instruccions en 6 passos fins al PDF; es mostren en entrar per primer cop i des del menú | Modal amb punts de progrés |
| REQ-03 | Ruta amb 5 parades bloquejades en ordre | Una parada s'obre en acabar l'anterior |
| REQ-04 | Fonaments: arrel/prefix/sufix, càpsula de vídeo (ca/es), paraula de mostra que es desmunta | — |
| REQ-05 | Cada fase: fitxa (idea, taula completa, 5 termes amb imatge i exemple en targetes que es giren) i truc per memoritzar | 15 targetes amb imatge en total |
| REQ-06 | 15 exercicis per fase: 7 generals + 8 per aparells i sistemes; motors test, test amb imatge, V/F, relacionar, classificar, construir amb peces, escriure | `tests/check.mjs` compta 15 per fase i 2 blocs |
| REQ-07 | Puntuació: +10 encert a la primera, −3 error, −5 pista (NESE: 0), +15 cada 3 encerts seguits; cada error explica per què i es torna a provar (màx. 2 intents, després es mostra la solució) | — |
| REQ-08 | Consulta: 5 pacients amb full de diagnòstic i pla de medicació simulats; quadre de notificació per respondre; taula de criteris d'aproximació (grups de paraules clau) → correcte / a prop / incorrecte; botó d'ajuda que resta 5 punts; en encertar, recepta → triar medicament → mà en primera persona que el lliura | — |
| REQ-09 | Informe A4: capçalera del centre, nota, rúbrica (AE/AN/AS/NA), estadístiques per fase, bloc, aparell i cas, termes a repassar, recomanacions, respostes escrites, adaptacions actives; «Desa en PDF» | Impressió en una sola columna |
| REQ-10 | Desar la partida (automàtic, botó, fitxer signat per canviar de dispositiu) | Recuperació a l'entrada |
| REQ-11 | Pantalla completa, botó enrere del navegador, adaptable (mòbil, portàtil, ordinador, pissarra) | Playwright escriptori i mòbil |
| REQ-12 | Accessibilitat i NESE (lletra, contrast, espai, dislèxia, sense animacions, lectura en veu alta, NESE) | Es reflecteix a l'informe |
| REQ-13 | Tot text en català i castellà | `tests/check.mjs` comprova la paritat |

## Nota

Nota (1–10) = 1 + 9 × (0,70 · encert a les fases + 0,30 · encert a la consulta). Encert = encerts ÷ (encerts + errors + ½ pistes).

Rúbrica: C1 Sufixos · C2 Prefixos · C3 Arrels · C4 Explicar el terme al pacient · C5 Lectura de la recepta i dispensació. AE ≥ 90 % · AN 75–89 % · AS 50–74 % · NA < 50 %.
