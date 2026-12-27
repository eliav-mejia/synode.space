/* Entrada de la invitación. El scroll queda bloqueado (html.sellado) hasta que el sitio terminó de cargar y se abrió.
   - Variantes sello, tinta y vintage: se toca el sello (cera, tinta índigo o lacre); la perforadora baja y la invitación aparece.
   - Variante mosaico: se toca el damasco; el azulejo se parte de golpe en pocas teselas grandes que salen volando,
     y cuando ya no queda ninguna la placa se retira con su propia animación.
   - Variante puertas: dos hojas de papel con una ventana redonda; giran sobre las orillas, del centro a los lados.
     Con <html data-lacre="nombre"> un sello de cera (img/escenas/nombre.webp) tapa la ventana y se va pegado a la hoja derecha.
   Atajo para pruebas: synode.space/bodas/2027/0001-alejandra-y-eliav/#abierta abre sin esperar. */
(function () {
  "use strict";

  var html = document.documentElement;
  var intro = document.getElementById("intro");
  var sello = document.getElementById("sello");
  var romperBtn = document.getElementById("romper");
  var apertura = html.dataset.apertura || html.dataset.variante;
  var mosaico = apertura === "mosaico";
  // El sello de entrada es de tinta índigo según la apertura; el del pie, según el estilo
  document.querySelectorAll('use[href="#sello-cera"]').forEach(function (u) {
    if (intro && intro.contains(u) ? apertura === "tinta" : window.CONTENIDO_TINTA) u.setAttribute("href", "#sello-tinta");
  });
  var puertas = apertura === "puertas";
  var disparador = mosaico ? romperBtn : sello;

  function quedaAbierta() {
    html.classList.remove("sellado");
    html.classList.add("abierta");
    // Un «touchmove» no pasivo, aunque ya no haga nada, obliga a Safari a consultar al script en cada deslizada: se quita al abrir
    window.removeEventListener("touchmove", bloquear);
    window.removeEventListener("wheel", bloquear);
    document.dispatchEvent(new CustomEvent("invitacion:abierta"));
  }
  if (!intro || !disparador) { if (intro) intro.remove(); quedaAbierta(); return; }

  var reducido = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var abierto = false;

  if ("scrollRestoration" in history) history.scrollRestoration = "manual";
  window.scrollTo(0, 0);

  // Mientras está sellado no hay scroll ni en táctil ni con teclado.
  function bloquear(e) { if (html.classList.contains("sellado") && !(e.target.closest && e.target.closest(".variantes__lista"))) e.preventDefault(); }
  window.addEventListener("touchmove", bloquear, { passive: false });
  window.addEventListener("wheel", bloquear, { passive: false });
  window.addEventListener("keydown", function (e) {
    if (!html.classList.contains("sellado")) return;
    if (["ArrowDown", "ArrowUp", "PageDown", "PageUp", "Home", "End", " "].indexOf(e.key) > -1 && e.target !== disparador) e.preventDefault();
  });

  // <html data-img="carpeta/"> usa las imágenes propias de esa boda; sin él, las compartidas con las plantillas
  var ESCENAS = html.dataset.img ? new URL(html.dataset.img, location.href).href : new URL("../img/escenas/", document.currentScript.src).href;
  // El damasco a todo color se precarga para poder romperlo en un lienzo
  var damasco = null;
  if (mosaico) {
    damasco = new Image();
    damasco.src = ESCENAS + "fondo-damasco-color.webp";
  }

  // Puertas: el paisaje va detrás y cada hoja lleva una inicial; la ventana es un hueco real en el papel
  var paisaje = [];
  if (puertas && sello) {
    var tarjeta = document.createElement("div");
    tarjeta.className = "puertas";
    tarjeta.setAttribute("aria-hidden", "true");
    tarjeta.innerHTML = '<div class="puertas__fondo"><img class="puertas__montes" alt=""><img class="puertas__ramo" alt=""></div>' +
      '<div class="puertas__hoja puertas__hoja--izq"><div class="puertas__papel"><b></b></div></div>' +
      '<div class="puertas__hoja puertas__hoja--der"><div class="puertas__papel"><b></b></div></div>';
    paisaje = Array.prototype.slice.call(tarjeta.querySelectorAll("img"));
    paisaje[0].src = ESCENAS + (window.CONTENIDO_TINTA ? "i-montes" : "t-montes") + ".webp";
    paisaje[1].src = ESCENAS + (window.RAMO || (window.CONTENIDO_TINTA ? "i-ramo" : "t-ramo")) + ".webp";
    var mono = sello.querySelector(".sello__mono"), letras = tarjeta.querySelectorAll("b");
    if (mono) { letras[0].textContent = mono.firstChild.textContent; letras[1].textContent = mono.lastChild.textContent; }
    if (html.dataset.lacre === "iniciales") {
      var hoja = document.createElement("div");
      hoja.innerHTML = '<svg class="puertas__lacre puertas__lacre--iniciales" viewBox="0 0 240 240"><use href="#sello-cera"/></svg>';
      tarjeta.lastChild.appendChild(hoja.firstChild);
    } else if (html.dataset.lacre) {
      // Va en la hoja derecha, que se pinta al final, para que también cubra la mitad izquierda de la ventana
      var lacre = new Image();
      lacre.className = "puertas__lacre";
      lacre.alt = "";
      lacre.src = ESCENAS + html.dataset.lacre + ".webp";
      tarjeta.lastChild.appendChild(lacre);
      paisaje.push(lacre);
    }
    intro.insertBefore(tarjeta, intro.firstChild);
  }

  // Listo = página cargada + fuentes, con un mínimo para que la entrada se vea llegar y un tope para redes lentas.
  var cargado = new Promise(function (ok) {
    if (document.readyState === "complete") ok(); else window.addEventListener("load", ok, { once: true });
  });
  var fuentes = document.fonts && document.fonts.ready ? document.fonts.ready : Promise.resolve();
  var imagen = Promise.all((damasco ? [damasco] : paisaje).map(function (i) { return i.decode ? i.decode().catch(function () {}) : null; }));
  var minimo = new Promise(function (ok) { setTimeout(ok, reducido ? 200 : 900); });
  var tope = new Promise(function (ok) { setTimeout(ok, 8000); });

  Promise.race([Promise.all([cargado, fuentes, imagen, minimo]), tope]).then(function () {
    intro.classList.add("listo");
    disparador.disabled = false;
    if (location.hash === "#abierta" || window.PLANTILLA_ABIERTA) { if (mosaico) romper(innerWidth / 2, innerHeight / 2, true); else abrir(true); }
  });

  function despues(ms, fn) { setTimeout(fn, reducido ? Math.min(ms, 200) : ms); }
  function vibrar(rapido) { if (!rapido && navigator.vibrate) { try { navigator.vibrate(14); } catch (e) {} } }
  function enfocarNombres() {
    if (window.PLANTILLA_ABIERTA) return; // en la vista previa del editor le quitaría el foco al campo que se está llenando
    var h = document.querySelector(".nombres");
    if (h) { h.setAttribute("tabindex", "-1"); h.focus({ preventScroll: true }); }
  }

  // ---------- Sello de cera ----------
  function abrir(rapido) {
    if (abierto) return;
    abierto = true;
    vibrar(rapido);
    if (puertas && !rapido) {
      // Las hojas giran, la invitación aparece detrás del paisaje y al final este se desvanece
      intro.classList.add("abriendo");
      despues(1500, function () { quedaAbierta(); window.scrollTo(0, 0); });
      despues(2100, function () { intro.classList.add("se-va"); });
      despues(3500, function () { intro.remove(); enfocarNombres(); });
      return;
    }
    var t = rapido ? .15 : 1;
    intro.classList.add("abriendo");
    despues(520 * t, function () { intro.classList.add("se-va"); });
    despues(900 * t, function () { quedaAbierta(); window.scrollTo(0, 0); });
    despues(2400 * t, function () { intro.remove(); enfocarNombres(); });
  }

  // ---------- Mosaico que se rompe ----------
  function romper(x, y, rapido) {
    if (abierto) return;
    abierto = true;
    vibrar(rapido);
    if (reducido || rapido || !damasco || !damasco.naturalWidth) {
      intro.classList.add("se-va");
      quedaAbierta();
      despues(1400, function () { intro.remove(); enfocarNombres(); });
      return;
    }

    var W = innerWidth, H = innerHeight, dpr = Math.min(2, window.devicePixelRatio || 1);
    // Fondo en un lienzo aparte, recortado igual que «background-size: cover»
    var fondo = document.createElement("canvas");
    fondo.width = W * dpr; fondo.height = H * dpr;
    var fx = fondo.getContext("2d");
    var esc = Math.max(W / damasco.naturalWidth, H / damasco.naturalHeight);
    var dw = damasco.naturalWidth * esc, dh = damasco.naturalHeight * esc;
    fx.drawImage(damasco, (W - dw) / 2 * dpr, (H - dh) / 2 * dpr, dw * dpr, dh * dpr);

    // El lienzo va dentro del intro, debajo de la placa: la placa sigue a la vista mientras el mosaico se rompe
    var lienzo = document.createElement("canvas");
    lienzo.className = "mosaico-lienzo";
    lienzo.width = W * dpr; lienzo.height = H * dpr;
    var cx = lienzo.getContext("2d");
    cx.scale(dpr, dpr);
    intro.insertBefore(lienzo, intro.firstChild);

    // Teselas grandes: rejilla irregular, algunas celdas partidas en dos triángulos
    var lado = W < 600 ? 230 : 380;
    var cols = Math.max(2, Math.round(W / lado)), filas = Math.max(3, Math.round(H / lado));
    var p = [];
    for (var j = 0; j <= filas; j++) {
      p.push([]);
      for (var i = 0; i <= cols; i++) {
        var borde = i === 0 || j === 0 || i === cols || j === filas;
        p[j].push([i / cols * W + (borde ? 0 : (Math.random() - .5) * W / cols * .7), j / filas * H + (borde ? 0 : (Math.random() - .5) * H / filas * .7)]);
      }
    }
    // Un solo golpe: todo se agrieta en el mismo instante y las teselas salen casi de inmediato
    var QUIEBRE = 90, CAIDA = 620, G = 2600;
    var teselas = [];
    function tesela(pts) {
      var mx = 0, my = 0, x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
      pts.forEach(function (q) {
        mx += q[0] / pts.length; my += q[1] / pts.length;
        x0 = Math.min(x0, q[0]); y0 = Math.min(y0, q[1]); x1 = Math.max(x1, q[0]); y1 = Math.max(y1, q[1]);
      });
      var d = Math.hypot(mx - x, my - y) || 1;
      var fuerza = 260 + Math.random() * 320;
      teselas.push({
        pts: pts, mx: mx, my: my, caja: [x0, y0, x1 - x0, y1 - y0],
        espera: QUIEBRE + Math.random() * 20,
        vx: (mx - x) / d * fuerza, vy: (my - y) / d * fuerza * .6 - 80 - Math.random() * 120,
        giro: (Math.random() - .5) * 3
      });
    }
    for (j = 0; j < filas; j++) for (i = 0; i < cols; i++) {
      var a = p[j][i], b = p[j][i + 1], c = p[j + 1][i + 1], d = p[j + 1][i];
      if (Math.random() < .7) tesela([a, b, c, d]);
      else if (Math.random() < .5) { tesela([a, b, c]); tesela([a, c, d]); } else { tesela([a, b, d]); tesela([b, c, d]); }
    }

    // El damasco del intro se sustituye por el lienzo; detrás, la invitación ya está abierta
    intro.classList.add("rompiendo");
    quedaAbierta();
    window.scrollTo(0, 0);

    var inicio = performance.now();
    function trazar(t) {
      cx.beginPath();
      cx.moveTo(t.pts[0][0], t.pts[0][1]);
      for (var k = 1; k < t.pts.length; k++) cx.lineTo(t.pts[k][0], t.pts[k][1]);
      cx.closePath();
    }
    function cuadro(ahora) {
      var dt = ahora - inicio, vivas = 0;
      cx.clearRect(0, 0, W, H);
      teselas.forEach(function (t) {
        var s = (dt - t.espera) / 1000;
        if (s > CAIDA / 1000) return;
        vivas++;
        cx.save();
        if (s > 0) {
          cx.globalAlpha = Math.max(0, 1 - s / (CAIDA / 1000));
          cx.translate(t.mx + t.vx * s, t.my + t.vy * s + G * s * s / 2);
          cx.rotate(t.giro * s);
          cx.translate(-t.mx, -t.my);
        }
        trazar(t);
        cx.save();
        cx.clip();
        cx.drawImage(fondo, t.caja[0] * dpr, t.caja[1] * dpr, t.caja[2] * dpr + 2, t.caja[3] * dpr + 2, t.caja[0], t.caja[1], t.caja[2] + 2 / dpr, t.caja[3] + 2 / dpr);
        cx.restore();
        // Junta blanca de azulejo y grieta oscura
        cx.lineJoin = "round";
        cx.strokeStyle = "rgba(255, 255, 255, .9)"; cx.lineWidth = s > 0 ? 2.4 : 1.8; cx.stroke();
        cx.strokeStyle = "rgba(20, 28, 60, .6)"; cx.lineWidth = .9; cx.stroke();
        cx.restore();
      });
      if (vivas) requestAnimationFrame(cuadro);
      else {
        // Roto el mosaico, la placa queda sola un momento sobre la invitación y luego se retira
        lienzo.remove();
        intro.classList.add("cae");
        setTimeout(function () { intro.remove(); enfocarNombres(); }, 1900);
      }
    }
    requestAnimationFrame(cuadro);
  }

  if (mosaico) {
    // Toda la pantalla rompe el mosaico, desde donde se tocó; el botón sirve con teclado (rompe desde el centro)
    intro.addEventListener("click", function (e) {
      if (disparador.disabled || e.target.closest(".variantes")) return;
      var r = romperBtn.getBoundingClientRect();
      var teclado = e.detail === 0;
      romper(teclado ? r.left + r.width / 2 : e.clientX, teclado ? r.top + r.height / 2 : e.clientY, false);
    });
  } else {
    // En las puertas se puede tocar cualquier parte del papel
    (puertas ? intro : sello).addEventListener("click", function () { if (!sello.disabled) abrir(false); });
  }
})();
