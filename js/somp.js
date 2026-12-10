/* CaVeSal® GYN · SOMP (síndrome ovárico metabólico poliendocrino): criterios 2023, fenotipo, HOMA-IR y estado glucémico.
   Algoritmo propio CaVeSal® · Basado en: Teede HJ et al. Recomendaciones de la guía internacional 2023 (JCEM 2023;108:2447-2469) ·
   Teede HJ et al. Lancet 2026;407:2329-2339 (nuevo nombre, criterios sin cambios) · Matthews DR et al. Diabetologia 1985 (HOMA) ·
   ADA Standards of Care (criterios fuera del embarazo) · OMS 2025 · Guías CaVeSal® de HC.
   NUEVO (2026-12-10) — modo Posmenopausia (sin diagnóstico): Aktoz F et al. (EMAS) Maturitas 2026;214:109119 — consenso de expertos, no encargado ni revisado externamente por pares.
   © 2026 Dr. Carlos Vera Salerno · Ley N.º 1328/1998 (Paraguay). Prohibida su copia o reproducción. */
(function (w) {
  'use strict';
  var C = function () { return w.GYN.comun; };
  var coma = function (n) { return String(n).replace('.', ','); };

  // d: { anosMenarca, ciclo: 'reg'|'irreg'|'amen'|'', anovReg, hirs, bioq, rfa, vol, amhAlta, tsh, prl, ohp }
  function criterios(d) {
    var od = d.ciclo === 'irreg' || d.ciclo === 'amen' || !!d.anovReg;
    var ha = !!(d.hirs || d.bioq);
    var adol = d.anosMenarca !== null && d.anosMenarca !== undefined && d.anosMenarca < 8;
    var mopEval = d.rfa !== null || d.vol !== null || !!d.amhAlta;
    var mop = (d.rfa !== null && d.rfa >= 20) || (d.vol !== null && d.vol >= 10) || !!d.amhAlta;
    if (!d.ciclo && !d.anovReg && !ha && !mopEval) return null;
    var excl = [];
    if (!d.tsh) excl.push('TSH');
    if (!d.prl) excl.push('prolactina');
    if (!d.ohp) excl.push('17-OH progesterona');
    var r = { od: od, ha: ha, mop: adol ? false : mop, adol: adol, excl: excl, notas: [] };
    if (adol) {
      r.dx = od && ha;
      r.tit = r.dx ? 'Cumple criterios de SOMP en la adolescencia (disfunción ovulatoria e hiperandrogenismo)' : (od || ha ? 'Riesgo aumentado de SOMP: reevaluar' : 'No cumple criterios');
      r.color = r.dx ? 'ambar' : (od || ha ? 'ambar' : 'verde');
      r.notas.push('Menos de 8 años desde la menarca: no usar ecografía ni AMH para el diagnóstico (guía 2023).');
      if (!r.dx && (od || ha)) r.notas.push('Reevaluar a los 8 años de la menarca o antes según la clínica.');
      return fin(r);
    }
    var n = (od ? 1 : 0) + (ha ? 1 : 0) + (mop ? 1 : 0);
    r.n = n; r.dx = n >= 2;
    if (r.dx) {
      if (od && ha && mop) r.fen = 'A (hiperandrogenismo + disfunción ovulatoria + morfología)';
      else if (od && ha) r.fen = mopEval ? 'B (hiperandrogenismo + disfunción ovulatoria, morfología normal)' : 'A o B (sin ecografía ni AMH: no hacen falta para el diagnóstico)';
      else if (ha && mop) r.fen = 'C (hiperandrogenismo + morfología, ciclos ovulatorios)';
      else r.fen = 'D (disfunción ovulatoria + morfología, sin hiperandrogenismo)';
    }
    r.tit = r.dx ? 'Cumple criterios de SOMP (' + n + ' de 3)' : n + ' de 3 criterios: no cumple';
    r.color = r.dx ? 'ambar' : 'verde';
    if (od && ha && !mopEval) r.notas.push('Con ciclos irregulares e hiperandrogenismo no hace falta ecografía ni AMH (guía 2023).');
    if (!r.dx && n === 1 && !mopEval) r.notas.push('Falta evaluar la morfología ovárica (20 folículos o más por ovario o volumen de 10 mL o más, con transductor de 8 MHz o más; o AMH).');
    return fin(r);
    function fin(x) {
      if (x.dx && x.excl.length) x.notas.push('Diagnóstico de exclusión: falta descartar con ' + x.excl.join(', ') + ' (y embarazo).');
      return x;
    }
  }

  function homa(g, i) {
    if (g === null || i === null || g <= 0 || i <= 0) return null;
    return Math.round(g * i / 405 * 10) / 10;
  }

  // ADA, fuera del embarazo. d: { ay, h2, a1c }
  function glucemia(d) {
    var r = [], peor = 0;
    function add(txt, nivel) { r.push(txt); if (nivel > peor) peor = nivel; }
    if (d.ay !== null) add('Ayunas ' + coma(d.ay) + ' mg/dL: ' + (d.ay >= 126 ? 'rango de diabetes' : d.ay >= 100 ? 'glucemia en ayunas alterada' : 'normal'), d.ay >= 126 ? 2 : d.ay >= 100 ? 1 : 0);
    if (d.h2 !== null) add('PTOG 2 h ' + coma(d.h2) + ' mg/dL: ' + (d.h2 >= 200 ? 'rango de diabetes' : d.h2 >= 140 ? 'intolerancia a la glucosa' : 'normal'), d.h2 >= 200 ? 2 : d.h2 >= 140 ? 1 : 0);
    if (d.a1c !== null) add('HbA1c ' + coma(d.a1c) + ' %: ' + (d.a1c >= 6.5 ? 'rango de diabetes' : d.a1c >= 5.7 ? 'prediabetes' : 'normal'), d.a1c >= 6.5 ? 2 : d.a1c >= 5.7 ? 1 : 0);
    if (!r.length) return null;
    return { items: r, nivel: peor, color: ['verde', 'ambar', 'rojo'][peor], nota: peor === 2 ? 'Un solo valor en rango de diabetes se confirma con una segunda prueba (ADA).' : '' };
  }

  function imc(p, t) { if (!p || !t) return null; if (t > 3) t = t / 100; return Math.round(p / (t * t) * 10) / 10; }


  // ---- NUEVO (2026-12-10) · Posmenopausia (consenso EMAS 2026; evidencia baja: consenso de expertos sin revisión externa por pares) ----
  // No hay diagnóstico de novo: criterios de Rotterdam, ecografía ovárica y AMH no son utilizables tras la menopausia.
  var T_FACTOR = 28.84;          // 1 nmol/L de testosterona = 28,84 ng/dL
  var T_ALERTA_NMOL = 5;         // señal de alerta del consenso EMAS (≈144 ng/dL). Valor orientativo: no hay umbral validado. VALIDAR (Carlos).
  var CINTURA_EU = 80, CINTURA_US = 88; // umbrales europeo y de EE. UU.; no hay umbral validado para Paraguay.
  // ATENCIÓN: 5 nmol/L, ≈144 ng/dL, 80 cm y 88 cm también están escritos en los textos de render() (más abajo) y en i18n-en.js / i18n-pt.js.
  // Si se cambia una constante, actualizar también esos textos.
  function r1(x) { return Math.round(x * 10) / 10; }
  function tConvertir(v, unidad) {
    if (v === null || v === undefined || !(v >= 0)) return null;
    return unidad === 'ng' ? { nmol: r1(v / T_FACTOR), ng: r1(v), nmolExacto: v / T_FACTOR } : { nmol: r1(v), ng: r1(v * T_FACTOR), nmolExacto: v };
  }
  // d: { ant, andro, t, tu ('nmol'|'ng'), peso, talla, cintura, glu, a1c, h2, utero ('si'|'no'|''), tev }
  function posmeno(d) {
    var r = { ant: !!d.ant, andro: !!d.andro };
    var tc = tConvertir(d.t, d.tu);
    if (tc) {
      var sobre = Math.round(tc.nmolExacto * 100) / 100 > T_ALERTA_NMOL;
      // Solo presentación: si supera el umbral pero 1 decimal lo mostraría igual (p. ej. «5»), se muestran 2 decimales.
      var nmolVer = (sobre && tc.nmol <= T_ALERTA_NMOL) ? Math.round(tc.nmolExacto * 100) / 100 : tc.nmol;
      r.t = { nmol: nmolVer, ng: tc.ng, sobre: sobre, nivel: sobre ? (r.andro ? 'rojo' : 'ambar') : (r.andro ? 'ambar' : 'neutro') };
    }
    r.imc = (d.peso > 0 && d.talla > 0) ? imc(d.peso, d.talla) : null; // peso o talla ≤ 0: sin IMC
    if (d.cintura !== null && d.cintura !== undefined && d.cintura > 0) r.cintura = { v: d.cintura, eu: d.cintura >= CINTURA_EU, us: d.cintura >= CINTURA_US };
    r.gl = glucemia({ ay: d.glu, h2: d.h2, a1c: d.a1c });
    r.transdermico = (r.imc !== null && r.imc >= 30) || !!d.tev;
    r.endometrio = d.utero === 'si';
    r.faltaUtero = d.utero !== 'si' && d.utero !== 'no';
    return r;
  }

  // x: { cr, imc, h2, embarazo, adol }
  function conducta(x) {
    var c = ['Estilo de vida (alimentación y actividad física) en todas.'];
    if (x.imc !== null && x.imc >= 25 && !x.adol) c.push('IMC de 25 o más: metformina para resultados metabólicos (guía 2023).');
    if (x.embarazo) {
      if (x.h2 === null) c.push('Planifica embarazo: PTOG con 75 g (guía 2023).');
      if (x.cr && x.cr.od) c.push('Inducción de la ovulación: letrozol de primera línea (guía 2023, OMS 2025). Ver módulos Fertilidad y Estudio de la pareja.');
    }
    c.push('Valorar el estado glucémico al diagnóstico y cada 1 a 3 años; perfil lipídico y presión arterial.');
    c.push('Tamizaje de ansiedad, depresión y trastornos de la conducta alimentaria (guía 2023).');
    return c;
  }

  function render(cont, T) {
    var c = C(), F = w.GYN.fertilidad.fila;
    cont.innerHTML =
      '<p class="ayuda">SOMP es el nombre nuevo del síndrome (Lancet 2026); los criterios diagnósticos de la guía internacional 2023 no cambiaron.</p>' +
      '<div class="form">' + c.sel('so-etapa', [['pre', 'Premenopausia'], ['pos', 'Posmenopausia']], 'Etapa') + '</div>' +
      '<div id="so-pre">' +
      '<h3 class="sub">Criterios diagnósticos (guía internacional 2023)</h3>' +
      '<div class="form">' + c.campo('so-men', 'Años desde la menarca', 'años', '1') +
        c.sel('so-ciclo', [['', 'Elegí'], ['reg', 'Regulares (21 a 35 días)'], ['irreg', 'Irregulares (menos de 21 o más de 35 días, o menos de 8 por año)'], ['amen', 'Amenorrea']], 'Ciclos') + '</div>' +
      c.chk('so-anov', 'Anovulación confirmada con ciclos regulares (progesterona lútea media)') +
      c.grupo('Hiperandrogenismo', c.chk('so-hirs', 'Clínico: hirsutismo (Ferriman-Gallwey modificado de 4 a 6 o más según etnia), acné o alopecia androgénica') +
        c.chk('so-bioq', 'Bioquímico: testosterona total o libre, o índice de andrógenos libres, elevados')) +
      '<div class="form">' + c.campo('so-rfa', 'Folículos por ovario (el mayor)', 'n', '1') + c.campo('so-vol', 'Volumen ovárico (el mayor)', 'mL') + '</div>' +
      c.chk('so-amh', 'AMH elevada según el laboratorio') +
      c.grupo('Exclusiones con resultado normal', c.chk('so-tsh', 'TSH') + c.chk('so-prl', 'Prolactina') + c.chk('so-ohp', '17-OH progesterona')) +
      '<div id="so-o1" class="resultados" aria-live="polite"></div>' +

      '<h3 class="sub">Metabolismo</h3>' +
      '<div class="form">' + c.campo('so-peso', 'Peso', 'kg') + c.campo('so-talla', 'Talla', 'cm', '0.5') +
        c.campo('so-glu', 'Glucemia en ayunas', 'mg/dL', '1') + c.campo('so-ins', 'Insulina en ayunas', 'µU/mL') +
        c.campo('so-h2', 'PTOG 75 g a las 2 h', 'mg/dL', '1') + c.campo('so-a1c', 'HbA1c', '%') + '</div>' +
      c.chk('so-emb', 'Planifica embarazo o tratamiento de fertilidad') +
      '<div id="so-o2" class="resultados" aria-live="polite"></div>' +
      '<p class="etiqueta">Algoritmo propio CaVeSal® · Basado en: Teede HJ et al. Guía internacional 2023 (JCEM 2023;108:2447-2469) · Teede HJ et al. Lancet 2026 · Matthews DR et al. Diabetologia 1985 · ADA Standards of Care · OMS 2025 · Guías CaVeSal® de HC: «SOMP», «Insulinorresistencia — HOMA-IR y PTOG en SOMP»</p>' +
      '<p class="orientativa">' + T.app.orientativa + '</p>' +
      '</div>' +
      '<div id="so-pos" hidden>' +
        '<h3 class="sub">Después de la menopausia</h3>' +
        '<p class="ayuda">El SOMP no se diagnostica de novo después de la menopausia: se apoya en el antecedente documentado. Los criterios de Rotterdam, la ecografía ovárica y la AMH ya no se usan.</p>' +
        '<div class="form">' + c.campo('sp-edad', 'Edad', 'años', '1') + '</div>' +
        c.chk('sp-ant', 'Antecedente documentado de SOMP (diagnóstico previo, oligo/anovulación crónica desde la juventud, hiperandrogenismo o historia reproductiva compatible)') +
        c.chk('sp-andro', 'Hiperandrogenismo de aparición reciente o rápidamente progresivo, o virilización') +
        '<div class="form">' + c.campo('sp-t', 'Testosterona total', '', '0.1') + c.sel('sp-tu', [['nmol', 'nmol/L'], ['ng', 'ng/dL']], 'Unidad') + '</div>' +
        '<div class="form">' + c.campo('sp-peso', 'Peso', 'kg') + c.campo('sp-talla', 'Talla', 'cm', '0.5') + c.campo('sp-cint', 'Circunferencia de cintura', 'cm', '0.5') +
          c.campo('sp-glu', 'Glucemia en ayunas', 'mg/dL', '1') + c.campo('sp-a1c', 'HbA1c', '%') + c.campo('sp-h2', 'PTOG 75 g a las 2 h', 'mg/dL', '1') + '</div>' +
        c.sel('sp-ut', [['', 'Elegí'], ['si', 'Con útero'], ['no', 'Sin útero']], 'Útero') +
        c.chk('sp-tev', 'Riesgo aumentado de TEV (antecedente personal o familiar, trombofilia u otro factor)') +
        '<div id="sp-o" class="resultados" aria-live="polite"></div>' +
        '<p class="etiqueta">Algoritmo propio CaVeSal® · Basado en: Aktoz F et al. (EMAS) Maturitas 2026;214:109119 (consenso de expertos, no encargado ni revisado externamente por pares; evidencia baja) · Teede HJ et al. Lancet 2026;407:2329-2339 · Teede HJ et al. JCEM 2023;108:2447-2469 · ADA Standards of Care · Guía CaVeSal® de HC: «SOMP (PMOS) tras la menopausia — Guía EMAS 2026»</p>' +
        '<p class="orientativa">' + T.app.orientativa + '</p>' +
      '</div>';

    var L = c.lector(cont), q = function (s) { return cont.querySelector(s); };
    function actualizarPos() {
      var d = { ant: L.c('sp-ant'), andro: L.c('sp-andro'), t: L.n('sp-t'), tu: L.v('sp-tu'), peso: L.n('sp-peso'), talla: L.n('sp-talla'), cintura: L.n('sp-cint'),
        glu: L.n('sp-glu'), a1c: L.n('sp-a1c'), h2: L.n('sp-h2'), utero: L.v('sp-ut'), tev: L.c('sp-tev') };
      var r = posmeno(d), h = [], k;
      h.push(F('Diagnóstico', '<strong>No se diagnostica SOMP de novo después de la menopausia</strong>',
        r.ant ? 'Con antecedente documentado: se maneja como antecedente de riesgo cardiometabólico.' : 'Sin antecedente documentado: el cuadro actual no se atribuye a SOMP.', r.ant ? 'ambar' : 'neutro'));
      if (r.andro) h.push(F('Hiperandrogenismo', '<strong>Alerta: hiperandrogenismo nuevo o progresivo</strong>', 'No atribuir a SOMP: descartar tumor ovárico o suprarrenal.', 'rojo'));
      if (r.t) {
        h.push(F('Testosterona total', '<strong>' + coma(r.t.nmol) + ' nmol/L · ' + coma(r.t.ng) + ' ng/dL</strong>',
          r.t.sobre ? 'Supera 5 nmol/L (≈144 ng/dL): señal de alerta del consenso EMAS. Correlacionar con la clínica y valorar descartar tumor ovárico o suprarrenal. Valor orientativo: no existe un umbral validado.'
                    : 'No supera 5 nmol/L (≈144 ng/dL). Valor orientativo del consenso EMAS: no existe un umbral validado.', r.t.nivel));
      }
      if (r.imc !== null) h.push(F('IMC', coma(r.imc), '', r.imc >= 30 ? 'naranja' : r.imc >= 25 ? 'ambar' : 'verde'));
      if (r.cintura) {
        h.push(F('Circunferencia de cintura', '<strong>' + coma(r.cintura.v) + ' cm</strong>' +
          c.ul([r.cintura.eu ? '80 cm o más: supera el umbral europeo' : 'Menos de 80 cm: no supera el umbral europeo',
                r.cintura.us ? '88 cm o más: supera el umbral de EE. UU.' : 'Menos de 88 cm: no supera el umbral de EE. UU.']),
          'No existe un umbral validado para la población paraguaya: interpretar con criterio clínico, junto con el IMC y el resto del perfil metabólico.',
          r.cintura.us ? 'naranja' : r.cintura.eu ? 'ambar' : 'verde'));
      }
      if (r.gl) h.push(F('Estado glucémico (ADA, fuera del embarazo)', c.ul(r.gl.items), r.gl.nota, r.gl.color));
      if (r.ant) {
        h.push(F('Seguimiento metabólico', c.ul(['Repetir cada 1 a 3 años: PTOG 75 g, glucemia en ayunas o HbA1c.', 'Perfil lipídico y presión arterial en cada control.',
          'El antecedente de SOMP se asocia con más diabetes tipo 2 (OR 3,45; IC 95 % 2,95–4,05).']), '', 'ambar'));
        h.push(F('Riesgo cardiovascular', c.ul(['SCORE2, SCORE2-OP y QRISK3 no incluyen el SOMP como variable y pueden subestimar el riesgo: tener en cuenta el antecedente.',
          'La THM no está indicada para la prevención cardiovascular primaria.']), '', 'neutro'));
        var th = ['El antecedente de SOMP no es una contraindicación de THM.'];
        if (r.transdermico) th.push('Preferir estradiol transdérmico (obesidad o riesgo de TEV).');
        if (r.endometrio) th.push('Con útero: protección endometrial con progestágeno sistémico o con SIU de levonorgestrel 52 mg (protección documentada en estudios hasta 2 años; autorizado hasta 4 años en algunos países; hasta 5 años fuera de ficha técnica).');
        if (r.faltaUtero) th.push('Indicar si tiene útero para definir la protección endometrial.');
        th.push('<a href="#thm">Calculadora de THM</a>');
        h.push(F('THM', c.ul(th), '', 'neutro'));
        h.push(F('Cáncer y hueso', 'Sin cribados adicionales de cáncer ni de osteoporosis solo por el antecedente de SOMP: seguir los programas habituales.', '', 'neutro'));
      }
      q('#sp-o').innerHTML = h.join('');
    }
    function etapa() {
      var pos = L.v('so-etapa') === 'pos';
      q('#so-pre').hidden = pos; q('#so-pos').hidden = !pos;
      if (pos) actualizarPos();
    }
    function actualizar() {
      if (L.v('so-etapa') === 'pos') { actualizarPos(); return; }
      var cr = criterios({ anosMenarca: L.n('so-men'), ciclo: L.v('so-ciclo'), anovReg: L.c('so-anov'), hirs: L.c('so-hirs'), bioq: L.c('so-bioq'), rfa: L.n('so-rfa'), vol: L.n('so-vol'), amhAlta: L.c('so-amh'), tsh: L.c('so-tsh'), prl: L.c('so-prl'), ohp: L.c('so-ohp') });
      var h = [];
      if (!cr) h.push(F('SOMP', 'Cargá los ciclos, el hiperandrogenismo o la morfología ovárica.', '', 'neutro'));
      else {
        h.push(F('Diagnóstico', '<strong>' + cr.tit + '</strong>' + (cr.fen ? ' · fenotipo ' + cr.fen : ''), '', cr.color));
        if (cr.notas.length) h.push(F('Notas', c.ul(cr.notas), '', cr.excl.length && cr.dx ? 'ambar' : 'neutro'));
      }
      q('#so-o1').innerHTML = h.join('');

      var im = imc(L.n('so-peso'), L.n('so-talla')), ho = homa(L.n('so-glu'), L.n('so-ins'));
      var gl = glucemia({ ay: L.n('so-glu'), h2: L.n('so-h2'), a1c: L.n('so-a1c') }), m = [];
      if (im !== null) m.push(F('IMC', coma(im), '', im >= 30 ? 'naranja' : im >= 25 ? 'ambar' : 'verde'));
      if (ho !== null) m.push(F('HOMA-IR', '<strong>' + coma(ho) + '</strong>', 'Glucemia (mg/dL) × insulina (µU/mL) / 405. Sin punto de corte universal: varía según población, IMC y método de insulina. La guía 2023 no recomienda medir insulina ni HOMA-IR en la práctica de rutina; usarlo como dato descriptivo.', 'neutro'));
      if (gl) m.push(F('Estado glucémico (ADA, fuera del embarazo)', c.ul(gl.items), gl.nota, gl.color));
      if (cr && cr.dx) m.push(F('Conducta', c.ul(conducta({ cr: cr, imc: im, h2: L.n('so-h2'), embarazo: L.c('so-emb'), adol: cr.adol })), '', 'ambar'));
      q('#so-o2').innerHTML = m.join('');
    }
    cont.addEventListener('input', actualizar);
    cont.addEventListener('change', function () { etapa(); actualizar(); });
    actualizar();
  }

  w.GYN = w.GYN || {};
  w.GYN.somp = { criterios: criterios, homa: homa, glucemia: glucemia, imc: imc, conducta: conducta, posmeno: posmeno, tConvertir: tConvertir, render: render };
})(window);
