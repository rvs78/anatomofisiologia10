# CLAUDE.md — Desxifra (RA3 · terminologia)

1. Llegeix `PRODUCT.md`, `DESIGN.md` i `specs/001-desxifra/` abans d'escriure codi. La spec és la font de veritat; marca les tasques a `tasks.md`.
2. Contingut sanitari: no inventis. Surt de la presentació «L'estudi de la malaltia» (Drive `1N6Y_yDem6To47kYWMqEdg00acl112gm5`) i de l'activitat de reforç RA3. Si cal un terme nou, pregunta al professor.
3. El tècnic no diagnostica ni recepta: explica el terme que ha escrit el metge i dispensa sota supervisió del farmacèutic. Els fulls de diagnòstic són SIMULATS i ho diuen.
4. Tot text existeix en català i castellà (`t(ca, es)` a `data/`, `L(ca, es)` a la interfície). Després de tocar dades: `node tests/check.mjs`.
5. Cada fase: 15 exercicis (7 `gen` + 8 `sis`), 5 termes clau amb imatge i 5 trucs.
6. Codi de color fix: prefix violeta, arrel verd blavós, sufix gerd (`dissect()` a `js/ui.js`).
7. Sense backend (decisió del professor): progrés al `localStorage` i fitxer de partida.
8. Ha de funcionar en mòbil, portàtil i ordinador: prova també `MOBILE=1 LANG_APP=es python3 tests/e2e.py`.
