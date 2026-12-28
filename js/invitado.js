/* Enlace personal: el nombre y los acompañantes van al final del enlace y quedan fijos en la confirmación.
     .../0008-alejandra-y-eliav/#para=Familia-Perez+3   ->  Familia Perez, +3 acompañantes (4 lugares)
   La página solo conoce a quien viene en su propio enlace: aquí no hay lista de invitados.
   No es un candado: quien edite el enlace cambia lo que ve. La respuesta se compara siempre con la lista de los novios. */
(function () {
  "use strict";
  var MAXIMO = 5; // acompañantes que acepta un enlace

  function leer() {
    var m = /(?:^|[#?&])para=([^&]*)/.exec(location.hash) || /(?:^|[?&])para=([^&]*)/.exec(location.search);
    if (!m) return null;
    var crudo = m[1], mas = null;
    var n = /(?:\+|%2B)(\d{1,3})$/i.exec(crudo);
    if (n) { crudo = crudo.slice(0, n.index); if (+n[1] <= MAXIMO) mas = +n[1]; }
    crudo = crudo.replace(/\+/g, " ");
    try { crudo = decodeURIComponent(crudo); } catch (e) { /* un % suelto: se deja tal cual */ }
    var nombre = crudo.replace(/[\u0000-\u001f<>]/g, "").trim().slice(0, 60);
    if (!/\s/.test(nombre)) nombre = nombre.replace(/-/g, " ").trim(); // Familia-Perez -> Familia Perez
    return nombre ? { nombre: nombre, mas: mas } : null;
  }

  var form = document.getElementById("rsvp"), titulo = document.getElementById("intro-titulo");
  var personas = "por confirmar", original = titulo && titulo.textContent;
  function de(s) { return form.querySelector(s); }

  function llenar() {
    var i = leer();
    if (titulo) titulo.textContent = i ? "Una invitación para " + i.nombre : original;
    if (!form) return;
    var fijo = !!i, lugares = i && i.mas !== null ? i.mas + 1 : 0;
    de("[data-invitado]").hidden = !fijo;
    de("[data-abierto]").hidden = fijo;
    form.nombre.readOnly = fijo;
    form.nombre.value = fijo ? i.nombre : "";
    de("[data-invitado-nombre]").textContent = fijo ? i.nombre : "";
    var t = de("[data-invitado-lugares]");
    t.hidden = !lugares;
    t.textContent = !lugares ? "" : i.mas === 0 ? "1 lugar reservado" :
      "+" + i.mas + (i.mas === 1 ? " acompañante" : " acompañantes") + "\n" + lugares + " lugares en total";
    form.personas.value = personas = lugares ? lugares + " (+" + i.mas + ")" : "por confirmar";
  }

  if (form) form.querySelectorAll("button[data-asiste]").forEach(function (b) {
    b.addEventListener("click", function () {
      form.asiste.value = b.dataset.asiste;
      form.personas.value = /^No/.test(b.dataset.asiste) ? "0" : personas;
    });
  });
  llenar();
  addEventListener("hashchange", llenar); // otro enlace abierto en la misma pestaña
  addEventListener("pageshow", llenar);   // al volver atrás, el navegador puede restaurar el formulario
})();
