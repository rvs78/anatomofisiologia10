# Product · Desxifra · Terminologia mèdica (RA3 La malaltia)

## Platform

Web estàtica (GitHub Pages), sense backend ni compilació. Portàtil de l'alumne com a dispositiu principal; totalment operativa també en ordinador, tauleta, mòbil i pantalla digital de l'aula (pantalla completa).

## Users

Alumnat del CFGM de Farmàcia i Parafarmàcia, grup FAR 1L (MP0061 Anatomofisiologia i Patologia Bàsiques, ISVH · Institut FP Sanitària Vall d'Hebron). Cada alumne treballa amb el seu dispositiu i lliura el PDF de resultats a Google Classroom.

## Product Purpose

Activitat de **repàs amb bastida (andamiatge) i progressiva** de l'apartat **3.6 Terminologia sanitària** de la presentació «L'estudi de la malaltia» (diapositives 60–68): recuperar de la memòria com es desxifren els termes mèdics separant-los en **arrel + prefix + sufix**.

Recorregut (cada parada desbloqueja la següent):

| Parada | Què hi fa l'alumne |
| --- | --- |
| 0 · Fonaments | Què és una arrel, un prefix i un sufix; càpsula de vídeo i paraula de mostra que es desmunta |
| 1 · Sufixos | Fitxa (idea clau + taula + 5 termes habituals amb imatge mèdica, en targetes per recordar abans de girar) → truc per memoritzar → 15 exercicis (7 de termes generals + 8 per aparells i sistemes) |
| 2 · Prefixos | Igual |
| 3 · Arrels | Igual; els exercicis finals combinen les tres peces |
| 4 · Consulta a la farmàcia | 5 pacients porten un full de diagnòstic i pla de medicació (simulat) i pregunten «què tinc?». L'alumne respon en un quadre de notificació; una taula de criteris d'aproximació decideix si el pacient ho entén o li demana que ho revisi. Si encerta, el pacient li dona la recepta, l'alumne tria el medicament i el lliura al taulell (mà en primera persona) |
| Informe | Nota, rúbrica, estadístiques per fase, bloc, aparell i cas, termes que cal repassar i recomanacions d'estudi. Es desa en PDF i es lliura a Classroom |

## Capabilities and Constraints

- Entrada com la resta d'apps de FAR: nom, correu `@isvh.cat`, contrasenya de classe, tria d'idioma (català o castellà), logotip del centre, autor i correu ISVH.
- Instruccions pas a pas (6 passos) des de l'entrada fins al PDF.
- Desar la partida: automàtic al navegador + botó «Desa» + fitxer de partida (per canviar de dispositiu) amb signatura.
- Pantalla completa, navegació amb el botó enrere del navegador, disseny adaptable.
- Accessibilitat i NESE: lletra gran, contrast alt, més espai, lletra per a dislèxia (Atkinson Hyperlegible), sense animacions, lectura en veu alta i mode NESE (pistes sense penalització i una opció incorrecta menys).
- Imatges mèdiques realistes generades amb IA (OpenRouter · `google/gemini-3.1-flash-image`); pacients reutilitzats de `anatomofisiologia05` (Farmàcia de guàrdia).

## Product Principles

1. **Recordar abans de llegir**: les targetes de la fitxa es giren després d'intentar recordar el significat; la fitxa i el glossari no es poden obrir durant els exercicis.
2. **Bastida**: de reconèixer (test, imatge) a relacionar i classificar, a construir (peces) i finalment a produir (escriure el terme i explicar-lo al pacient).
3. **Codi de color constant**: prefix violeta, arrel verd blavós, sufix gerd. El mateix a la fitxa, als exercicis, al vídeo i a l'informe.
4. **Retroacció explicada**: cada error diu per què i torna a deixar provar.
5. **Feina real de tècnic**: el tècnic no diagnostica; explica amb paraules planeres el terme que ha escrit el metge i dispensa sota supervisió del farmacèutic.
6. **Contingut fidel**: només termes de la presentació RA3 i de l'activitat de reforç.
