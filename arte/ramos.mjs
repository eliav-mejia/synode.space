/* Flores para elegir en las plantillas: clavel, rosa, alcatraz, girasol y dalia. Cada una se pinta en las mismas tres
   piezas (y medidas) que el ave del paraíso: «tallos» (504×1000), «pintura» (564×719) y «ramo» (807×841), en gouache
   o, con tinta = true, a pluma índigo. */
import { Lienzo, f } from "./pincel.mjs";
import { FINO, petalo, espiga } from "./flores.mjs";

const TAU = Math.PI * 2;
const pol = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
const P = (d, c, x = "") => `<path d="${d}" fill="${c}"${x}/>`;
const T = (d, c, w, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${f(w)}" fill="none" stroke-linecap="round" opacity="${o}"/>`;
const G = (x, y, giro, s, ap = 1) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(giro)}) scale(1 ${ap})">${s}</g>`;

/* ---------- Flores: centro en (x, y), radio r; giro 0 = mira hacia arriba ---------- */
// Pétalo de clavel: abanico con la orilla dentada
function abanico(L, a, r, abre) {
  const n = 7, pts = []; for (let i = 0; i <= n; i++) { const t = a - abre + 2 * abre * i / n; pts.push(pol(t, r * (i % 2 ? .87 : 1) * L.r(.95, 1.04) * (1 - .12 * Math.abs(i / n - .5)))); }
  const [c1x, c1y] = pol(a - abre * .8, r * .5), [c2x, c2y] = pol(a + abre * .8, r * .5);
  return `M0 0Q${f(c1x)} ${f(c1y)} ${pts.map((p) => p.map(f).join(" ")).join("L")}Q${f(c2x)} ${f(c2y)} 0 0Z`;
}
function clavel(L, x, y, r, giro) {
  const C = L.e([["#A83250", "#C94A66", "#DE6E82", "#EE98A2", "#F7BDBF"], ["#B8433F", "#D4605A", "#E98279", "#F4A69A", "#FBC9BC"]]);
  let s = P(`M${f(-r * .2)} ${f(r * .35)}C${f(-r * .3)} ${f(r * .8)} ${f(-r * .16)} ${f(r * 1.12)} 0 ${f(r * 1.2)}C${f(r * .16)} ${f(r * 1.12)} ${f(r * .3)} ${f(r * .8)} ${f(r * .2)} ${f(r * .35)}Z`, "#6E8F5E") + T(`M${f(-r * .1)} ${f(r * .6)}L${f(-r * .04)} ${f(r * 1.1)}M${f(r * .1)} ${f(r * .6)}L${f(r * .05)} ${f(r * 1.1)}`, "#48683F", r * .03, .7);
  let q = "";
  [[1, 13], [.84, 12], [.67, 10], [.5, 8], [.33, 6]].forEach(([k, n], i) => {
    const g = L.r(0, 1);
    for (let j = 0; j < n; j++) { const a = (j + g) / n * TAU, d = abanico(L, a, r * k * L.r(.94, 1.06), 3.4 / n), [lx, ly] = pol(a, r * k * .82), [mx, my] = pol(a, r * k * .4);
      q += P(d, C[Math.min(4, i + (L.R() < .35 ? 1 : 0))], ` stroke="${C[0]}" stroke-width="${f(r * .012)}" stroke-opacity=".55"`) + T(`M${f(mx)} ${f(my)}L${f(lx)} ${f(ly)}`, C[0], r * .014, .4); }
  });
  return G(x, y, giro, s + `<g transform="translate(0 ${f(-r * .04)}) scale(1 .8)">${q}</g>`);
}
function rosa(L, x, y, r, giro) {
  const C = L.e([["#B4636A", "#D98E8D", "#E9ACA6", "#F4C8BE", "#FADDD2"], ["#B98A6A", "#E2BA98", "#EFCFB2", "#F7E0C8", "#FCEEDD"]]);
  let s = ""; for (let i = 0; i < 5; i++) s += P(petalo(0, r * .45, Math.PI / 2 + (i - 2) * .75, r * .75, r * .1), "#5E7F4C");
  let q = "";
  [[1, 5], [.86, 5], [.7, 5], [.54, 4], [.4, 3]].forEach(([k, n], i) => {
    const g = i * .62 + L.r(0, .3);
    for (let j = 0; j < n; j++) { const a = g + j / n * TAU, [cx, cy] = pol(a, r * k * .5), d = L.mancha(cx, cy, r * k * .5, r * k * (n === 5 ? .6 : .55), .07, 9, a);
      q += P(d, C[Math.min(4, 1 + Math.floor(i * .6) + (j % 2))], ` stroke="${C[0]}" stroke-width="${f(r * .016)}" stroke-opacity=".75"`);
      const [ex, ey] = pol(a, r * k * .93), [e1, e2] = pol(a - .42, r * k * .86), [e3, e4] = pol(a + .42, r * k * .86); q += T(`M${f(e1)} ${f(e2)}Q${f(ex)} ${f(ey)} ${f(e3)} ${f(e4)}`, "#FFF6EC", r * .03, .6); }
  });
  q += `<circle r="${f(r * .25)}" fill="${C[1]}"/>`;
  for (let i = 0; i < 5; i++) { const a = i * 1.9, rr = r * (.25 - i * .04), [ax, ay] = pol(a, rr), [bx, by] = pol(a + 2.6, rr); q += `<path d="M${f(ax)} ${f(ay)}A${f(rr)} ${f(rr)} 0 0 1 ${f(bx)} ${f(by)}" stroke="${C[0]}" stroke-width="${f(r * .035)}" fill="none" stroke-linecap="round"/>`; }
  return G(x, y, giro, s + q, .92);
}
// El alcatraz se apoya en su tallo: (x, y) es el centro del cáliz
function alcatraz(L, x, y, r, giro) {
  const k = r / 100;
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(giro)}) scale(${f(k * 10) / 10})">` +
    P("M-7 122C-30 70 -66 26 -64 -20C-62 -70 -8 -84 34 -108C52 -118 70 -124 84 -140C86 -84 78 -30 50 20C34 56 14 88 7 122Z", "#EFE8D8") +
    P("M-64 -20C-62 -70 -8 -84 34 -108C52 -118 70 -124 84 -140C78 -92 58 -34 18 -12C-10 4 -50 8 -64 -20Z", "#FFFDF6") +
    P("M-7 122C-30 70 -66 26 -64 -20C-58 14 -28 60 0 122Z", "#CBC3A8", ' opacity=".75"') + P("M7 122C18 84 44 50 56 8C48 58 26 92 7 122Z", "#D9D2BC", ' opacity=".8"') + P("M-9 124C-16 96 -20 84 -22 70C-8 92 8 92 20 72C18 88 12 104 8 124Z", "#9DB37C", ' opacity=".8"') +
    T("M-20 -8Q4 -40 26 -74", "#D9A02E", 15) + T("M-18 -14Q4 -44 24 -74", "#F3CE62", 6, .9) + T("M-58 -26Q-30 -66 34 -96", "#C9BFA6", 2, .8) + "</g>";
}
function girasol(L, x, y, r, giro) {
  let q = ""; const g = L.r(0, 1);
  [[1, ["#C98312", "#DA9418"]], [.92, ["#EDB02A", "#F3BD3C", "#E7A522"]]].forEach(([k, cs], c) => { for (let i = 0; i < 19; i++) { const a = g + (i + c * .5) / 19 * TAU, [px, py] = pol(a, r * .3), l = r * k * .72 * L.r(.92, 1.06); q += P(petalo(px, py, a, l, r * .115, L.r(-.12, .12), .5), L.e(cs), ` stroke="#A8660C" stroke-width="${f(r * .01)}" stroke-opacity=".6"`); const [lx, ly] = pol(a, r * .3 + l * .7); q += T(`M${f(px)} ${f(py)}L${f(lx)} ${f(ly)}`, "#B8720F", r * .012, .55); } });
  q += `<circle r="${f(r * .4)}" fill="#4A2A16"/><circle r="${f(r * .25)}" fill="#6B4420"/>`;
  for (let i = 1; i < 110; i++) { const a = i * 2.39996, d = r * .038 * Math.sqrt(i), [px, py] = pol(a, d); q += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(r * .017)}" fill="${i > 62 ? "#A8682A" : i % 3 ? "#2E190D" : "#8B8A3C"}"/>`; }
  return G(x, y, giro, q, .93);
}
function dalia(L, x, y, r, giro) {
  const C = L.e([["#7E1C46", "#A32B5E", "#C24478", "#DB6F98", "#F0A3BC"], ["#8E2F1E", "#B9472B", "#D8663F", "#EC8E60", "#F8BB90"]]);
  let q = `<circle r="${f(r * .7)}" fill="${C[0]}"/>`;
  [[1, 17], [.84, 16], [.68, 14], [.52, 12], [.37, 9], [.22, 6]].forEach(([k, n], i) => { for (let j = 0; j < n; j++) { const a = (j + (i % 2) * .5) / n * TAU + L.r(-.03, .03), [px, py] = pol(a, r * k * .28);
    q += P(petalo(px, py, a, r * k * .74, r * (.055 + .1 * k), 0, .58), C[Math.min(4, Math.floor(i * .75) + (j % 2))], ` stroke="${C[0]}" stroke-width="${f(r * .014)}"`) + (k > .3 ? T(`M${f(px * 1.4)} ${f(py * 1.4)}L${f(Math.cos(a) * r * k * .82)} ${f(Math.sin(a) * r * k * .82)}`, C[0], r * .011, .5) : ""); } });
  return G(x, y, giro, q, .92);
}

/* ---------- Hojas: [ancho relativo, curvatura, colores, nervaduras] ---------- */
const FLORES = {
  clavel: { flor: clavel, r: 1, hoja: [.055, .22, ["#7C9A78", "#8FAC86", "#688763"], 0], largo: 1.25, pie: 1.15, tallo: "#6E8F5E" },
  rosa: { flor: rosa, r: 1, hoja: [.24, .06, ["#4C7348", "#5D8553", "#3C603C"], 5], largo: .82, pie: .4, tallo: "#5C7A48" },
  alcatraz: { flor: alcatraz, r: .95, hoja: [.27, .05, ["#3E7048", "#4F8354", "#2F5C3C"], 7], largo: 1.35, pie: 1.2, tallo: "#6F9A55" },
  girasol: { flor: girasol, r: 1.14, hoja: [.32, .05, ["#5B7F3E", "#6F934A", "#486B34"], 5], largo: 1.05, pie: .4, tallo: "#6C8A42" },
  dalia: { flor: dalia, r: 1.04, hoja: [.22, .08, ["#3F6640", "#50794B", "#335536"], 5], largo: .95, pie: .4, tallo: "#5A7544" }
};
function hoja(F, L, x, y, a, l) {
  const [w, cv, cols, nerv] = F.hoja, k = l * F.largo, c = L.r(-1, 1) * cv, an = k * w * L.r(.9, 1.1);
  const px = (t, d = 0) => { const q = c * t * t * k + d; return `${f(x + Math.cos(a) * k * t - Math.sin(a) * q)} ${f(y + Math.sin(a) * k * t + Math.cos(a) * q)}`; };
  let s = P(petalo(x, y, a, k, an, c), L.e(cols)) + P(petalo(x, y, a, k * .97, an * .5, c + w * .35), "#C5D6A0", ' opacity=".25"') + T(`M${px(0)}L${px(.45)}L${px(.92)}`, "#DDE5BC", Math.max(1.4, k * .012), .6);
  for (let i = 1; i <= nerv; i++) { const t = i / (nerv + 1) * .8, d = an * 1.1 * Math.sin(Math.PI * Math.min(1, t * 1.15 + .1)) * .75; s += T(`M${px(t)}L${px(t + .13, d)}M${px(t)}L${px(t + .13, -d)}`, "#DDE5BC", 1.3, .35); }
  return s;
}
// Tallo curvo desde el pie de la flor hasta (x1, y1); devuelve también puntos para colgar hojas
function tallo(F, L, x, y, r, giro, x1, y1, w) {
  const g = (giro + 90) * Math.PI / 180, x0 = x + Math.cos(g) * r * F.pie, y0 = y + Math.sin(g) * r * F.pie, cx = x0 + Math.cos(g) * (y1 - y0) * .45, cy = y0 + Math.sin(g) * (y1 - y0) * .45;
  const d = `M${f(x0)} ${f(y0)}Q${f(cx)} ${f(cy)} ${f(x1)} ${f(y1)}`;
  return { s: T(d, "#3E5732", w * 1.25) + T(d, F.tallo, w) + T(d, "#C9D8A2", w * .22, .5), en: (t) => { const u = 1 - t; return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]; } };
}

/* ---------- Composiciones: flores = [x, y, r, giro, pieX, pieY] ---------- */
const PIEZAS = {
  tallos: { w: 504, h: 1000, w0: 13, flores: [[318, 178, 128, 8, 262, 1010], [140, 432, 112, -14, 214, 1010]], hojas: [[0, .3, .6, 190], [0, .52, -2.5, 200], [0, .74, .2, 210], [1, .38, -2.7, 150], [1, .66, -2.2, 190], [1, .86, -.5, 170]] },
  pintura: { w: 564, h: 719, w0: 12, flores: [[250, 128, 112, -4, 250, 730], [418, 262, 106, 16, 300, 730], [120, 300, 100, -18, 210, 730], [288, 392, 116, 2, 270, 730], [466, 470, 78, 24, 330, 730]],
    hojas: [[0, .3, -2.4, 170], [0, .35, -.4, 180], [1, .3, -.2, 170], [2, .4, -2.9, 130], [2, .6, -2.5, 210], [1, .6, -.6, 240], [3, .4, 2.9, 200], [3, .45, .1, 210], [4, .5, -.1, 150], [2, .85, -2, 260], [1, .85, -1, 260]] },
  ramo: { w: 807, h: 841, w0: 12, flores: [[250, 150, 98, -20, 408, 835], [455, 118, 104, 6, 420, 838], [620, 220, 94, 26, 440, 835], [150, 318, 86, -36, 400, 836], [372, 300, 124, -4, 418, 838], [560, 390, 104, 24, 432, 836], [262, 462, 84, -26, 410, 838]],
    hojas: [[0, .12, -2.7, 180], [0, .1, -1.9, 170], [1, .1, -.9, 170], [2, .1, -.9, 170], [2, .2, .1, 190], [3, .15, -3, 160], [3, .3, 2.6, 190], [5, .2, .2, 200], [5, .4, .7, 180], [6, .35, 2.3, 170], [4, .5, 2.7, 150], [4, .5, .5, 150]] }
};

export function pieza(cual, nombre, tinta = false) {
  const F = FLORES[nombre], C = PIEZAS[cual], L = new Lienzo(C.w, C.h, 40 + nombre.length * 17 + cual.length * 5); L.def(FINO);
  let atras = "", flores = "";
  const ts = C.flores.map(([x, y, r, g, x1, y1]) => tallo(F, L, x, y, r * F.r * (nombre === "alcatraz" ? .8 : 1), g, x1, y1, C.w0 * (nombre === "clavel" ? .75 : nombre === "alcatraz" ? 1.5 : 1)));
  if (cual !== "tallos") for (let i = 0; i < 6; i++) { const [x, y, , g] = C.flores[i % C.flores.length]; atras += espiga(L, x, y, (g - 90) * Math.PI / 180 + L.r(-.9, .9), C.w * L.r(.2, .27)); }
  ts.forEach((t) => { atras += t.s; });
  C.hojas.forEach(([i, t, a, l]) => { const [x, y] = ts[i].en(t); atras += hoja(F, L, x, y, a + L.r(-.12, .12), l); });
  C.flores.forEach(([x, y, r, g]) => { const q = Math.min(r * F.r, x - 6, C.w - x - 6); flores += F.flor(L, x, y, (nombre === "alcatraz" ? .8 : 1) * q, g); });
  if (cual === "ramo") flores += P("M372 640C400 628 440 628 470 642L464 676C438 664 402 664 380 674Z", "#EFE3CC") + T("M380 652Q424 640 464 654M390 672Q340 720 330 800M452 672Q500 720 522 792", "#D9C7A6", 7) + T("M380 652Q424 640 464 654", "#FFFBF0", 2.5);
  let s = `<g filter="url(#fino)">${atras}${flores}</g>`;
  if (tinta) s = aPluma(s);
  L.add(s); return L.svg();
}

// A pluma: cada relleno pasa a un lavado índigo muy claro según su luz, con contorno de tinta
function aPluma(s) {
  const luz = (h) => { const n = parseInt(h.slice(1), 16); return ((n >> 16) * .3 + ((n >> 8) & 255) * .59 + (n & 255) * .11) / 255; };
  return s.replace(/ stroke="#[0-9A-Fa-f]{6}" stroke-width="[^"]*"( stroke-opacity="[^"]*")?\/>/g, (m, o, i, t) => /fill="#[^"]*"$/.test(t.slice(Math.max(0, i - 14), i)) ? "/>" : m)
    .replace(/fill="(#[0-9A-Fa-f]{6})"/g, (_, h) => { const l = luz(h), c = l > .72 ? "#FFFFFF" : l > .5 ? "#F1F3FA" : l > .3 ? "#DDE2F2" : "#AEB8DC"; return `fill="${c}" stroke="#34437F" stroke-width="1.7"`; })
    .replace(/stroke="(#[0-9A-Fa-f]{6})" stroke-width="([\d.]+)" fill="none"/g, (_, h, w) => `stroke="${+w > 5 ? (luz(h) > .5 ? "#F1F3FA" : luz(h) > .36 ? "#DDE2F2" : "#34437F") : "#34437F"}" stroke-width="${+w > 5 ? w : Math.min(1.6, +w)}" fill="none"`);
}
export const NOMBRES = Object.keys(FLORES);
