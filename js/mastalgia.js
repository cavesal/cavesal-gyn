/* CaVeSal® GYN · Mastalgia (dolor mamario): clasificación, banderas rojas, imágenes y escalera de tratamiento.
   Algoritmo propio CaVeSal® · Basado en: Guía CaVeSal® (HC) «Mastalgia — Evaluación y tratamiento (COMEGO 2026)» ·
   COMEGO, Guías de práctica clínica 2026, cap. 10 «Mastalgia» (Iturralde Rosas-Priego P, Flores-Alatriste JD; Oviedo-Cruz H, coord.; 3.ª ed.; pp. 174-190) ·
   Dosis de ensayos (no del capítulo): Nappi C et al., J Endocrinol Invest 1992;15(11):801-806 · Mansel RE, Dogliotti L, Lancet 1990;335(8683):190-193 · Aydin Y et al., Eur J Obstet Gynecol Reprod Biol 2010;150(2):203-206.
   © 2026 Dr. Carlos Vera Salerno · Ley N.º 1328/1998 (Paraguay). Prohibida su copia o reproducción. */
(function (w) {
  'use strict';

  // VALIDAR CON CARLOS: cortes de la EVA para rotular la intensidad (el capítulo solo habla de leve, moderado y agudo, sin cifras).
  var EVA_LEVE_MAX = 3, EVA_MODERADO_MAX = 6;
  // VALIDAR CON CARLOS: la EVA desde este valor se toma como dolor grave (bromocriptina «útil salvo en mastalgia grave»).
  var EVA_GRAVE = 7;
  // VALIDAR CON CARLOS: edad mínima en la que el módulo se aplica sin aviso (el capítulo excluye a las púberes, sin fijar una edad).
  var EDAD_MINIMA = 18;
  // El capítulo indica mamografía desde los 40 años o con antecedente familiar de cáncer de mama a edad temprana (menor de 40 años).
  var EDAD_MAMOGRAFIA = 40;

  function evaCategoria(v) {
    if (v === null) return '';
    if (v <= 0) return 'sin';
    if (v <= EVA_LEVE_MAX) return 'leve';
    if (v <= EVA_MODERADO_MAX) return 'moderado';
    return 'intenso';
  }

  function evaluar(d) {
    var r = { tipo: null, atipico: false, menor: false, alarma: [], inflam: false, unilPers: false,
      mx: false, mxAlDia: false, eco: false, evaCat: '', grave: false, emb: !!d.emb,
      p1: [], rev: [], l2: [], l2n: [], seg: [] };

    // ── Clasificación (Cardiff) ──
    if (d.pared) r.tipo = 'extra';
    else if (d.ciclo === 'ciclico') r.tipo = 'ciclica';
    else if (d.ciclo === 'noCiclico' || d.meno === 'post') r.tipo = 'noCiclica';
    if (r.tipo === 'ciclica' && d.lado === 'unilateral' && d.persist) r.atipico = true;
    r.menor = d.edad !== null && d.edad < EDAD_MINIMA;

    // ── Banderas rojas del examen (criterio CaVeSal®: VALIDAR CON CARLOS) ──
    if (d.masa) r.alarma.push('Masa o nódulo palpable');
    if (d.secrecion) r.alarma.push('Secreción espontánea por el pezón');
    if (d.piel) r.alarma.push('Cambios en la piel o el pezón');
    if (d.adeno) r.alarma.push('Adenopatía axilar');
    r.inflam = !!d.inflam;
    r.unilPers = d.lado === 'unilateral' && !!d.persist;

    // ── Imágenes ──
    var edadMx = d.edad !== null && d.edad >= EDAD_MAMOGRAFIA;
    r.mx = edadMx || !!d.afTemprano || r.alarma.length > 0;
    r.mxAlDia = !!d.mxAlDia && !r.alarma.length;
    r.eco = r.unilPers || r.alarma.length > 0;

    // ── Intensidad ──
    r.evaCat = evaCategoria(d.eva);
    r.grave = (d.eva !== null && d.eva >= EVA_GRAVE) || !!d.sev;

    // ── Primera línea ──
    if (r.tipo === 'extra') {
      r.p1.push('Evaluar y tratar la causa de origen, que suele ser osteomuscular (pared torácica, columna cervical o torácica, hombros).');
      r.p1.push('Educación e información (Moderada / Fuerte).');
      if (d.loc === 'focal') r.p1.push('Diclofenaco gel 2 % para el dolor localizado (Alta / Fuerte).');
    } else {
      r.p1.push('Educación y reaseguramiento: parte integral y primera línea; con la información, cerca de 7 de cada 10 mejoran en un ensayo (Moderada / Fuerte).');
      r.p1.push('Sostén bien colocado, con soporte total, y uno suave para dormir (Moderada / Fuerte).');
      if (d.mamas) r.p1.push('Hay mamas voluminosas o sostén inadecuado: priorizar el sostén.');
      if (r.tipo === 'ciclica') r.p1.push('Linaza: primera línea en la cíclica; en un ensayo, 25 g por día durante 4 ciclos (Moderada / Fuerte).');
      r.p1.push('AINE tópico y medidas generales (Moderada / Débil).');
      if (d.loc === 'focal') r.p1.push('Diclofenaco gel 2 % para el dolor localizado (Alta / Fuerte).');
    }

    // ── Revisión de fármacos y hormonas ──
    if (d.thm) r.rev.push('Terapia hormonal de la menopausia: cambiar dosis, formulación o esquema, o suspenderla si es necesario (Baja / Débil).');
    if (d.aco) r.rev.push('Anticonceptivo hormonal, de depósito o inductor de la ovulación: revisarlo. La guía no demostró eficacia de los anticonceptivos orales ni a favor ni en contra (Baja / Débil).');
    if (d.farm) r.rev.push('Fármacos asociados a mastalgia: antidepresivos, digoxina, metildopa, reserpina, espironolactona, ranitidina, metoclopramida, clorpromazina y estrógenos. Revisar si alguno es evitable.');
    if (d.prl) r.rev.push('Hiperprolactinemia o galactorrea: estudiarla; la bromocriptina es particularmente útil en este contexto.');

    // ── Segunda línea (solo si la primera falló y no hay embarazo ni lactancia) ──
    var pre = d.meno !== 'post';
    if (!r.emb && d.primera && r.tipo !== 'extra') {
      if (r.tipo === 'ciclica' && pre) r.l2.push('Progesterona vaginal micronizada: eficaz en un ensayo doble ciego (dolor reducido en 64,9 % frente a 22,2 % con control) (Baja / Fuerte). Dosis de ese ensayo (Nappi 1992; el capítulo no la indica): 4 g de crema vaginal con progesterona natural al 2,5 %, del día 19 al 25 del ciclo, durante 6 ciclos. Trata el dolor mamario; no es terapia de reemplazo hormonal.');
      r.l2.push('Tamoxifeno 10 mg por día durante 3 a 6 meses: segunda línea farmacológica, superior al placebo en la cíclica y la no cíclica (Alta / Fuerte). No está aprobado por la FDA para mastalgia. Efectos: bochornos e irregularidad menstrual o amenorrea (cerca del 10 % cada uno), aumento de peso, náuseas, sequedad vaginal y edema; poco frecuentes pero graves: tromboembolismo, cáncer de endometrio y cataratas.');
      if (d.tev) r.l2n.push('Antecedente de tromboembolismo: evitar el tamoxifeno o consultar antes de indicarlo.');
      r.l2.push('Danazol 200 mg por día: eficaz, uso fuera de ficha técnica; para reducir los efectos puede indicarse solo en la fase lútea (Moderada / Fuerte). Efectos: aumento de peso (cerca del 30 %), irregularidad menstrual, amenorrea o menorragia (cerca del 50 %), cambios de la voz y bochornos (cerca del 10 % cada uno).');
      r.l2.push('Bromocriptina: útil salvo en mastalgia grave; menos eficaz que tamoxifeno o danazol y con más efectos adversos (Moderada / Fuerte). Dosis de ensayos (el capítulo solo menciona 5 mg por día): 2,5 mg dos veces al día (Mansel 1990); 5 mg por día durante la segunda mitad del ciclo (Aydin 2010). La cabergolina mostró eficacia y seguridad similares en un estudio abierto (0,5 mg por semana en la segunda mitad del ciclo). Efectos: náuseas (32 %), mareo (12 %) y vómitos (7 %); lo suspendió el 11 % frente al 6 % con placebo.');
    }

    // ── Seguimiento ──
    if (r.tipo !== 'extra') r.seg.push('Diario de síntomas (intensidad, relación con el ciclo y medicación) y reevaluación a los 2 o 3 meses.');
    else r.seg.push('Reevaluar a los 2 o 3 meses; si el dolor cambia de carácter o aparece una masa, estudiar la mama.');
    r.seg.push('Con la información y el examen normal, cerca del 85 % de las mujeres queda satisfecha y sin temor al cáncer; el resto requiere seguimiento.');
    if (!r.emb && d.primera && r.tipo !== 'extra') r.seg.push('Si usa tamoxifeno: 3 a 6 meses y control de efectos adversos.');
    return r;
  }

  var TIPO = {
    ciclica: ['Mastalgia cíclica', 'Típicamente bilateral y difusa, en los cuadrantes superoexternos, con irradiación a la axila o al brazo; acompaña al ciclo. Diferenciarla del síndrome premenstrual.'],
    noCiclica: ['Mastalgia no cíclica', 'Continua o intermitente, sin relación con el ciclo; suele ser unilateral y localizarse en las regiones inferointernas; es más frecuente en posmenopáusicas.'],
    extra: ['Dolor extramamario probable (referido)', 'La paciente lo siente como mamario, pero el origen suele ser osteomuscular (pared torácica, columna, hombros); el muscular es el más común. Examinar igualmente las mamas.']
  };
  var EVA_TXT = { sin: 'sin dolor', leve: 'leve', moderado: 'moderado', intenso: 'intenso' };
  var SIN_BENEFICIO = [
    'Suspender la cafeína: no reduce la mastalgia (Baja / Débil).',
    'Vitamina E: sin eficacia demostrada (Baja / Débil).',
    'Vitamina B6: evidencia insuficiente (Baja / Débil).',
    'Aceite de onagra: efecto clínico indeterminado (Moderada / Débil).',
    'Fitoestrógenos: evidencia insuficiente para recomendarlos (Moderada / Fuerte).',
    'Ginseng: sin eficacia demostrada (Muy baja / Fuerte).',
    'Vitex agnus-castus (sauzgatillo): poca evidencia de eficacia (Muy baja / Débil).',
    'Mastectomía total o parcial: no es una opción para tratar la mastalgia (Baja / Débil).'
  ];

  function render(cont, T, opts) {
    var c = w.GYN.comun, F = w.GYN.fertilidad.fila;
    var esFull = !opts || opts.esFull !== false;
    cont.innerHTML =
      '<p class="ayuda">Flujo: clasificar el dolor (cíclico, no cíclico o extramamario) → banderas rojas del examen → imágenes → intensidad y escalera de tratamiento → seguimiento. El examen físico de las mamas nunca se omite.</p>' +
      c.grupo('1 · Paciente', c.campo('ma-edad', 'Edad', 'años', '1') + c.sel('ma-meno', [['', 'Sin dato'], ['pre', 'Premenopáusica'], ['post', 'Posmenopáusica']], 'Estado menopáusico') +
        c.chk('ma-emb', 'Embarazo, lactancia o embarazo no descartado')) +
      c.grupo('2 · Características del dolor', c.sel('ma-ciclo', [['', 'Sin dato'], ['ciclico', 'Cíclico (premenstrual)'], ['noCiclico', 'No cíclico']], 'Relación con el ciclo') +
        c.sel('ma-lado', [['', 'Sin dato'], ['bilateral', 'Bilateral'], ['unilateral', 'Unilateral']], 'Lateralidad') +
        c.sel('ma-loc', [['', 'Sin dato'], ['difuso', 'Difuso'], ['focal', 'Localizado']], 'Localización') +
        c.chk('ma-persist', 'Dolor persistente (no remite)') + c.chk('ma-pared', 'El dolor se reproduce al palpar o mover la pared torácica, la columna cervical o dorsal, o los hombros')) +
      c.grupo('3 · Examen de las mamas: signos de alarma', c.chk('ma-masa', 'Masa o nódulo palpable') + c.chk('ma-sec', 'Secreción espontánea por el pezón') + c.chk('ma-piel', 'Cambios en la piel o el pezón (retracción, piel de naranja)') +
        c.chk('ma-adeno', 'Adenopatía axilar') + c.chk('ma-inflam', 'Calor o enrojecimiento local')) +
      c.grupo('4 · Riesgo e imágenes', c.chk('ma-aft', 'Antecedente familiar de cáncer de mama antes de los 40 años') + c.chk('ma-mx', 'Mamografía de tamizaje al día')) +
      (esFull ? c.grupo('5 · Contexto', c.chk('ma-thm', 'Usa terapia hormonal de la menopausia') + c.chk('ma-aco', 'Usa anticonceptivo hormonal, de depósito o inductor de la ovulación') + c.chk('ma-farm', 'Usa fármacos asociados a mastalgia (antidepresivos, digoxina, metildopa, espironolactona, otros)') +
        c.chk('ma-mamas', 'Mamas voluminosas o péndulas, o sostén inadecuado') + c.chk('ma-prl', 'Hiperprolactinemia conocida o galactorrea') + c.chk('ma-tev', 'Antecedente de tromboembolismo')) +
        c.grupo('6 · Intensidad y tratamiento previo', c.campo('ma-eva', 'Escala visual analógica (EVA)', '0 a 10', '1') +
          c.chk('ma-limita', 'El dolor limita la vida diaria') + c.chk('ma-sev', 'Dolor agudo, persistente o grave, a criterio clínico') + c.chk('ma-prim', 'Primera línea ya intentada sin respuesta')) : '') +
      '<div id="ma-o" class="resultados" aria-live="polite"></div>' +
      (esFull ? '' : opts.bloqueo('Intensidad, escalera de tratamiento y seguimiento en la versión completa')) +
      '<p class="etiqueta">Algoritmo propio CaVeSal® · Basado en: Guía CaVeSal® «Mastalgia — Evaluación y tratamiento (COMEGO 2026)» · COMEGO, Guías de práctica clínica 2026, cap. 10 · Dosis de ensayos: Nappi 1992, Mansel 1990, Aydin 2010.</p>' +
      '<p class="orientativa">' + T.app.orientativa + '</p>';

    var L = c.lector(cont);
    function act() {
      var d = { edad: L.n('ma-edad'), meno: L.v('ma-meno'), emb: L.c('ma-emb'), ciclo: L.v('ma-ciclo'), lado: L.v('ma-lado'), loc: L.v('ma-loc'), persist: L.c('ma-persist'), pared: L.c('ma-pared'),
        masa: L.c('ma-masa'), secrecion: L.c('ma-sec'), piel: L.c('ma-piel'), adeno: L.c('ma-adeno'), inflam: L.c('ma-inflam'), afTemprano: L.c('ma-aft'), mxAlDia: L.c('ma-mx'),
        thm: L.c('ma-thm'), aco: L.c('ma-aco'), farm: L.c('ma-farm'), mamas: L.c('ma-mamas'), prl: L.c('ma-prl'), tev: L.c('ma-tev'),
        eva: L.n('ma-eva'), limita: L.c('ma-limita'), sev: L.c('ma-sev'), primera: L.c('ma-prim') };
      if (d.eva !== null && d.eva > 10) d.eva = null;
      var r = evaluar(d), h = [];

      if (r.tipo) h.push(F('Clasificación', '<strong>' + TIPO[r.tipo][0] + '</strong>' + c.ul([TIPO[r.tipo][1], r.atipico ? 'Atípico para una mastalgia cíclica: unilateral y persistente. Pensar en una causa local y estudiar con imagen.' : '']), 'Clasificación de Cardiff.', 'neutro'));
      else h.push(F('Clasificación', 'Indicá la relación con el ciclo, o marcá el dolor de pared torácica, para clasificar.', '', 'neutro'));
      if (r.menor) h.push(F('', 'Menor de 18 años: la guía COMEGO excluye a las púberes. Interpretar con cautela y valorar en el contexto de la adolescencia.', '', 'ambar'));

      if (r.alarma.length) h.push(F('Signos de alarma', '<strong>Hay signos de alarma:</strong>' + c.ul(r.alarma) + c.ul(['No atribuir el dolor a una causa benigna hasta completar el estudio.', 'Imagen diagnóstica y derivación a mastología.']), 'Criterio CaVeSal®.', 'rojo'));
      if (r.inflam) h.push(F('Calor o enrojecimiento local', 'Descartar una causa inflamatoria o infecciosa (mastitis, absceso); si no mejora, estudiar con imagen y derivar.', 'Criterio CaVeSal®.', 'naranja'));
      if (r.unilPers && !r.alarma.length) h.push(F('Dolor unilateral y persistente', 'El dolor mamario secundario a un cáncer suele ser unilateral y persistente: estudiar con imagen.', '', 'ambar'));

      var im = [];
      if (r.mx && !r.mxAlDia) im.push('Mamografía: ' + (r.alarma.length ? 'diagnóstica, según la edad y la lesión.' : 'indicada (desde los 40 años o con antecedente familiar de cáncer de mama antes de los 40).'));
      if (r.mx && r.mxAlDia) im.push('Mamografía de tamizaje al día. Tras una mamografía normal, el riesgo de malignidad sigue cerca del 0,5 %.');
      if (r.eco) im.push(r.unilPers ? 'Ecografía mamaria: útil ante dolor unilateral y persistente' + (r.alarma.length ? ' y ante signos de alarma.' : '.') : 'Ecografía mamaria: indicada ante signos de alarma.');
      if (!im.length) im.push('Con los datos cargados no hay indicación de imagen por el dolor en sí. Completar el tamizaje según la edad y el riesgo.');
      h.push(F('Imágenes', c.ul(im), 'En la guía de HC: tamizaje de cáncer de mama y BI-RADS.', r.alarma.length ? 'rojo' : 'neutro'));

      if (esFull) {
        if (r.emb) h.push(F('Embarazo o lactancia', 'Limitarse a las medidas de primera línea. No indicar tamoxifeno ni danazol: están contraindicados en el embarazo. La guía COMEGO no aborda embarazo ni lactancia.', 'Nota CaVeSal®, no del capítulo.', 'rojo'));
        if (d.eva !== null) h.push(F('Intensidad', 'EVA ' + c.coma(d.eva) + ' de 10: ' + EVA_TXT[r.evaCat] + (d.limita ? '. Limita la vida diaria.' : '.'), 'Tras la evaluación, cerca del 85 % queda satisfecha; en el resto, diario de síntomas.', r.evaCat === 'intenso' ? 'naranja' : 'neutro'));
        else if (d.limita) h.push(F('Intensidad', 'El dolor limita la vida diaria.', '', 'neutro'));
        h.push(F('Primera línea', c.ul(r.p1), 'COMEGO 2026: certeza / fuerza de la recomendación.', 'verde'));
        if (r.rev.length) h.push(F('Revisar fármacos y hormonas', c.ul(r.rev), '', 'ambar'));
        if (r.l2.length) h.push(F('Segunda línea: si la primera no funcionó' + (r.grave ? ' (dolor grave)' : ''), c.ul(r.l2.concat(r.l2n)), 'Dosis de progesterona y bromocriptina: de ensayos, no del capítulo.', 'ambar'));
        else if (!r.emb && r.tipo !== 'extra') h.push(F('Segunda línea', 'Se muestra al marcar «Primera línea ya intentada sin respuesta». Reevaluar a los 2 o 3 meses.', '', 'neutro'));
        h.push(F('Seguimiento', c.ul(r.seg), '', 'neutro'));
        h.push(F('Sin beneficio demostrado o evidencia insuficiente', c.ul(SIN_BENEFICIO), 'No se recomiendan como tratamiento de la mastalgia.', 'neutro'));
        h.push(F('Nota CaVeSal® (no proviene del capítulo)', 'Tamoxifeno y danazol están contraindicados en el embarazo: confirmar que no hay embarazo y asegurar anticoncepción no hormonal antes de indicarlos. Verificar la disponibilidad y el registro sanitario de cada fármaco en Paraguay.', '', 'ambar'));
      }
      cont.querySelector('#ma-o').innerHTML = h.join('');
    }
    cont.addEventListener('input', act);
    cont.addEventListener('change', act);
    act();
  }

  w.GYN = w.GYN || {};
  w.GYN.mastalgia = { evaluar: evaluar, render: render, evaCategoria: evaCategoria, SIN_BENEFICIO: SIN_BENEFICIO };
})(window);
