/* Genera las capas de las escenas: SVG procedural → WebP con transparencia en img/escenas/.
   Uso:  PW=/ruta/a/node_modules/playwright-core CHROME=/ruta/a/chrome node arte/rasterizar.mjs [filtro]
   PREVIA=/carpeta  además guarda una vista previa JPG de cada capa sobre papel. */
import { writeFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import * as T from "./tetelpan.mjs";
import * as A from "./arco.mjs";
import * as R from "./relieve.mjs";
import * as I from "./tinta.mjs";
import * as C from "./ceremonia.mjs";
import * as F from "./recepcion.mjs";
import { playa } from "./playa.mjs";
import { pieza, NOMBRES } from "./ramos.mjs";

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.PW || "playwright-core");

// Escala de salida: el fondo brumoso no necesita resolución completa
const ESCALA = { "t-montes": .6, "i-montes": .6, "c-patio": .9, "c-luces": .4, "r-casa": .8, "r-mesa": .8, "s-patio": .8, "s-casa": .7, "s-mesa": .7, "s-playa": .8 };
const CALIDAD = { "relieve-flores": .86, "c-patio": .72, "r-casa": .68, "r-mesa": .74, "s-patio": .66, "s-casa": .66, "s-mesa": .7, "s-playa": .7 };

const CAPAS = {
  "t-montes": T.montes,
  "a-muro": A.muro,
  "a-fuente": A.fuente,
  "a-puerta-izq": () => A.puerta("izq"),
  "a-puerta-der": () => A.puerta("der"),
  "a-plantas": A.plantas,
  // Invitación 0003: patio de la ceremonia (portada) y sus luces aparte, y mesa de la recepción
  "c-patio": () => C.patio(),
  "c-luces": C.patioLuces,
  "r-casa": () => F.casa(),
  "r-mesa": () => F.mesa(),
  // Plantillas: ubicaciones sin aves del paraíso y la playa; las flores a elegir se agregan abajo
  "s-patio": () => C.patio(false),
  "s-casa": () => F.casa(false),
  "s-mesa": () => F.mesa(false),
  "s-playa": playa,
  // Variante tinta: las mismas escenas a pluma en índigo
  "i-montes": I.montes,
  "i-tallos": I.tallos,
  "i-pintura": I.pintura,
  "i-ramo": I.ramo,
  "i-muro": I.muro,
  "i-fuente": I.fuente,
  "i-puerta-izq": () => I.puerta("izq"),
  "i-puerta-der": () => I.puerta("der"),
  "i-plantas": I.plantas,
  // Papel prensado florentino (ya no se publica; el fondo usa el damasco de arte/recortar.mjs)
  // "relieve-flores": R.flores
};

for (const n of NOMBRES) for (const p of ["tallos", "pintura", "ramo"]) {
  CAPAS[`f-${n}-${p}`] = () => pieza(p, n); CAPAS[`f-${n}-${p}-i`] = () => pieza(p, n, true);
  CALIDAD[`f-${n}-${p}`] = .76; CALIDAD[`f-${n}-${p}-i`] = .6;
}

const filtro = process.argv[2] || "";
const raiz = new URL("../", import.meta.url);
mkdirSync(new URL("arte/svg/", raiz), { recursive: true });
mkdirSync(new URL("img/escenas/", raiz), { recursive: true });

const nav = await chromium.launch({ executablePath: process.env.CHROME });
const pag = await nav.newPage();
await pag.setContent("<html><body></body></html>");

for (const [nombre, gen] of Object.entries(CAPAS)) {
  if (filtro && !nombre.startsWith(filtro)) continue;
  const svg = gen();
  writeFileSync(new URL(`arte/svg/${nombre}.svg`, raiz), svg);
  const res = await pag.evaluate(async ({ svg, previa, escala, calidad }) => {
    const img = new Image();
    img.src = "data:image/svg+xml;base64," + btoa(unescape(encodeURIComponent(svg)));
    await img.decode();
    const c = document.createElement("canvas");
    c.width = Math.round(img.naturalWidth * escala); c.height = Math.round(img.naturalHeight * escala);
    const x = c.getContext("2d");
    x.drawImage(img, 0, 0, c.width, c.height);
    const webp = c.toDataURL("image/webp", calidad);
    let jpg = null;
    if (previa) {
      const p = document.createElement("canvas");
      const k = Math.min(1, 1000 / c.width);
      p.width = c.width * k; p.height = c.height * k;
      const px = p.getContext("2d");
      px.fillStyle = "#F7F2E8"; px.fillRect(0, 0, p.width, p.height);
      px.drawImage(c, 0, 0, p.width, p.height);
      jpg = p.toDataURL("image/jpeg", 0.85);
    }
    return { webp, jpg };
  }, { svg, previa: !!process.env.PREVIA, escala: ESCALA[nombre] || 1, calidad: CALIDAD[nombre] || .78 });
  const buf = Buffer.from(res.webp.split(",")[1], "base64");
  writeFileSync(new URL(`img/escenas/${nombre}.webp`, raiz), buf);
  if (res.jpg) writeFileSync(`${process.env.PREVIA}/${nombre}.jpg`, Buffer.from(res.jpg.split(",")[1], "base64"));
  console.log(nombre, Math.round(svg.length / 1024) + " KB svg →", Math.round(buf.length / 1024) + " KB webp");
}
await nav.close();
