/* Lo que se elige al crear una invitación con las plantillas: apertura, estilo, flor y ubicación.
   Lo usan el editor (plantillas/) y la invitación (plantillas/vista/, junto con js/variantes.js y js/plantilla.js).
   En el enlace viajan como ?apertura=…&estilo=…&flor=…&sitio=…; ?variante=… son los enlaces anteriores (ANTES).
   Miniaturas: img/opciones/<grupo>-<id>.webp */
window.OPCIONES = {
  apertura: [
    { id: "sello", nombre: "Papel prensado", nota: "Sus iniciales hundidas en algodón" },
    { id: "puertas", nombre: "Puertas de papel", nota: "Dos hojas con ventana redonda" },
    { id: "lacrada", nombre: "Puertas con sello", nota: "Dos hojas cerradas con cera verde" },
    { id: "vintage", nombre: "Lacre rojo", nota: "Sello sobre papel envejecido" },
    { id: "tinta", nombre: "Sello de tinta", nota: "Estampa índigo con laurel" },
    { id: "mosaico", nombre: "Mosaico", nota: "Damasco que se rompe en teselas" }
  ],
  estilo: [
    { id: "sello", nombre: "Acuarela", nota: "Papel crema y acento terracota" },
    { id: "olivo", nombre: "Jardín olivo", nota: "Papel crema y acento verde" },
    { id: "tinta", nombre: "Tinta índigo", nota: "Ilustraciones a pluma en azul" },
    { id: "vintage", nombre: "Vintage", nota: "Papel envejecido y sepia" }
  ],
  flor: [
    { id: "ave", nombre: "Ave del paraíso", nota: "Naranja y azul" },
    { id: "clavel", nombre: "Clavel", nota: "Rosa y coral" },
    { id: "rosa", nombre: "Rosa", nota: "Rosa empolvado y durazno" },
    { id: "alcatraz", nombre: "Alcatraz", nota: "Blanco con hojas verdes" },
    { id: "girasol", nombre: "Girasol", nota: "Amarillo dorado" },
    { id: "dalia", nombre: "Dalia", nota: "Magenta y terracota" }
  ],
  sitio: [
    { id: "virreinal", nombre: "Casona virreinal", nota: "Fachada roja con portón que se abre" },
    { id: "patio", nombre: "Patio de piedra", nota: "Arco de tela y sillas de madera" },
    { id: "jardin", nombre: "Casa con jardín", nota: "Ladrillo, focos y mesas servidas" },
    { id: "playa", nombre: "Playa", nota: "Arco frente al mar y palmeras" }
  ],
  // Plantillas anteriores → [apertura, estilo]
  ANTES: { sello: ["sello", "sello"], mosaico: ["mosaico", "sello"], tinta: ["tinta", "tinta"], "prensado-indigo": ["sello", "tinta"], vintage: ["vintage", "vintage"], puertas: ["puertas", "sello"] },
  GRUPOS: ["apertura", "estilo", "flor", "sitio"],
  // Completa una elección: descarta lo que no existe y usa la primera opción de cada grupo
  completar: function (e, antes) {
    var o = this, r = {}, p = Object.prototype.hasOwnProperty.call(o.ANTES, antes || "") ? o.ANTES[antes] : [];
    o.GRUPOS.forEach(function (g, i) {
      var vale = function (v) { return o[g].some(function (x) { return x.id === v; }); };
      r[g] = vale(e[g]) ? e[g] : vale(p[i]) ? p[i] : o[g][0].id;
    });
    return r;
  }
};
