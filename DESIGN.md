# DESIGN · Desxifra · «Disecció de paraules»

Nova línia visual dins la família d'apps de FAR (les altres fan servir l'«àlbum de cromos»). Es manté el que l'alumnat ja coneix (capçalera amb eines, pistes −5, informe A4, panell d'accessibilitat) i canvia l'estètica: més neta, clínica i moderna.

## Element signatura

Cada terme es mostra com una **mostra disseccionada**: les peces separades per un fil i pintades segons el tipus.

| Peça | Color | Contrast AA sobre blanc |
| --- | --- | --- |
| Prefix | `--pre` `#5b3fd1` violeta | 6,9:1 |
| Arrel | `--root` `#0d7a6f` verd blavós | 5,3:1 |
| Sufix | `--suf` `#c2255c` gerd | 5,6:1 |
| Vocal d'unió | `--ink-3` gris | — |

El color mai és l'única pista: cada peça porta també la forma del guió (`pre-`, `arrel/o`, `-sufix`).

## Tokens

| Token | Valor | Ús |
| --- | --- | --- |
| `--bg` | `#eef3f1` | Fons clínic (gris menta) |
| `--paper` | `#ffffff` | Targetes i fulls |
| `--ink` | `#10242b` | Text, capçalera |
| `--pharma` | `#138a4a` | Consulta a la farmàcia |
| `--ok` / `--ko` | `#138a4a` / `#b42318` | Encert / error (sempre amb icona i text) |
| `--gold` | `#f2b705` | Estrelles |

## Tipografia

- **Bricolage Grotesque** (variable): títols i termes disseccionats. Personalitat editorial, eixos de pes amplis.
- **Lexend** (variable): text. Dissenyada per millorar la fluïdesa lectora; base 18 px, interlineat 1,55, línies < 70 caràcters.
- **Atkinson Hyperlegible**: opció «lletra per a dislèxia / baixa visió» del panell d'accessibilitat (substitueix totes dues).

## Pantalles

```
Entrada: [ mostra disseccionada animada · títol ] [ formulari: nom, correu, contrasenya, idioma, accessibilitat, carrega partida, logotips, autor ]
Ruta:    0 Fonaments → 1 Sufixos → 2 Prefixos → 3 Arrels → 4 Consulta → Informe   (cadenat fins acabar l'anterior)
Fase:    Fitxa (idea · taula · 5 targetes que es giren) → Truc → 15 exercicis (barra de progrés per blocs) → Resum
Consulta: escena del taulell + bafarada → full de diagnòstic → quadre de notificació (resposta) → recepta → prestatge (3 capses) → mà que lliura la capsa
Informe: A4 imprimible amb logotips del centre
```

## Moviment

Un sol moment orquestrat per pantalla: la paraula que es desmunta (entrada i fonaments), el gir de les targetes, l'encert (`fx.burst`), la mà que entra al taulell. Transicions entre pantalles amb View Transitions quan el navegador les admet. Tot es desactiva amb `prefers-reduced-motion` o «Sense animacions».
