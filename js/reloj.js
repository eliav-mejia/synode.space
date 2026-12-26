/* Reloj de fichas: cuenta regresiva retro que cambia de hoja como los tableros de estación.
   Uso: <div data-reloj></div>; la fecha sale de window.BODA.fecha. Los estilos van en la página que lo usa. */
(function () {
  "use strict";
  var caja = document.querySelector("[data-reloj]");
  var fecha = new Date((window.BODA || {}).fecha || "");
  if (!caja || isNaN(fecha)) return;
  var quieto = matchMedia("(prefers-reduced-motion: reduce)").matches;

  function pieza(clase) {
    var p = document.createElement("span"), n = document.createElement("b");
    p.className = "ficha__" + clase; p.appendChild(n);
    return p;
  }
  var fichas = ["Días", "Horas", "Minutos", "Segundos"].map(function (nombre) {
    var u = document.createElement("div"), f = document.createElement("div"), l = document.createElement("span");
    u.className = "reloj__unidad"; f.className = "ficha"; l.className = "reloj__nombre"; l.textContent = nombre;
    u.setAttribute("aria-hidden", "true");
    var p = ["sup", "inf", "cae", "llega"].map(pieza);
    p.forEach(function (x) { f.appendChild(x); });
    u.appendChild(f); u.appendChild(l); caja.appendChild(u);
    return { f: f, n: p.map(function (x) { return x.firstChild; }), v: null };
  });
  caja.setAttribute("role", "timer");

  function poner(t, v) {
    if (t.v === v) return;
    var antes = t.v === null ? v : t.v;
    t.v = v;
    // Fijas: arriba el número nuevo y abajo el anterior; las dos hojas móviles completan el giro
    t.n[0].textContent = v; t.n[1].textContent = antes; t.n[2].textContent = antes; t.n[3].textContent = v;
    if (antes === v || quieto) { t.n[1].textContent = v; return; }
    t.f.classList.remove("gira"); void t.f.offsetWidth; t.f.classList.add("gira");
  }
  function dos(n) { return String(n).padStart(2, "0"); }
  function tic() {
    var s = Math.max(0, Math.floor((fecha - Date.now()) / 1000));
    var v = [Math.floor(s / 86400), Math.floor(s / 3600) % 24, Math.floor(s / 60) % 60, s % 60];
    v.forEach(function (n, i) { poner(fichas[i], dos(n)); });
    caja.setAttribute("aria-label", "Faltan " + v[0] + " días, " + v[1] + " horas y " + v[2] + " minutos");
    if (s) setTimeout(tic, 1000 - (Date.now() % 1000) + 10);
  }
  tic();
})();
