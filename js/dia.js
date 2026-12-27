/* El sol y la luna van en extremos opuestos de una misma órbita: al girarla (scroll, arrastre, flechas o sola al abrir)
   el sol sale por la izquierda, se oculta por la derecha y la luna sube. Todo depende de p = avance del scroll. */
(function () {
  "use strict";
  var $ = function (id) { return document.getElementById(id); };
  var dia = $("dia"), esc = $("escenario"), asa = $("asa"), GIRO = +dia.dataset.giro || 285, INICIO = 165;
  // data-giro: grados que recorre el sol (285 llega a la noche; 160 termina al ocaso). data-claro: cuándo se aclara el texto. data-pausa: alto para leer
  var CLARO = (dia.dataset.claro || ".47 .54").split(" ").map(Number), PAUSA = +dia.dataset.pausa || .35;
  // En pantallas anchas: data-horizonte (en #dia) sube el centro de la órbita y data-ancho="de a" (en cada .aparece) cambia sus tiempos,
  // para que el sol nunca pase por encima del texto
  var HORIZONTE = +dia.dataset.horizonte || .5;
  var reducido = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var textos = Array.prototype.map.call(document.querySelectorAll(".aparece"), function (e) { 
    var alto = [+e.dataset.de, +e.dataset.a || 0], ancho = (e.dataset.ancho || "").split(" ").map(Number);
    return { e: e, alto: alto, ancho: e.dataset.ancho ? [ancho[0], ancho[1] || 0] : alto };
  });
  var W, H, cx, cy, rx, ry, visto = 0, pedido = 0;

  function s(a, b, x) { var t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function recorrido() { return Math.max(1, dia.offsetHeight - H); }
  function meta() { return Math.min(1, Math.max(0, scrollY / recorrido())); }
  function ir(p) { window.scrollTo({ top: Math.min(1, Math.max(0, p)) * recorrido(), behavior: "instant" }); }

  function medir() {
    W = esc.clientWidth; H = esc.clientHeight;
    cx = W / 2; cy = H * (W < H ? .5 : HORIZONTE); rx = W * .4; ry = W < H ? H * .43 : cy - H * .11;
    estrellas(); pintar(visto);
  }
  function estrellas() {
    var c = $("estrellas"), d = Math.min(2, devicePixelRatio || 1), g = c.getContext("2d"), n = 7;
    function azar() { n = (n * 16807) % 2147483647; return n / 2147483647; }
    c.width = W * d; c.height = H * d; g.scale(d, d);
    for (var i = 0; i < Math.min(260, W * H / 3200); i++) {
      g.globalAlpha = .3 + azar() * .7; g.fillStyle = azar() < .2 ? "#FFE9C4" : "#F4F7FF";
      g.beginPath(); g.arc(azar() * W, azar() * H * .56, .4 + azar() * azar() * 1.5, 0, 7); g.fill();
    }
  }
  function lugar(grados) { var r = grados * Math.PI / 180; return [cx + rx * Math.cos(r), cy - ry * Math.sin(r), Math.sin(r)]; }

  function pintar(p) {
    var sol = lugar(INICIO - GIRO * p), luna = lugar(INICIO - GIRO * p + 180), e = sol[2], tarde = INICIO - GIRO * p < 80;
    var ocaso = tarde ? s(.55, .05, e) : 0, noche = tarde ? s(.02, -.55, e) : 0;
    $("sol").style.transform = "translate(" + sol[0] + "px," + sol[1] + "px)";
    $("luna").style.transform = "translate(" + luna[0] + "px," + luna[1] + "px)";
    // La acuarela de los montes es traslúcida: el astro se desvanece al llegar a la cresta
    $("sol").style.opacity = s(-.08, .14, e);
    $("luna").style.opacity = tarde ? s(-.02, .2, luna[2]) : 0;
    $("sol").style.setProperty("--rojo", ocaso);
    $("alba").style.opacity = tarde ? 0 : 1 - s(.3, .85, e);
    $("ocaso").style.opacity = ocaso;
    $("noche").style.opacity = noche;
    $("estrellas").style.opacity = noche;
    $("montes-noche").style.opacity = Math.max(noche, ocaso * .35);
    esc.style.setProperty("--noche", noche);
    esc.style.setProperty("--ocaso", ocaso);
    esc.style.setProperty("--claro", s(CLARO[0], CLARO[1], p));
    var astro = e > -.08 ? sol : luna, lado = (astro[0] - cx) / rx;
    $("reflejo").setAttribute("cx", 450 + lado * 105);
    $("reflejo").setAttribute("opacity", .35 + .5 * Math.abs(astro[2]));
    $("sombra-copa").setAttribute("cx", 450 - lado * 85);
    textos.forEach(function (t) {
      var v = W < H ? t.alto : t.ancho, o = s(v[0], v[0] + .08, p) * (v[1] ? 1 - s(v[1], v[1] + .06, p) : 1);
      t.e.style.setProperty("--o", o);
      t.e.style.visibility = o < .02 ? "hidden" : "visible";
    });
    asa.style.transform = "translate(" + astro[0] + "px," + astro[1] + "px)";
    asa.setAttribute("aria-valuenow", Math.round(p * 100));
    asa.setAttribute("aria-valuetext", noche > .5 ? "Noche" : ocaso > .5 ? "Atardecer" : "Día");
    $("pista").style.setProperty("--o", 1 - s(.02, .1, p));
  }
  // El cuadro persigue al scroll con suavidad
  function cuadro() {
    pedido = 0;
    var m = meta(), d = m - visto;
    visto = reducido || Math.abs(d) < .0004 ? m : visto + d * .16;
    pintar(visto);
    if (visto !== m) pedir();
  }
  function pedir() { if (!pedido) pedido = requestAnimationFrame(cuadro); }

  // Arrastre: el ángulo del dedo alrededor de la órbita
  var ang = null;
  function angulo(e) { var r = esc.getBoundingClientRect(); return Math.atan2((cy - (e.clientY - r.top)) / ry, (e.clientX - r.left - cx) / rx) * 180 / Math.PI; }
  asa.addEventListener("pointerdown", function (e) { ang = angulo(e); asa.setPointerCapture(e.pointerId); });
  asa.addEventListener("pointermove", function (e) {
    if (ang === null) return;
    var a = angulo(e), d = ((ang - a + 540) % 360) - 180;
    ang = a; ir(meta() + d / GIRO);
  });
  ["pointerup", "pointercancel"].forEach(function (t) { asa.addEventListener(t, function () { ang = null; }); });
  asa.addEventListener("keydown", function (e) {
    var d = { ArrowRight: .03, ArrowUp: .03, ArrowLeft: -.03, ArrowDown: -.03 }[e.key];
    if (d) { e.preventDefault(); ir(meta() + d); }
  });

  // Al abrir, el día avanza solo: se detiene a mediodía para leer y sigue hasta la noche. Cualquier gesto lo suspende.
  var solo = false;
  function parar() { solo = false; }
  ["wheel", "touchstart", "pointerdown", "keydown"].forEach(function (t) { addEventListener(t, parar, { passive: true }); });
  function avanzar(a, ms, luego) {
    var de = meta(), t0 = performance.now();
    requestAnimationFrame(function paso(t) {
      if (!solo) return;
      var k = Math.min(1, Math.max(0, (t - t0) / ms));
      ir(de + (a - de) * (k < .5 ? 2 * k * k : 1 - Math.pow(2 - 2 * k, 2) / 2));
      if (k < 1) requestAnimationFrame(paso); else if (luego) luego();
    });
  }
  function empezar() {
    medir();
    if (reducido) return;
    solo = true;
    setTimeout(function () { avanzar(PAUSA, 9000, function () { setTimeout(function () { avanzar(1, GIRO * 49); }, 2600); }); }, 1300);
  }

  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", function () { medir(); pedir(); });
  medir();
  if (document.documentElement.classList.contains("sellado")) document.addEventListener("invitacion:abierta", empezar, { once: true });
  else empezar();
})();
