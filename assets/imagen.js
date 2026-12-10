// Generador de prompts para imágenes: todo ocurre en el navegador, no se envía nada.
(function () {
  'use strict';
  var form = document.getElementById('img-builder');
  var out = document.getElementById('img-output');
  if (!form || !out) return;

  var EN = {
    estilo: { 'fotografía realista': 'realistic photograph', 'ilustración digital': 'digital illustration', 'acuarela': 'watercolor painting', 'pintura al óleo': 'oil painting', 'render 3D': '3D render', 'estilo anime': 'anime style', 'pixel art': 'pixel art', 'dibujo a lápiz': 'pencil sketch', 'minimalista plano': 'flat minimalist illustration' },
    encuadre: { 'primer plano': 'close-up shot', 'plano medio': 'medium shot', 'plano general': 'wide shot', 'vista cenital': 'top-down view', 'contrapicado': 'low-angle shot' },
    luz: { 'luz natural de día': 'natural daylight', 'hora dorada': 'golden hour light', 'luz de estudio suave': 'soft studio lighting', 'neón nocturno': 'neon lights at night', 'día nublado, luz suave': 'overcast soft light', 'contraluz': 'backlit' },
    formato: { '1:1': 'square format', '9:16': 'vertical 9:16 format', '16:9': 'horizontal 16:9 format', '4:5': '4:5 portrait format' }
  };
  var EJEMPLOS = {
    producto: { sujeto: 'una taza de cerámica artesanal color verde agua', escena: 'sobre una mesa de madera clara junto a una ventana, con vapor saliendo del café', estilo: 'fotografía realista', encuadre: 'primer plano', luz: 'luz natural de día', ambiente: 'tonos cálidos y suaves, ambiente tranquilo de mañana', formato: '4:5', evitar: 'texto, logotipos, manos deformadas' },
    portada: { sujeto: 'un faro solitario en un acantilado', escena: 'durante una tormenta, con olas rompiendo abajo', estilo: 'pintura al óleo', encuadre: 'plano general', luz: 'contraluz', ambiente: 'colores azules y grises, dramático', formato: '9:16', evitar: 'texto, personas' },
    infantil: { sujeto: 'un erizo pequeño con bufanda roja', escena: 'leyendo un libro bajo una seta gigante en un bosque', estilo: 'acuarela', encuadre: 'plano medio', luz: 'hora dorada', ambiente: 'tierno, colores pastel', formato: '1:1', evitar: 'texto' }
  };

  var EJEMPLOS_EN = {
    producto: { sujeto: 'a handmade aqua-green ceramic mug', escena: 'on a light wooden table next to a window, with steam rising from the coffee', ambiente: 'warm soft tones, calm morning mood', evitar: 'text, logos, deformed hands' },
    portada: { sujeto: 'a lonely lighthouse on a cliff', escena: 'during a storm, with waves crashing below', ambiente: 'blue and grey colors, dramatic', evitar: 'text, people' },
    infantil: { sujeto: 'a small hedgehog wearing a red scarf', escena: 'reading a book under a giant mushroom in a forest', ambiente: 'cute, pastel colors', evitar: 'text' }
  };
  function v(n) { var el = form.elements[n]; return el && el.value ? el.value.trim() : ''; }
  function on(n) { var el = form.elements[n]; return !!(el && el.checked); }

  function build() {
    if (!v('sujeto')) return '';
    var ingles = v('idioma') === 'en';
    var partes = [];
    if (ingles) {
      partes.push(v('estilo') ? (EN.estilo[v('estilo')] || v('estilo')) + ' of ' + v('sujeto') : v('sujeto'));
      if (v('escena')) partes.push(v('escena'));
      if (v('encuadre')) partes.push(EN.encuadre[v('encuadre')] || v('encuadre'));
      if (v('luz')) partes.push(EN.luz[v('luz')] || v('luz'));
      if (v('ambiente')) partes.push(v('ambiente'));
      if (v('formato') && !on('mj')) partes.push(EN.formato[v('formato')]);
      partes.push('high detail');
      var txt = partes.join(', ').replace(/^(.)/, function (c) { return c.toUpperCase(); }) + '.';
      if (v('evitar')) txt += on('mj') ? ' --no ' + v('evitar') : ' Avoid: ' + v('evitar') + '.';
      if (on('mj') && v('formato')) txt += ' --ar ' + v('formato');
      return txt;
    }
    if (v('estilo')) partes.push(v('estilo').replace(/^(.)/, function (c) { return c.toUpperCase(); }) + ' de ' + v('sujeto'));
    else partes.push(v('sujeto').replace(/^(.)/, function (c) { return c.toUpperCase(); }));
    if (v('escena')) partes.push(v('escena'));
    if (v('encuadre')) partes.push(v('encuadre'));
    if (v('luz')) partes.push(v('luz'));
    if (v('ambiente')) partes.push(v('ambiente'));
    if (v('formato') && !on('mj')) partes.push('formato ' + v('formato'));
    partes.push('mucho detalle');
    var es = partes.join(', ') + '.';
    if (v('evitar')) es += on('mj') ? ' --no ' + v('evitar') : ' Evita: ' + v('evitar') + '.';
    if (on('mj') && v('formato')) es += ' --ar ' + v('formato');
    return es;
  }

  function update() { out.textContent = build() || 'Escribe al menos qué quieres que aparezca y aquí saldrá tu prompt.'; }
  form.addEventListener('input', update);
  form.addEventListener('change', update);
  form.addEventListener('reset', function () { setTimeout(update, 0); });
  Array.prototype.forEach.call(form.querySelectorAll('[data-ejemplo]'), function (b) {
    b.addEventListener('click', function () {
      var id = b.getAttribute('data-ejemplo');
      var ej = EJEMPLOS[id];
      Object.keys(ej).forEach(function (k) { if (form.elements[k]) form.elements[k].value = ej[k]; });
      if (v('idioma') === 'en') Object.keys(EJEMPLOS_EN[id]).forEach(function (k) { form.elements[k].value = EJEMPLOS_EN[id][k]; });
      update();
    });
  });
  update();
}());
