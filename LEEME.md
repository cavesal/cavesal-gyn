# Lote 47 — CaVeSal® GYN: módulo Mastalgia (COMEGO 2026) · ES/PT/EN · SW v42

Repo `cavesal/cavesal-gyn`. Base: commit cb43daa (GYN v41). Se reemplaza o agrega cada archivo en su ruta exacta (17 archivos):

| Archivo | Qué cambia |
|---|---|
| js/mastalgia.js | NUEVO: el módulo |
| js/textos-es.js | tarjeta nueva en «Ginecología general» (motivos Dolor y Tumor; etapas edad fértil, climaterio y posmenopausia) |
| js/ejemplos.js | 2 casos de ejemplo |
| js/licencia.js | `mastalgia` abierta en la Demo (solo la parte de clasificación, alarma e imágenes) |
| index.html, demo/index.html, full/index.html | `<script>` del módulo |
| sw.js | VERSION v41 → v42 y el archivo nuevo en el caché |
| js/i18n-en.js, js/i18n-pt.js | +119 entradas cada uno (solo se agregaron; no se tocó ninguna existente) |
| tests.html | +39 pruebas: 607 de 607 aprobadas (antes 568) |
| manual.html, manual-pt.html, manual-en.html | sección «Mastalgia» |
| bibliografia.html | sección Mastalgia (5 referencias) |
| ia-guias.json | `mastalgia` → guía de HC + tamizaje de mama + BI-RADS |
| README.md | una línea |

**Orden:** subí primero el Lote 46 (la guía de HC «Mastalgia») y recién después este: `ia-guias.json` apunta a esa guía.
No regeneré demo/ ni full/ con tools/entradas.py (habría pisado cambios que ya estaban a mano); solo agregué el `<script>`.

## Qué hace
1. **Demo (adelanto):** clasifica el dolor (cíclico / no cíclico / extramamario), marca signos de alarma del examen y dice qué imagen corresponde. El resto muestra el cartel de «versión completa».
2. **Completa:** además EVA, primera línea, revisión de hormonas y fármacos, segunda línea (solo si marcás «primera línea ya intentada sin respuesta»), seguimiento y lo que no tiene beneficio demostrado. Certeza y fuerza tal cual la guía.
3. **Dosis** de progesterona vaginal y bromocriptina: de ensayos (Nappi 1992, Mansel 1990, Aydin 2010), marcadas como «no del capítulo».
4. Con embarazo o lactancia: solo primera línea y aviso de que tamoxifeno y danazol están contraindicados.

## Cómo se probó
Navegador automático con la app real: Demo y Full, español, inglés y portugués, sin errores de consola, sin frases en español sueltas en inglés/portugués, sin desborde en celular (390 px). Las demás pantallas no cambian.

## A validar por Carlos (están en constantes con el comentario «VALIDAR»)
1. **Signos de alarma** (masa, secreción espontánea, cambios de piel o pezón, adenopatía axilar): son criterio mío, no del capítulo. Si hay uno: «no atribuir a causa benigna; imagen y mastología».
2. **EVA:** leve 1–3, moderado 4–6, intenso 7–10; «grave» desde 7. El capítulo no da cifras.
3. **Menor de 18 años:** aviso de que la guía excluye a púberes. La edad 18 es mía.
4. **Mamografía:** desde 40 años o antecedente familiar <40 (del capítulo); con signo de alarma, siempre. «Mamografía al día» solo informa el riesgo ≈0,5 %.
5. **Calor o enrojecimiento local:** «descartar mastitis o absceso; si no mejora, imagen y derivar» es mío.
6. **Antecedente de tromboembolismo:** «evitar tamoxifeno o consultar» es mío (el capítulo lo lista como efecto grave raro).
7. **Dónde aparece:** motivos Dolor y Tumor; etapas edad fértil, climaterio y posmenopausia (no adolescencia).
8. **Dosis de ensayos:** progesterona 4 g de crema 2,5 % días 19–25 × 6 ciclos; bromocriptina 2,5 mg dos veces al día (o 5 mg/día en la segunda mitad del ciclo); cabergolina 0,5 mg/semana. ¿Las dejamos?
9. **Disponibilidad y registro en Paraguay** de cada fármaco: no lo sé; queda el aviso.

## Pendientes que vi (no hechos)
- El cartel amarillo de la Demo y el texto del bloqueo siguen listando solo MRS, ovulación, THM, POP-Q e IMC; no mencionan Mastalgia.
- La descripción de «Full»/«Demo» en tools/entradas.py (metadescripción) tampoco la menciona.
- Textos de Gumroad y de precios.html: no cambié nada.
- «{0} resultado para "mastalgia"» (contador del buscador con el término) queda sin traducir en inglés: ya pasaba con cualquier búsqueda.

No se hizo commit ni push: la subida queda de tu lado.
