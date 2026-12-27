/* Variantes de la invitación. Se elige con ?variante=… (enlace para compartir) y se aplica antes de pintar:
   html[data-variante] decide qué se muestra. Además dibuja el menú para cambiar de variante.
   - sello    papel de algodón prensado en frío con A & E para abrir (predeterminada; el id se conserva por los enlaces)
   - mosaico  damasco a todo color que se rompe en teselas para abrir; sin sello (js/sello.js)
   - tinta    papel texturizado, sello de tinta índigo y escenas dibujadas a pluma (arte/tinta.mjs)
   - prensado-indigo  abre como «sello» (algodón prensado con A & E) y el contenido es el de «tinta»
   - vintage  papel envejecido en sepia con manchas de tiempo, sello de lacre rojo, acuarelas y fotos viradas a sepia
              con esquineros de álbum (solo CSS: usa las mismas capas que la variante sello)
   - puertas  tarjeta de dos hojas de papel con una ventana redonda al centro; se abren del centro a los lados (js/sello.js) */
(function () {
  "use strict";

  var VARIANTES = [
    { id: "sello", nombre: "Papel prensado", nota: "Algodón blanco con A & E" },
    { id: "mosaico", nombre: "Mosaico", nota: "Se abre rompiendo el mosaico" },
    { id: "tinta", nombre: "Tinta índigo", nota: "Papel texturizado e ilustraciones a pluma" },
    { id: "prensado-indigo", nombre: "Prensado e índigo", nota: "Abre en papel prensado; contenido a pluma índigo" },
    { id: "vintage", nombre: "Vintage", nota: "Sepia, papel envejecido y sello de lacre" },
    { id: "puertas", nombre: "Puertas de papel", nota: "Dos hojas con ventana que se abren a los lados" }
  ];

  var html = document.documentElement;
  var pedida = new URLSearchParams(location.search).get("variante");
  var actual = VARIANTES.some(function (v) { return v.id === pedida; }) ? pedida : VARIANTES[0].id;
  // En las plantillas la apertura, el estilo, la flor y la ubicación se eligen por separado (js/opciones.js)
  var O = window.OPCIONES, eleccion = null;
  html.dataset.apertura = actual === "prensado-indigo" ? "sello" : actual;
  if (O) {
    var q = new URLSearchParams(location.search), pide = {};
    O.GRUPOS.forEach(function (g) { pide[g] = q.get(g); });
    window.ELECCION = eleccion = O.completar(pide, pedida);
    actual = eleccion.estilo === "sello" && eleccion.apertura === "mosaico" ? "mosaico" : eleccion.estilo;
    html.dataset.apertura = eleccion.apertura === "lacrada" ? "puertas" : eleccion.apertura;
    if (eleccion.apertura === "lacrada") html.dataset.lacre = eleccion.flor === "ave" ? "lacre-ave" : "iniciales";
    html.dataset.sitio = eleccion.sitio;
    if (eleccion.flor !== "ave") window.RAMO = "f-" + eleccion.flor + "-ramo" + (eleccion.estilo === "tinta" ? "-i" : "");
  }
  html.dataset.variante = actual;
  window.VARIANTE = actual;
  // Escenas a pluma, papel verjurado y sello índigo en el pie
  window.CONTENIDO_TINTA = actual === "tinta" || actual === "prensado-indigo";

  document.addEventListener("DOMContentLoaded", function () {
    var nav = document.createElement("nav");
    nav.className = "variantes";
    nav.setAttribute("aria-label", "Variantes de la invitación");

    var boton = document.createElement("button");
    boton.type = "button";
    boton.className = "variantes__boton";
    boton.setAttribute("aria-expanded", "false");
    boton.setAttribute("aria-controls", "variantes-lista");
    boton.innerHTML = '<span class="variantes__icono" aria-hidden="true"><i></i><i></i><i></i></span>' + (window.PLANTILLA ? "Demo · Opciones" : "Variantes");

    var lista = document.createElement("ul");
    lista.className = "variantes__lista";
    lista.id = "variantes-lista";
    lista.hidden = true;
    function opcion(v, clave, elegida) {
      var li = document.createElement("li");
      var a = document.createElement("a");
      var url = new URL(location.href);
      if (eleccion) { url.searchParams.delete("variante"); O.GRUPOS.forEach(function (g) { url.searchParams.set(g, eleccion[g]); }); }
      url.searchParams.set(clave, v.id);
      // En las plantillas el menú es una demostración: el estilo elegido se ve desde su entrada
      if (window.PLANTILLA) { url.searchParams.delete("vista"); url.searchParams.set("demo", "1"); }
      url.hash = "";
      a.href = url.pathname + url.search;
      if (v.id === elegida) a.setAttribute("aria-current", "page");
      a.innerHTML = "<b></b><small></small>";
      a.firstChild.textContent = v.nombre;
      a.lastChild.textContent = v.nota;
      li.appendChild(a);
      lista.appendChild(li);
    }
    if (eleccion) [["apertura", "Apertura"], ["estilo", "Estilo"], ["flor", "Flor"], ["sitio", "Ubicación"]].forEach(function (g) {
      var t = document.createElement("li");
      t.className = "variantes__grupo"; t.textContent = g[1];
      lista.appendChild(t);
      O[g[0]].forEach(function (v) { opcion(v, g[0], eleccion[g[0]]); });
    });
    else VARIANTES.forEach(function (v) { opcion(v, "variante", actual); });

    function abrir(si) {
      lista.hidden = !si;
      boton.setAttribute("aria-expanded", String(si));
    }
    boton.addEventListener("click", function () { abrir(lista.hidden); });
    document.addEventListener("click", function (e) { if (!nav.contains(e.target)) abrir(false); });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !lista.hidden) { abrir(false); boton.focus(); }
    });

    nav.appendChild(boton);
    nav.appendChild(lista);
    document.body.appendChild(nav);
  });
})();
