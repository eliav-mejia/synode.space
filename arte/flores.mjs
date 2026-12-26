/* Flores y piezas de mesa compartidas por la ceremonia (arte/ceremonia.mjs) y la recepción (arte/recepcion.mjs):
   aves del paraíso, anémonas, dalias, ranúnculos, calas, follaje, velas y sillas de respaldo cruzado. */
import { curva, f } from "./pincel.mjs";

const TAU = Math.PI * 2;
const pol = (cx, cy, a, r) => [cx + Math.cos(a) * r, cy + Math.sin(a) * r];

// Orilla de pincel fina: para detalles pequeños que «gou» desharía
export const FINO = `<filter id="fino" x="-5%" y="-5%" width="110%" height="110%" color-interpolation-filters="sRGB">
  <feTurbulence type="fractalNoise" baseFrequency=".05" numOctaves="2" seed="5" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="3.4" xChannelSelector="R" yChannelSelector="G" result="d"/>
  <feTurbulence type="fractalNoise" baseFrequency=".5 .3" numOctaves="2" seed="8" result="t"/>
  <feColorMatrix in="t" values="0 0 0 0 .2  0 0 0 0 .12  0 0 0 0 .08  0 0 0 .7 -.34" result="gr"/>
  <feComposite in="gr" in2="d" operator="in" result="grano"/>
  <feMerge><feMergeNode in="d"/><feMergeNode in="grano"/></feMerge>
</filter>`;

// Pétalo u hoja con punta, desde (x, y) en dirección a
export function petalo(x, y, a, largo, ancho, curv = 0, panza = .45) {
  const ux = Math.cos(a), uy = Math.sin(a), p = (t, w) => {
    const c = curv * t * t * largo;
    return `${f(x + ux * largo * t - uy * (w + c))} ${f(y + uy * largo * t + ux * (w + c))}`;
  };
  return `M${p(0, 0)}C${p(panza * .5, ancho)} ${p(panza * 1.3, ancho * 1.05)} ${p(1, 0)}C${p(panza * 1.3, -ancho * 1.05)} ${p(panza * .5, -ancho)} ${p(0, 0)}Z`;
}
const P = (d, c, x = "") => `<path d="${d}" fill="${c}"${x}/>`;
const T = (d, c, w, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${f(w)}" fill="none" stroke-linecap="round" opacity="${o}"/>`;

export function hoja(L, x, y, a, largo, tono = 0) {
  const c = [["#3F6B3A", "#4C7A41", "#376034"], ["#6E8A4C", "#7F9857", "#5F7D45"], ["#2E5230", "#28492B", "#355C36"]][tono];
  const cv = L.r(-.25, .25), w = largo * L.r(.2, .28);
  const [mx, my] = pol(x, y, a, largo * .85);
  return P(petalo(x, y, a, largo, w, cv), L.e(c)) + P(petalo(x, y, a, largo * .95, w * .45, cv + .16), "#A9C080", ' opacity=".28"') + T(`M${f(x)} ${f(y)}L${f(mx)} ${f(my)}`, "#1F3A22", largo * .02, .35);
}

export function rama(L, x, y, a, largo, tono = 0) {
  let s = ""; const n = 7, cv = L.r(-.5, .5); let px = x, py = y, b = a;
  for (let i = 0; i < n; i++) {
    const [qx, qy] = pol(px, py, b, largo / n);
    s += T(`M${f(px)} ${f(py)}L${f(qx)} ${f(qy)}`, "#4A6238", largo * .018);
    const t = largo * .24 * (1 - i / n * .45);
    s += hoja(L, qx, qy, b - L.r(.6, 1), t, tono) + hoja(L, qx, qy, b + L.r(.6, 1), t, tono);
    px = qx; py = qy; b += cv / n;
  }
  return s + hoja(L, px, py, b, largo * .2, tono);
}

// Ramita de botones dorados
export function espiga(L, x, y, a, largo) {
  let s = ""; const [ex, ey] = pol(x, y, a, largo);
  s += T(`M${f(x)} ${f(y)}Q${f((x + ex) / 2 + L.r(-.1, .1) * largo)} ${f((y + ey) / 2)} ${f(ex)} ${f(ey)}`, "#8A8440", largo * .016);
  for (let i = 0; i < 13; i++) {
    const t = L.r(.3, 1.03), [bx, by] = pol(x + (ex - x) * t, y + (ey - y) * t, a + L.e([-1, 1]) * 1.1, largo * L.r(.03, .09));
    s += `<circle cx="${f(bx)}" cy="${f(by)}" r="${f(largo * L.r(.018, .032))}" fill="${L.e(["#D9A93A", "#E8C55C", "#B88E30", "#97A04A"])}"/>`;
  }
  return s;
}

// Ave del paraíso: r es el largo del pétalo mayor; mira hacia la derecha salvo espejo
export function ave(L, x, y, r, giro = 0, espejo = false) {
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(giro)}) scale(${f(espejo ? -r / 10 : r / 10) / 10} ${f(r / 10) / 10})">`;
  const NAR = [["#E8641F", "#F7A04A"], ["#F07A25", "#FBB765"], ["#D9531B", "#F28C3A"]];
  s += P("M-14 26C10 26 58 8 104 -34C80 24 24 52 -8 48Z", "#5C7B49") + P("M-14 26C10 26 58 8 104 -34C72 6 26 32 -12 34Z", "#B4502F") + P("M-6 32C22 30 62 12 96 -24C68 14 30 40 0 42Z", "#7F9C5C", ' opacity=".8"');
  [[-2.72, 88, 12, .1], [-2.35, 96, 13, .06], [-1.98, 104, 14, .04], [-1.6, 110, 14, -.05], [-1.22, 92, 12, -.12]].forEach(([a, l, w, c], i) => {
    const [n1, n2] = NAR[i % 3];
    s += P(petalo(0, 26, a, l, w, c), n1) + P(petalo(0, 26, a, l * .94, w * .45, c + .06), n2, ' opacity=".85"') + T(`M0 26L${f(Math.cos(a) * l * .8)} ${f(26 + Math.sin(a) * l * .8)}`, "#A93C12", 1.4, .5);
  });
  s += P(petalo(4, 22, -.95, 98, 9, .05), "#3B3F86") + P(petalo(4, 20, -.98, 88, 3.6, .08), "#7C84C4") + P(petalo(2, 24, -1.12, 54, 6, .1), "#2C2F6B");
  return s + "</g>";
}

export function anemona(L, x, y, r, ap = .82) {
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(L.r(-25, 25))}) scale(1 ${ap})">`;
  const n = 8, g = L.r(0, 1);
  for (let k = 0; k < 2; k++) for (let i = 0; i < n; i++) {
    const a = g + (i + k * .5) / n * TAU, rr = r * (k ? .84 : 1) * L.r(.92, 1.06), [cx, cy] = pol(0, 0, a, rr * .58);
    s += P(L.mancha(cx, cy, rr * .44, rr * .31, .1, 8, a), L.e(k ? ["#FBF6EA", "#F5EEDF"] : ["#EDE3D1", "#E4D8C5"]));
    s += T(`M${f(Math.cos(a) * r * .28)} ${f(Math.sin(a) * r * .28)}L${f(Math.cos(a) * rr * .8)} ${f(Math.sin(a) * rr * .8)}`, "#B9A78D", r * .02, .55);
  }
  for (let i = 0; i < 22; i++) { const [px, py] = pol(0, 0, i / 22 * TAU, r * L.r(.27, .35)); s += `<circle cx="${f(px)}" cy="${f(py)}" r="${f(r * .035)}" fill="#26222B"/>`; }
  return s + `<circle r="${f(r * .19)}" fill="#1F1C26"/><circle cx="${f(-r * .05)}" cy="${f(-r * .06)}" r="${f(r * .06)}" fill="#6C6878"/></g>`;
}

const capas = (L, x, y, r, ap, anillos, n0, cols, punta) => {
  let s = `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(L.r(-20, 20))}) scale(1 ${ap})"><circle r="${f(r * .8)}" fill="${cols[0]}"/>`;
  for (let k = 0; k < anillos; k++) {
    const t = 1 - k / anillos, n = Math.round(n0 * (.45 + t * .55)), rr = r * t;
    for (let i = 0; i < n; i++) {
      const a = (i + (k % 2) * .5) / n * TAU + L.r(-.05, .05), c = cols[Math.min(cols.length - 1, Math.floor(L.r(k / anillos * (cols.length - 1), k / anillos * (cols.length - 1) + 1.6)))];
      if (punta) { const [px, py] = pol(0, 0, a, rr * .3); s += P(petalo(px, py, a, rr * .74, r * .13 * (.5 + t * .6), 0, .55), c, ` stroke="${cols[0]}" stroke-width="${f(r * .018)}"`); }
      else { const [px, py] = pol(0, 0, a, rr * .7); s += P(L.mancha(px, py, rr * .3, rr * (3 / n + .06), .08, 8, a), c, ` stroke="${cols[0]}" stroke-width="${f(r * .022)}" stroke-opacity=".6"`); }
    }
  }
  return s + "</g>";
};
export const dalia = (L, x, y, r, ap = .84) => capas(L, x, y, r, ap, 6, 16, ["#430B17", "#6A1322", "#84192B", "#9C2435", "#6E1424"], true);
export const ranunculo = (L, x, y, r, ap = .88) => capas(L, x, y, r, ap, 6, 11, L.R() < .6 ? ["#B4525A", "#DE8582", "#EFA59C", "#F6BFB0", "#E08E84"] : ["#BE6A45", "#E89B74", "#F4B892", "#FACFAB", "#EBA27C"], false);
export function margarita(L, x, y, r) {
  let s = ""; const g = L.r(0, 1);
  for (let i = 0; i < 11; i++) s += P(petalo(x, y, g + i / 11 * TAU, r * L.r(.9, 1.05), r * .2, 0, .6), L.e(["#FBF3E0", "#F3E6CB", "#F8ECD4"]));
  return s + `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r * .24)}" fill="#D9A441"/>`;
}
export function cala(L, x, y, r, giro = 0) {
  return `<g transform="translate(${f(x)} ${f(y)}) rotate(${giro}) scale(${f(r) / 100})">` +
    P("M-8 100C-34 44 -48 6 -42 -28C-30 -58 16 -64 62 -84C58 -36 40 40 8 100Z", "#F3ECDC") + P("M-42 -28C-30 -58 16 -64 62 -84C46 -44 18 -14 -8 -8C-26 -6 -40 -14 -42 -28Z", "#FFFBF0") +
    P("M-8 100C-34 44 -48 6 -42 -28C-34 0 -12 50 0 100Z", "#CDBFA3", ' opacity=".7"') + T("M-8 -12Q6 -34 18 -48", "#E2B13C", 9) + "</g>";
}

/* Arreglo: follaje hacia afuera, espigas, y las flores del fondo al frente. aves = [[dx, dy, r, giro, espejo], …] */
export function ramillete(L, cx, cy, rx, ry, e, { aves = [], n = 16, ramas = 12, cuelga = 0, espigas = 6, abajo = false } = {}) {
  let s = ""; const lado = (i, m) => abajo ? i / m * TAU : Math.PI * (.92 + i / (m - 1) * 1.16);
  for (let i = 0; i < ramas; i++) { const a = lado(i, ramas) + L.r(-.15, .15); s += rama(L, cx + Math.cos(a) * rx * .45, cy + Math.sin(a) * ry * .45, a, e * L.r(2.2, 3.4), L.e([0, 0, 1, 2])); }
  for (let i = 0; i < cuelga; i++) s += rama(L, cx + L.r(-.75, .75) * rx, cy + ry * L.r(.2, .7), Math.PI / 2 + L.r(-.3, .3), e * L.r(2.4, 4.4), L.e([0, 1, 2]));
  for (let i = 0; i < espigas; i++) { const a = lado(i, espigas) + L.r(-.2, .2); s += espiga(L, cx + Math.cos(a) * rx * .5, cy + Math.sin(a) * ry * .5, a, e * L.r(3, 4)); }
  aves.forEach(([dx, dy, r, g, m]) => { s += ave(L, cx + dx, cy + dy, r, g, m); });
  s += P(L.mancha(cx, cy, rx * .8, ry * .8, .15, 12), "#3A5230");
  const pts = [];
  for (let k = 0; k < 900 && pts.length < n; k++) {
    const a = L.r(0, TAU), q = Math.sqrt(L.R()), x = cx + Math.cos(a) * rx * q, y = cy + Math.sin(a) * ry * q, r = e * L.r(.62, 1.05);
    if (pts.every(([px, py, pr]) => Math.hypot(px - x, py - y) > (pr + r) * .72)) pts.push([x, y, r]);
  }
  pts.forEach(([x, y]) => { s += hoja(L, x, y, L.r(0, TAU), e * 1.5, L.e([0, 1, 2])); });
  pts.sort((p, q) => p[2] - q[2]).forEach(([x, y, r], i) => { s += [ranunculo, dalia, anemona, ranunculo, margarita, dalia, ranunculo, anemona][i % 8](L, x, y, r); });
  return s;
}

// Vela en su fanal de vidrio: (x, y) es el centro de la base
export function vela(x, y, w, h, alto = .55) {
  const v = h * alto, vw = w * .66, ry = w * .13, cera = `M${f(x - vw / 2)} ${f(y - v)}V${f(y - ry * .6)}A${f(vw / 2)} ${f(ry * .7)} 0 0 0 ${f(x + vw / 2)} ${f(y - ry * .6)}V${f(y - v)}Z`;
  return `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w * .56)}" ry="${f(ry * 1.25)}" fill="#8D8272" opacity=".7"/>` + P(cera, "#F6E6C6") +
    P(`M${f(x + vw * .14)} ${f(y - v)}H${f(x + vw / 2)}V${f(y - ry * .5)}H${f(x + vw * .2)}Z`, "#D8B384", ' opacity=".55"') + `<ellipse cx="${f(x)}" cy="${f(y - v)}" rx="${f(vw / 2)}" ry="${f(ry * .75)}" fill="#FFF4D8"/>` +
    llama(x, y - v, w * .34) +
    `<path d="M${f(x - w / 2)} ${f(y - h)}V${f(y)}A${f(w / 2)} ${f(ry)} 0 0 0 ${f(x + w / 2)} ${f(y)}V${f(y - h)}" fill="#FFFDF5" fill-opacity=".14" stroke="#FBF6E8" stroke-opacity=".75" stroke-width="${f(w * .035)}"/>` +
    `<ellipse cx="${f(x)}" cy="${f(y - h)}" rx="${f(w / 2)}" ry="${f(ry)}" fill="none" stroke="#FFFDF5" stroke-width="${f(w * .04)}" opacity=".9"/>` +
    T(`M${f(x - w * .4)} ${f(y - h * .88)}V${f(y - h * .2)}`, "#fff", w * .06, .55);
}
export function llama(x, y, h) {
  return T(`M${f(x)} ${f(y)}v${f(-h * .3)}`, "#4A3324", h * .07) + `<path d="M${f(x)} ${f(y - h * 1.5)}C${f(x + h * .4)} ${f(y - h * .8)} ${f(x + h * .3)} ${f(y - h * .15)} ${f(x)} ${f(y - h * .15)}C${f(x - h * .3)} ${f(y - h * .15)} ${f(x - h * .3)} ${f(y - h * .75)} ${f(x)} ${f(y - h * 1.5)}Z" fill="#F9A83A"/><path d="M${f(x)} ${f(y - h * 1.05)}C${f(x + h * .2)} ${f(y - h * .6)} ${f(x + h * .15)} ${f(y - h * .22)} ${f(x)} ${f(y - h * .22)}C${f(x - h * .15)} ${f(y - h * .22)} ${f(x - h * .16)} ${f(y - h * .6)} ${f(x)} ${f(y - h * 1.05)}Z" fill="#FFF3C0"/>`;
}

// Silla de madera con respaldo cruzado, vista de atrás: (x, y) base al centro, h alto total
export function silla(L, x, y, h) {
  const w = h * .56, m = L.e(["#A9682F", "#B37338", "#9C5E2A"]), o = "#74431C", g = h * .045, A = h * .52, tw = w * .47, top = y - h;
  const l = (d, k = 1) => T(d, o, g * k * 1.35) + T(d, m, g * k);
  let s = l(`M${f(x - w * .33)} ${f(y - A)}L${f(x - w * .36)} ${f(y - h * .06)}M${f(x + w * .33)} ${f(y - A)}L${f(x + w * .36)} ${f(y - h * .06)}`, .8);
  s += `<path d="M${f(x - w * .47)} ${f(y - A)}Q${f(x)} ${f(y - A - h * .07)} ${f(x + w * .47)} ${f(y - A)}L${f(x + w * .45)} ${f(y - A + h * .075)}Q${f(x)} ${f(y - A + h * .1)} ${f(x - w * .45)} ${f(y - A + h * .075)}Z" fill="#EFE3CC"/><path d="M${f(x - w * .47)} ${f(y - A + h * .055)}Q${f(x)} ${f(y - A + h * .1)} ${f(x + w * .47)} ${f(y - A + h * .055)}v${f(h * .05)}Q${f(x)} ${f(y - A + h * .15)} ${f(x - w * .47)} ${f(y - A + h * .1)}Z" fill="${o}"/>`;
  s += l(`M${f(x - tw * .8)} ${f(top + h * .08)}L${f(x + tw * .85)} ${f(y - A)}M${f(x + tw * .8)} ${f(top + h * .08)}L${f(x - tw * .85)} ${f(y - A)}`, .85);
  s += l(`M${f(x - tw)} ${f(top + h * .05)}Q${f(x - tw * .9)} ${f(y - A)} ${f(x - w * .5)} ${f(y)}M${f(x + tw)} ${f(top + h * .05)}Q${f(x + tw * .9)} ${f(y - A)} ${f(x + w * .5)} ${f(y)}`, 1.15);
  s += l(`M${f(x - tw)} ${f(top + h * .05)}Q${f(x)} ${f(top - h * .035)} ${f(x + tw)} ${f(top + h * .05)}`, 1.9);
  s += l(`M${f(x - w * .48)} ${f(y - h * .2)}Q${f(x)} ${f(y - h * .42)} ${f(x + w * .48)} ${f(y - h * .2)}`, .6);
  return s + T(`M${f(x - tw * .8)} ${f(top + h * .035)}Q${f(x)} ${f(top - h * .045)} ${f(x + tw * .8)} ${f(top + h * .035)}`, "#D79A5C", g * .5, .8);
}

// Fronda de árbol o arbusto a golpes de pincel
export function fronda(L, cx, cy, rx, ry, cols, n = 160, t = 16) {
  let s = P(L.mancha(cx, cy, rx * .82, ry * .82, .18, 12), cols[0]);
  for (let i = 0; i < n; i++) { const a = L.r(0, TAU), q = Math.sqrt(L.R()), y = cy + Math.sin(a) * ry * q; s += P(L.mancha(cx + Math.cos(a) * rx * q, y, L.r(.5, 1.1) * t, L.r(.35, .7) * t, .3, 6, L.r(0, 3)), cols[Math.max(0, Math.min(cols.length - 1, Math.floor((1 - (y - cy + ry) / (2 * ry)) * cols.length + L.r(-1.2, 1.2))))]); }
  return s;
}
// Seto recortado
export function seto(L, x0, y0, x1, y1, cols, n) {
  const pts = []; for (let x = x0; x <= x1; x += 24) pts.push([x, y0 + L.r(-4, 4)]);
  let s = P(curva(pts) + `L${x1} ${y1}L${x0} ${y1}Z`, cols[0]);
  for (let i = 0; i < n; i++) { const y = L.r(y0 - 3, y1 - 4); s += P(L.mancha(L.r(x0, x1), y, L.r(5, 11), L.r(3, 7), .3, 6, L.r(0, 3)), cols[Math.max(0, Math.min(cols.length - 1, Math.floor((1 - (y - y0) / (y1 - y0)) * cols.length + L.r(-1.4, 1.2))))]); }
  return s;
}
// Resplandor de luz cálida (capas de luces)
export const halo = (x, y, r, o = 1) => `<circle cx="${f(x)}" cy="${f(y)}" r="${f(r)}" fill="url(#halo)" opacity="${o}"/>`;
export const HALO = `<radialGradient id="halo"><stop offset="0" stop-color="#FFF1C4"/><stop offset=".16" stop-color="#FFD583" stop-opacity=".85"/><stop offset=".45" stop-color="#FFB04D" stop-opacity=".28"/><stop offset="1" stop-color="#FF9A3C" stop-opacity="0"/></radialGradient>`;
