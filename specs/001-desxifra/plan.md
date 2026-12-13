# Pla tècnic · Spec 001

Web estàtica, mòduls ES, sense compilació. Estat a `localStorage` (`desxifra-v1:<correu>`); sessió per pestanya (`sessionStorage`).

```
index.html · styles.css
js/
  app.js       entrada, ruta, capçalera, instruccions, glossari, desar/descarregar, pantalla completa, historial, View Transitions
  phase.js     fonaments i fases: fitxa (targetes que es giren) → truc → 15 exercicis → resum
  engines.js   motors: mcq, tf, match, bins, build, type (ratolí, toc, arrossegar, teclat)
  consult.js   consulta: full de diagnòstic, quadre de notificació, taula de criteris (evaluate), recepta, prestatge, mà al taulell
  report.js    informe A4 i recomanacions d'estudi
  grading.js   puntuació per ítem, nota, rúbrica, estadístiques (pur)
  state.js     estat, punts, fitxer de partida signat
  ui.js        DOM, dissect() (paraula disseccionada), modal, normalització de text
  a11y.js      accessibilitat i NESE (heretat de la família + lletra per a dislèxia)
  fx.js        so i moviment (família Quest)
data/
  content.js   fonaments + 3 fases (taules, 5 termes clau, trucs, 15 exercicis)
  cases.js     5 pacients, medicaments i criteris d'aproximació
video/remotion càpsula «Fonaments» (ca/es)
tests/         check.mjs (dades i lògica) · e2e.py (Playwright, escriptori i mòbil)
```

| Tema | Decisió | Motiu |
| --- | --- | --- |
| Aleatorietat | `seeded(hash(correu + ítem))` | El mateix ordre si es recarrega |
| Recàrrega a mig ítem | instantània de punts a l'inici de l'ítem | Sense punts duplicats |
| Respostes escrites | normalització (sense accents) + Levenshtein ≤ 1 en paraules de 7+ lletres | Tolerància ortogràfica |
| Consulta | grups de paraules clau per peça + trampes | Sense IA ni servidor; el professor veu la resposta a l'informe |
| PDF | `window.print()` + full d'estil d'impressió | Com la resta de la família |
| Imatges | OpenRouter `google/gemini-3.1-flash-image`, 1K, sense text (≈ 0,07 $ cadascuna) | Realisme demanat pel professor |
