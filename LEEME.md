# Lote 48 — CaVeSal® GYN: caída del cabello en Incretinas · ES/PT/EN · SW v44

Repo `cavesal/cavesal-gyn`. Base: commit 4544dca (SW v43). Rama `lote-48-cabello-glp1` (sin publicar: GitHub Pages publica solo `main`).

| Archivo | Qué cambia |
|---|---|
| js/incretinas.js | casilla opcional «Caída del cabello durante el tratamiento» y su bloque de resultados; función `cabello()` |
| js/i18n-en.js, js/i18n-pt.js | +24 entradas cada uno (solo se agregaron) |
| tests.html | +5 pruebas: 612 de 612 aprobadas (antes 607) |
| bibliografia.html | 5 referencias nuevas en Incretinas, con PMID y DOI |
| manual.html, manual-pt.html, manual-en.html | un párrafo en Incretinas |
| sw.js | VERSION v43 → v44 |

## Qué hace
Con la casilla marcada: orienta a efluvio telógeno (y avisa si la baja de peso cargada es mayor del 10 %), historia natural, consejería (dato observacional de tirzepatida, solo para avisar), diferencial, laboratorio según la clínica, proteínas con cautela renal, suplementos solo ante déficit confirmado, interferencia de la biotina y banderas rojas para dermatología. No cambia indicación, escalada, respuesta, washout ni anticoncepción (hay prueba para eso). Sin la casilla, el módulo queda igual.

## A validar por Carlos
1. Corte «mayor del 10 %» (Leite Júnior 2026): solo muestra el aviso, no decide nada.
2. Proteínas 1,2 a 1,5 g/kg/día y «3 a 7 % en ensayos»: tal cual el paquete y Leite Júnior 2026.
3. La guía de HC con el mismo contenido está en el commit 354cda6 de Historia Clínica, sin publicar. Academy la copia sola cuando se publique HC.

## Cómo se probó
Navegador automático con la app real (Full, 390 px): ES, EN y PT, sin errores de consola ni desborde; bibliografía en EN y PT.
