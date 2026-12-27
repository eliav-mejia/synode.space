/* Portada de la 0004: el sol avanza solo con el scroll normal de la página, hacia arriba o hacia abajo.
   A diferencia de js/dia.js no hay asa que arrastrar, ni avance automático: este archivo nunca mueve el scroll ni escucha toques.
   Por cuadro solo cambia transform y opacity, y solo lo que cambió, para que Safari no tenga que repintar la escena. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var dia = $("dia"), esc = $("escenario"), sol = $("sol");
  var reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  // [grados al empezar, grados que recorre, el texto se aclara de, a]. En pantallas anchas el sol empieza casi a mediodía, entre los dos textos
  var ALTO = [165, 160, .84, .93], ANCHO = [105, 100, .74, .89];
  var textos = Array.prototype.map.call(document.querySelectorAll(".aparece"), function (e) {
    function par(t) { var v = (t || "").split(" ").map(Number); return [v[0], v[1] || 0]; }
    return { e: e, alto: par(e.dataset.t), ancho: par(e.dataset.ancho || e.dataset.t), o: -1 };
  });
  var W = 0, H = 0, modo, cx, cy, rx, ry, visto = 0, antes = 0, pedido = 0, previo = {};

  function s(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function meta() { return Math.min(1, Math.max(0, -dia.getBoundingClientRect().top / Math.max(1, dia.offsetHeight - H))); }
  function cambia(clave, v, fn) { v = Math.round(v * 1000) / 1000; if (previo[clave] !== v) { previo[clave] = v; fn(v); } }
  function opaco(id, v) { cambia(id, v, function (o) { $(id).style.opacity = o; }); }

  // La barra de direcciones dispara «resize» a media deslizada: solo se mide de nuevo si el escenario cambió de verdad
  function medir() {
    var w = esc.clientWidth, h = esc.clientHeight;
    if (w === W && h === H) return;
    W = w; H = h; modo = W < H ? ALTO : ANCHO;
    cx = W / 2; cy = H * (W < H ? .5 : .36); rx = W * .4; ry = W < H ? H * .43 : cy - H * .11;
    pintar(visto);
  }

  function pintar(p) {
    var g = modo[0] - modo[1] * p, r = g * Math.PI / 180, e = Math.sin(r), tarde = g < 80, ocaso = tarde ? s(.55, .05, e) : 0;
    sol.style.transform = "translate3d(" + (cx + rx * Math.cos(r)).toFixed(1) + "px," + (cy - ry * e).toFixed(1) + "px,0)";
    opaco("sol", s(-.08, .14, e));
    opaco("sol-rojo", ocaso);
    opaco("alba", tarde ? 0 : 1 - s(.3, .85, e));
    opaco("ocaso", ocaso);
    opaco("montes-noche", ocaso * .35);
    opaco("patio-tarde", ocaso * .8);
    opaco("patio-luces", ocaso * .45);
    cambia("claro", s(modo[2], modo[3], p), function (v) { esc.style.setProperty("--claro", v); esc.classList.toggle("claro", v > .5); });
    textos.forEach(function (t) {
      var v = W < H ? t.alto : t.ancho, o = s(v[0], v[0] + .08, p) * (v[1] ? 1 - s(v[1], v[1] + .06, p) : 1);
      o = Math.round(o * 1000) / 1000;
      if (o === t.o) return;
      t.o = o;
      t.e.style.setProperty("--o", o);
      t.e.style.visibility = o < .02 ? "hidden" : "visible";
    });
  }

  // El sol alcanza al scroll con suavidad. Por tiempo y no por cuadro: igual a 30 (ahorro de batería), 60 o 120 Hz
  function cuadro(ahora) {
    pedido = 0;
    var m = meta(), d = m - visto, dt = antes ? Math.min(64, ahora - antes) : 16;
    visto = reducido || Math.abs(d) < .0005 ? m : visto + d * (1 - Math.exp(-dt / 70));
    pintar(visto);
    if (visto !== m) { antes = ahora; pedir(); } else antes = 0;
  }
  function pedir() { if (!pedido) pedido = requestAnimationFrame(cuadro); }

  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", function () { medir(); pedir(); }, { passive: true });
  medir(); pedir();
})();
