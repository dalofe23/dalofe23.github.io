// Revisor de datos personales: todo ocurre en el navegador, no se envía nada.
(function () {
  'use strict';

  function luhn(num) {
    var digits = num.replace(/\D/g, '');
    if (digits.length < 13 || digits.length > 19) return false;
    var sum = 0, dbl = false;
    for (var i = digits.length - 1; i >= 0; i--) {
      var d = +digits[i];
      if (dbl) { d *= 2; if (d > 9) d -= 9; }
      sum += d; dbl = !dbl;
    }
    return sum % 10 === 0;
  }

  var LETRAS = 'TRWAGMYFPDXBNJZSQVHLCKE';
  function dniValido(txt) {
    var t = txt.replace(/[\s-]/g, '').toUpperCase();
    var m = t.match(/^([XYZ]?)(\d{7,8})([A-Z])$/);
    if (!m) return false;
    var num = m[1] ? ({ X: '0', Y: '1', Z: '2' })[m[1]] + m[2] : m[2];
    if (num.length !== 8) return false;
    return LETRAS[+num % 23] === m[3];
  }

  // Orden importante: lo más específico primero.
  var REGLAS = [
    { tipo: 'IBAN', marca: '[IBAN]', re: /\bES\d{2}(?:[ -]?\d{4}){5}\b/gi, nota: 'Número de cuenta bancaria.' },
    { tipo: 'Tarjeta', marca: '[TARJETA]', re: /\b(?:\d[ -]?){12,18}\d\b/g, ok: luhn, nota: 'Número de tarjeta.' },
    { tipo: 'Correo', marca: '[CORREO]', re: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, nota: 'Dirección de correo electrónico.' },
    { tipo: 'DNI / NIE', marca: '[DNI]', re: /\b[XYZxyz]?\d{7,8}[ -]?[A-Za-z]\b/g, ok: dniValido, nota: 'Documento de identidad.' },
    { tipo: 'Teléfono', marca: '[TELÉFONO]', re: /(?:\+34[ -]?)?\b(?:[6789]\d{2}(?:[ .-]?\d{3}[ .-]?\d{3}|[ .-]?\d{2}[ .-]?\d{2}[ .-]?\d{2})|[89]\d[ .-]?\d{3}[ .-]?\d{2}[ .-]?\d{2})\b/g, ok: function (t) { return t.replace(/\D/g, '').replace(/^34/, '').length === 9; }, nota: 'Número de teléfono (o un número de 9 cifras que lo parece).' },
    { tipo: 'Matrícula', marca: '[MATRÍCULA]', re: /\b\d{4}[ -]?[BCDFGHJKLMNPRSTVWXYZ]{3}\b/g, nota: 'Matrícula de coche.' },
    { tipo: 'Dirección', marca: '[DIRECCIÓN]', re: /\b(?:calle|c\/|avda\.?|avenida|plaza|pza\.?|paseo|camino|carretera|ronda|travesía)\s+[^\n,.;]{2,40}?,?\s*(?:n[º°o]\.?\s*)?\d{1,4}[a-z]?\b/gi, nota: 'Calle y número.' },
    { tipo: 'Fecha', marca: '[FECHA]', re: /\b(?:0?[1-9]|[12]\d|3[01])[\/.-](?:0?[1-9]|1[0-2])[\/.-](?:19|20)\d{2}\b/g, nota: 'Fecha completa. Si es de nacimiento, quítala.' }
  ];

  function analizar(texto) {
    var hallazgos = [];
    var ocupado = new Array(texto.length).fill(false);
    REGLAS.forEach(function (r) {
      r.re.lastIndex = 0;
      var m;
      while ((m = r.re.exec(texto)) !== null) {
        var ini = m.index, fin = ini + m[0].length;
        if (r.ok && !r.ok(m[0])) continue;
        var libre = true;
        for (var i = ini; i < fin; i++) if (ocupado[i]) { libre = false; break; }
        if (!libre) continue;
        for (var j = ini; j < fin; j++) ocupado[j] = true;
        hallazgos.push({ ini: ini, fin: fin, valor: m[0], regla: r });
      }
    });
    hallazgos.sort(function (a, b) { return a.ini - b.ini; });
    return hallazgos;
  }

  function esc(s) {
    return s.replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function render(texto, hallazgos) {
    var marcado = '', limpio = '', pos = 0;
    hallazgos.forEach(function (h) {
      marcado += esc(texto.slice(pos, h.ini)) + '<mark title="' + esc(h.regla.tipo) + '">' + esc(h.valor) + '</mark>';
      limpio += texto.slice(pos, h.ini) + h.regla.marca;
      pos = h.fin;
    });
    marcado += esc(texto.slice(pos));
    limpio += texto.slice(pos);
    return { marcado: marcado, limpio: limpio };
  }

  if (typeof document === 'undefined') {
    if (typeof module !== 'undefined') module.exports = { analizar: analizar, render: render };
    return;
  }

  var entrada = document.getElementById('rv-texto');
  if (!entrada) return;
  var resumen = document.getElementById('rv-resumen');
  var marcado = document.getElementById('rv-marcado');
  var salida = document.getElementById('rv-salida');
  var EJEMPLO = 'Hola, soy Marta. Te paso mis datos para que me ayudes con la reclamación: mi DNI es 12345678Z, vivo en calle Mayor 14, 3ºB, y mi móvil es 612 345 678. El cargo me lo hicieron el 05/11/2026 en la cuenta ES91 2100 0418 4502 0005 1332. Escríbeme a marta.ejemplo@correo.es si necesitas algo más.';

  function actualizar() {
    var texto = entrada.value;
    if (!texto.trim()) {
      resumen.innerHTML = '<p>Pega un texto para revisarlo.</p>';
      marcado.innerHTML = '';
      salida.textContent = 'Aquí aparecerá tu texto con los datos sustituidos por marcadores.';
      return;
    }
    var h = analizar(texto);
    var r = render(texto, h);
    marcado.innerHTML = r.marcado;
    salida.textContent = r.limpio;
    if (!h.length) {
      resumen.innerHTML = '<p><strong>No he encontrado datos con formato reconocible.</strong> Revisa tú los nombres, empresas y detalles que puedan identificar a alguien: eso no lo detecta ninguna herramienta automática.</p>';
      return;
    }
    var cuenta = {};
    h.forEach(function (x) { cuenta[x.regla.tipo] = (cuenta[x.regla.tipo] || 0) + 1; });
    var items = Object.keys(cuenta).map(function (k) {
      var regla = REGLAS.filter(function (r) { return r.tipo === k; })[0];
      return '<li><strong>' + esc(k) + '</strong> (' + cuenta[k] + '): ' + esc(regla.nota) + '</li>';
    }).join('');
    resumen.innerHTML = '<p><strong>He encontrado ' + h.length + ' dato' + (h.length === 1 ? '' : 's') + ' que conviene quitar:</strong></p><ul>' + items + '</ul><p>Los nombres de personas no los detecto: cámbialos tú por algo como [NOMBRE].</p>';
  }

  entrada.addEventListener('input', actualizar);
  var btnEj = document.getElementById('rv-ejemplo');
  if (btnEj) btnEj.addEventListener('click', function () { entrada.value = EJEMPLO; actualizar(); });
  var btnBorrar = document.getElementById('rv-borrar');
  if (btnBorrar) btnBorrar.addEventListener('click', function () { entrada.value = ''; actualizar(); entrada.focus(); });
  actualizar();
}());
