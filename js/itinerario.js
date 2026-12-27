/* Línea de tiempo del itinerario (0006). Solo observa el scroll normal: nunca lo mueve ni escucha toques.
   La línea se llena hasta la altura de lectura, cada momento se enciende al alcanzarlo y se queda encendido. */
(function () {
  "use strict";
  var itin = document.querySelector(".itin");
  if (!itin) return;
  var panel = itin.querySelector(".itin__panel"), lista = itin.querySelector(".itin__lista"), via = itin.querySelector(".itin__via");
  var luz = itin.querySelector(".itin__luz"), cuenta = itin.querySelector(".itin__cuenta");
  var momentos = Array.prototype.slice.call(itin.querySelectorAll(".momento")), flores = Array.prototype.slice.call(itin.querySelectorAll(".flor"));
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches, LECTURA = .66;

  // Cada trazo mide 1, así el dibujo de los iconos es solo CSS
  itin.querySelectorAll(".momento svg *").forEach(function (e) { if (e.getTotalLength) e.setAttribute("pathLength", 1); });

  // ---------- Marco: la placa de la tarjeta, alargada con puntas a los lados ----------
  var NS = "http://www.w3.org/2000/svg", marco = document.createElementNS(NS, "svg"), piezas = {};
  marco.setAttribute("class", "itin__marco"); marco.setAttribute("aria-hidden", "true");
  marco.innerHTML = '<defs><linearGradient id="vino" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#3D020B"/><stop offset=".5" stop-color="#520512"/><stop offset="1" stop-color="#3D020B"/></linearGradient></defs>';
  [["s2", "rgba(70,40,20,.10)", 0, 15], ["s1", "rgba(70,40,20,.20)", 0, 6], ["f", "url(#vino)", 0, 0]].forEach(function (x) {
    var p = document.createElementNS(NS, "path"); p.setAttribute("fill", x[1]); p.setAttribute("transform", "translate(" + x[2] + " " + x[3] + ")"); marco.appendChild(p); piezas[x[0]] = p;
  });
  piezas.l = document.createElementNS(NS, "path");
  piezas.l.setAttribute("fill", "none"); piezas.l.setAttribute("stroke", "#F6EAD3"); marco.appendChild(piezas.l);
  panel.insertBefore(marco, panel.firstChild);

  function trazo(W, H, m) {
    var w = W - 2 * m, h = H - 2 * m, u = w / 1000, U = W / 1000;
    // Las puntas se miden sobre el borde de fuera, para que el filete interior corra siempre paralelo
    var tramos = Math.max(1, Math.round((H - 750 * U) / (W * 1.9))), S = (H - 750 * U) / tramos, y0 = 375 * U - m;
    var punta = Math.min(110 * U, S * .14), pts = [];
    // Mitad derecha, de arriba abajo: [c1, c2, fin] en px; la izquierda es su espejo
    function c(a, b, d, e, f, g) { pts.push([a, b, d, e, f, g]); }
    c(520 * u, 28 * u, 548 * u, 46 * u, 590 * u, 46 * u);
    c(640 * u, 46 * u, 650 * u, 22 * u, 710 * u, 22 * u);
    c(800 * u, 22 * u, 868 * u, 90 * u, 850 * u, 205 * u);
    c(930 * u, 205 * u, 1000 * u, 270 * u, 1000 * u, y0);
    for (var i = 0; i < tramos; i++) {
      var y = y0 + i * S, q = y + S / 2, k = S / 2 - punta;
      c(1000 * u, y + k * .5, 952 * u, y + k * .55, 952 * u, y + k);
      c(952 * u, q - punta * .4, 968 * u, q - punta * .18, 1000 * u, q);
      c(968 * u, q + punta * .18, 952 * u, q + punta * .4, 952 * u, q + punta);
      c(952 * u, q + punta + k * .45, 1000 * u, q + punta + k * .5, 1000 * u, y + S);
    }
    c(1000 * u, h - 270 * u, 930 * u, h - 205 * u, 850 * u, h - 205 * u);
    c(868 * u, h - 90 * u, 800 * u, h - 22 * u, 710 * u, h - 22 * u);
    c(650 * u, h - 22 * u, 640 * u, h - 46 * u, 590 * u, h - 46 * u);
    c(548 * u, h - 46 * u, 520 * u, h - 28 * u, 500 * u, h);
    function n(v) { return (v + m).toFixed(1); }
    var d = "M" + n(500 * u) + " " + n(0);
    pts.forEach(function (p) { d += "C" + p.map(n).join(" "); });
    for (var j = pts.length - 1; j >= 0; j--) {
      var p = pts[j], ini = j ? pts[j - 1].slice(4) : [500 * u, 0];
      d += "C" + [w - p[2], p[3], w - p[0], p[1], w - ini[0], ini[1]].map(n).join(" ");
    }
    return d + "Z";
  }
  function enmarcar() {
    var W = panel.clientWidth, H = panel.clientHeight;
    if (!W || !H) return;
    marco.setAttribute("viewBox", "0 0 " + W + " " + H);
    var d = trazo(W, H, 0);
    piezas.f.setAttribute("d", d); piezas.s1.setAttribute("d", d); piezas.s2.setAttribute("d", d);
    piezas.l.setAttribute("d", trazo(W, H, Math.max(7, W * .017))); piezas.l.setAttribute("stroke-width", Math.max(1.4, W * .0042).toFixed(2));
    panel.classList.add("con-marco");
  }

  // ---------- Destellos: solo al bajar ----------
  var reserva = [], turno = 0, MAX = .55;
  if (!quieto && lista.animate) for (var i = 0; i < 26; i++) { var e = document.createElement("i"); e.className = "chispa"; e.setAttribute("aria-hidden", "true"); lista.appendChild(e); reserva.push(e); }
  function chispa(x, y, dx, dy, ms, espera) {
    if (!reserva.length) return;
    var t = .35 + Math.random() * .75, g = Math.random() * 60, a = MAX * (.55 + Math.random() * .45);
    function en(f, z) { return "translate3d(" + (x + dx * f).toFixed(1) + "px," + (y + dy * f).toFixed(1) + "px,0) rotate(" + (g * (1 + f)).toFixed(0) + "deg) scale(" + (t * z).toFixed(2) + ")"; }
    reserva[turno = (turno + 1) % reserva.length].animate([{ transform: en(0, .2), opacity: 0 }, { transform: en(.45, 1), opacity: a, offset: .35 }, { transform: en(1, .3), opacity: 0 }], { duration: ms, delay: espera || 0, easing: "ease-out", fill: "backwards" });
  }
  function rafaga(m) {
    var ic = m.querySelector(".momento__icono svg"), a = ic.getBoundingClientRect(), b = lista.getBoundingClientRect(), x = a.left - b.left + a.width / 2, y = a.top - b.top + a.height / 2;
    for (var i = 0; i < 9; i++) { var g = i / 9 * 6.283 + Math.random() * .5, r = a.width * (.42 + Math.random() * .12); chispa(x + Math.cos(g) * r, y + Math.sin(g) * r, Math.cos(g) * 16, Math.sin(g) * 16 - 6, 1500 + Math.random() * 700, 250 + i * 70); }
  }

  // ---------- Avance ----------
  var pedido = 0, antes = null, ultima = 0;
  function cuadro(ahora) {
    pedido = 0;
    var r = lista.getBoundingClientRect(), vh = innerHeight;
    if (r.top > vh * 1.6 && !antes) return;
    var y = Math.min(r.height, Math.max(0, vh * LECTURA - r.top)), baja = antes !== null && y > antes + 1;
    luz.style.transform = "scaleY(" + (y / r.height).toFixed(4) + ")";
    cuenta.style.transform = "translate3d(0," + y.toFixed(1) + "px,0)";
    if (baja && y < r.height && ahora - ultima > 85) {
      ultima = ahora;
      for (var i = 0; i < 2; i++) chispa(r.width / 2, y, (Math.random() - .5) * 64, 8 - Math.random() * 40, 1100 + Math.random() * 600);
    }
    antes = y;
    momentos.forEach(function (m) {
      if (m.vivo || y < m.offsetTop + m.offsetHeight * .42) return;
      m.vivo = true; m.classList.add("vivo");
      if (r.top + m.offsetTop + m.offsetHeight > 0) rafaga(m);
    });
    flores.forEach(function (f) { if (!f.lista && f.getBoundingClientRect().top < vh * .82) { f.lista = true; f.classList.add("abierta"); } });
  }
  function pedir() { if (!pedido) pedido = requestAnimationFrame(cuadro); }

  enmarcar();
  if (window.ResizeObserver) new ResizeObserver(function () { enmarcar(); pedir(); }).observe(panel); else addEventListener("resize", enmarcar);
  addEventListener("scroll", pedir, { passive: true });
  addEventListener("resize", pedir, { passive: true });
  pedir();
})();
