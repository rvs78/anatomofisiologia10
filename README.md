# Desxifra · Terminologia mèdica · RA3 La malaltia

Activitat de **repàs amb bastida i progressiva** de la terminologia sanitària del RA3 «La malaltia» (apartat 3.6, presentació «L'estudi de la malaltia», diapositives 24–29 i 60–68) per al CFGM de Farmàcia i Parafarmàcia (MP0061, grup FAR 1L, ISVH · Institut d'FP Sanitària Vall d'Hebron).

**Autor:** Rubén Vallejo Sáez · ISVH · ruben.vallejo@isvh.cat

**Accés:** https://rvs78.github.io/anatomofisiologia10/ · correu `@isvh.cat` + contrasenya de classe (la de les apps de FAR: `alumnesfar`, es canvia a `js/app.js`). Català o castellà a l'entrada. Funciona en ordinador, portàtil, tauleta, mòbil i pissarra digital (pantalla completa).

## Recorregut

| Parada | Contingut |
| --- | --- |
| 0 · Fonaments | Arrel, prefix i sufix; paraula que es desmunta (gastr·o·enter·itis); càpsula de vídeo de 45 s (ca/es); els 5 passos per desxifrar |
| 1 · Sufixos | Fitxa (5 termes habituals amb imatge mèdica en targetes per recordar abans de girar + taula completa) → truc per memoritzar → 15 exercicis |
| 2 · Prefixos | Igual |
| 3 · Arrels | Igual; els últims exercicis combinen les tres peces |
| 4 · Consulta a la farmàcia | 5 pacients (Marc, Laia, Jordi, Antoni, Montserrat) amb full de diagnòstic i pla de medicació **simulats**: gastroenteritis, rinitis amb rinorrea, cervicàlgia, hiperglucèmia, osteoporosi |
| Informe | PDF per lliurar a Google Classroom |

Cada parada s'obre quan s'acaba l'anterior. Cada fase té **7 exercicis de termes generals + 8 per aparells i sistemes** (digestiu, respiratori, circulatori, urinari, locomotor, sentits i pell), amb sis motors: test (amb imatge o sense), vertader/fals, relacionar, classificar (toc-toc o arrossegar), construir el terme amb peces i escriure'l. Dos intents per exercici; després es mostra la solució explicada. Durant els exercicis la fitxa i el glossari es tanquen (pràctica de recuperació).

**Consulta:** el pacient pregunta «què tinc?»; l'alumne respon al quadre de notificació. Una **taula de criteris d'aproximació** (grups de paraules clau per a cada peça del terme, en català i castellà, sense accents) decideix: correcte → el pacient dona les gràcies i la recepta; a prop → el pacient diu quina peça no entén; incorrecte → «no és correcte, revisa-ho»; trampes (p. ex. «sang» a la rinorrea) → el pacient corregeix la confusió. Botó **Ajuda** (−5). Després, l'alumne tria la capsa correcta del prestatge (principi actiu i nom comercial a Espanya) i la **mà en primera persona** la lliura al taulell. Al cap de 3 intents es pot veure la resposta model (el cas no puntua).

## Avaluació

- **Punts** (motivació): +10 a la primera · +5 a la segona · −3 error · −5 pista o ajuda · +15 cada 3 encerts seguits · consulta +20.
- **Nota (1–10)** = 1 + 9 × (0,70 · fases + 0,30 · consulta). Exercici: 1 a la primera, 0,5 a la segona, 0 amb solució; cada pista −0,25. Consulta: 75 % explicació + 25 % recepta.
- **Rúbrica** AE/AN/AS/NA: C1 Sufixos · C2 Prefixos · C3 Arrels · C4 Explicar el terme al pacient · C5 Lectura de la recepta.
- **Informe A4** amb els logotips del centre: nota, rúbrica, estadístiques per fase, bloc, aparell i pacient, respostes escrites, termes per repassar, recomanacions d'estudi personalitzades i quadres de signatura.
- **Descarrega el PDF**: genera i baixa directament `Desxifra_Informe_<nom>.pdf` (A4, 3 pàgines, peu amb número de pàgina), igual des d'ordinador que des de mòbil. Llibreria local `vendor/html2pdf.bundle.min.js` (html2pdf.js 0.10.3, MIT). Alternativa: **Imprimeix** → «Desa com a PDF».

## Desar i continuar

La partida es desa sola al navegador (una clau per correu) i amb el botó **Desa la partida**. Recarregar no fa sortir (la sessió dura mentre la pestanya és oberta). **Descarrega-la** baixa un fitxer `.desxifra.json` signat per continuar en un altre dispositiu. **Carrega una partida** és a l'entrada, a la ruta (inici), a la barra inferior i al menú de la capçalera. El botó enrere del navegador navega per les pantalles.

## Accessibilitat i NESE

Lletra gran o molt gran, contrast alt, més espai, **lletra per a dislèxia** (Atkinson Hyperlegible), sense animacions, lectura en veu alta i **mode NESE** (pistes sense penalització, una opció incorrecta menys i, a la consulta, n'hi ha prou amb la idea principal). Les adaptacions surten a l'informe.

## Mitjans

- Tipografia: Bricolage Grotesque (títols i termes) + Lexend (text), totes dues OFL i allotjades al repo.
- 15 il·lustracions mèdiques realistes i la mà al taulell: OpenRouter · `google/gemini-3.1-flash-image` (sense text; els rètols són HTML).
- Pacients: escenes de «Farmàcia de guàrdia» (`anatomofisiologia05`).
- Càpsula: Remotion (`video/remotion`, `sh video/remotion/render.sh`).
- Logotips: capçalera del model d'examen MOD01 del centre.

## Desenvolupament

```bash
python3 -m http.server 8777               # http://localhost:8777
node tests/check.mjs                      # 15 exercicis × 3 fases, paritat ca/es, imatges, criteris de la consulta, nota
python3 tests/e2e.py http://localhost:8777/ shots            # partida completa + informe PDF
python3 tests/pdf_load.py http://localhost:8777/ partida.json out   # carregar partida (ruta, barra, menú) + descàrrega del PDF
MOBILE=1 LANG_APP=es python3 tests/e2e.py http://localhost:8777/ shots-m
```

Especificació (spec-driven): `PRODUCT.md`, `DESIGN.md`, `specs/001-desxifra/`. Publicació: GitHub Pages des de `main` (arrel). Sense dependències ni compilació.
