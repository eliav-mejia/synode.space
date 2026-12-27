/* Recepción: casona de ladrillo con torreón al atardecer, guirnaldas de focos y la mesa servida con aves del paraíso
   (sustituye a la casa con fuente en la invitación 0003). Dos capas 2400×1500 alineadas por la base. El teléfono solo ve la franja central (x ≈ 875 a 1525); arriba de y ≈ 600 va el texto. */
import { Lienzo, curva, f } from "./pincel.mjs";
import { FINO, fronda, seto, silla, vela, llama, ramillete, ave, anemona, dalia, ranunculo, margarita, cala, rama, espiga, hoja } from "./flores.mjs";

const T = (d, c, w, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const R = (x, y, w, h, c, o = 1) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}" opacity="${o}"/>`;
const TX0 = 1010, TX1 = 1690, TY = 668, BASE = 1050;
// Ventanas del torreón [centro, medio ancho]: se angostan hacia las orillas porque el muro es curvo
const ARCOS = [[1070, 27], [1200, 50], [1390, 60], [1570, 48], [1656, 22]], Y0 = 800, Y1 = 990;
const HILOS = [[[60, 600], [700, 760], [1300, 700]], [[1300, 700], [1800, 800], [2340, 610]], [[60, 690], [560, 800], [1010, 716]]];
const focos = () => HILOS.flatMap(([a, b, c]) => Array.from({ length: 8 }, (_, i) => { const t = (i + .5) / 8, u = 1 - t; return [u * u * a[0] + 2 * u * t * b[0] + t * t * c[0], u * u * a[1] + 2 * u * t * b[1] + t * t * c[1]]; }));
const VELAS_F = [[596, 1132, 30, 84], [690, 1144, 26, 58], [900, 1138, 30, 84], [1530, 1138, 30, 84], [1762, 1144, 26, 58], [1846, 1132, 30, 84]];
const VELAS_M = [[950, 1386, 92, 250], [1452, 1386, 92, 236]], VOTIVAS = [[1046, 1418], [1356, 1420], [760, 1400], [1640, 1402]];

// aves = false: sin aves del paraíso, para combinar con cualquier flor de las plantillas
export function casa(aves = true) {
  const L = new Lienzo(2400, 1500, 311); L.def(FINO);
  const ORO = ["#7C6A2E", "#A08336", "#C79E45", "#E3BE62", "#F2D88C"], SETO = ["#2F4528", "#3E5A30", "#55733B", "#7C8D4A"];
  let s = "";
  [[250, 760, 230, 200], [560, 700, 220, 120], [880, 690, 170, 100], [1760, 700, 190, 130], [2060, 750, 240, 190]].forEach(([x, y, a, b]) => { s += fronda(L, x, y, a, b, ORO, 300, 19); });
  L.add(`<g filter="url(#gou)" opacity=".9">${s}</g>`);

  // Ladrillo: hiladas a soga; en el torreón se comprimen hacia los lados
  const LAD = ["#B5573A", "#A84D33", "#C4663F", "#9A442E", "#BD5F3E", "#CC7449", "#AF5237"];
  const ladrillos = (d, x0, y0, x1, y1, curvo) => {
    const id = L.id("lad"); L.def(`<clipPath id="${id}"><path d="${d}"/></clipPath>`);
    let q = `<path d="${d}" fill="#D49A74"/><g clip-path="url(#${id})">`;
    const map = curvo ? (t) => (x0 + x1) / 2 - Math.cos(t * Math.PI) * (x1 - x0) / 2 : (t) => x0 + t * (x1 - x0), n = Math.round((x1 - x0) * (curvo ? 1.35 : 1) / 30);
    for (let y = y0, k = 0; y < y1; y += 12, k++) for (let i = -1; i < n; i++) {
      const a = map(Math.max(0, Math.min(1, (i + (k % 2) * .5) / n))), b = map(Math.max(0, Math.min(1, (i + 1 + (k % 2) * .5) / n)));
      if (b - a > 2) q += R(a + 1, y + L.r(-.6, .6), b - a - 2, 9.6, L.e(LAD));
    }
    return q + "</g>";
  };
  const ala = "M330 742H1040V1060H330Z", torre = `M${TX0} ${TY}Q1350 ${TY - 26} ${TX1} ${TY}V1060H${TX0}Z`, der = "M1680 742H2090V1060H1680Z";
  s = ladrillos(ala, 330, 742, 1040, 1060) + ladrillos(der, 1680, 742, 2090, 1060);
  [[316, 1024], [1690, 2104]].forEach(([a, b]) => { s += R(a, 728, b - a, 20, "#6B5A50") + R(a, 728, b - a, 6, "#9C8776") + R(a, 790, b - a, 14, "#6B5A50") + R(a, 804, b - a, 8, "#5A2517", .4); });
  // Ventanal del ala con alero de teja
  s += R(430, 868, 430, 160, "#2B211E");
  for (let k = 0; k < 6; k++) for (let m = 0; m < 3; m++) s += R(438 + k * 71, 875 + m * 51, 62, m ? 46 : 42, L.e(["#F3D9A6", "#EBCB92", "#F7E3B8"]));
  s += T("M572 868V1028M714 868V1028", "#2B211E", 13) + R(418, 1026, 454, 16, "#5B4B44");
  s += `<path d="M412 822H880L902 868H390Z" fill="#8B7565"/>`; for (let k = 0; k < 4; k++) for (let i = 0; i < 27; i++) s += `<path d="M${406 + i * 18 - k * 4 + (k % 2) * 8} ${826 + k * 11}h15v9h-15z" fill="${L.e(["#A08A77", "#7F6A5B", "#937C6A", "#B09A84"])}"/>`;
  s += R(388, 866, 516, 6, "#3E2F29");
  // Puerta y ventana del ala derecha, apenas asoman tras las mesas
  s += R(1800, 868, 180, 150, "#2B211E"); for (let k = 0; k < 3; k++) for (let m = 0; m < 3; m++) s += R(1807 + k * 58, 874 + m * 48, 50, 42, L.e(["#F3D9A6", "#EBCB92", "#F7E3B8"]));
  s += R(1788, 1016, 204, 14, "#5B4B44");
  // Torreón
  s += ladrillos(torre, TX0, TY - 26, TX1, 1060, true);
  const cinta = (y, h, sal, c) => `<path d="M${TX0 - sal} ${y}Q1350 ${y - 26} ${TX1 + sal} ${y}V${y + h}Q1350 ${y + h - 26} ${TX0 - sal} ${y + h}Z" fill="${c}"/>`;
  s += cinta(TY - 22, 24, 16, "#6B5A50") + cinta(TY - 22, 7, 16, "#A48F7D") + cinta(726, 13, 8, "#7A675A") + cinta(739, 8, 0, "#4F2014");
  ARCOS.forEach(([x, w]) => {
    const r = w * .55, arco = (e) => `M${x - w - e} ${Y1}V${Y0 + r}Q${x - w - e} ${Y0 - e} ${x} ${Y0 - e}Q${x + w + e} ${Y0 - e} ${x + w + e} ${Y0 + r}V${Y1}Z`;
    s += `<path d="${arco(15)}" fill="#8F3F29"/>`; for (let i = 0; i <= 9; i++) { const a = Math.PI * (1 + i / 9); s += T(`M${f(x + Math.cos(a) * (w + 1))} ${f(Y0 + r + Math.sin(a) * r)}L${f(x + Math.cos(a) * (w + 14))} ${f(Y0 + r + Math.sin(a) * (r + 14))}`, "#D38A5F", 2.4, .8); }
    const id = L.id("v"); L.def(`<clipPath id="${id}"><path d="${arco(-5)}"/></clipPath>`);
    s += `<path d="${arco(0)}" fill="#261D1B"/><g clip-path="url(#${id})">` + R(x - w, Y0, 2 * w, Y1 - Y0, "#F1D7A4") + R(x - w, Y0, 2 * w, 60, "#F9E8C2") + `<path d="M${x - w} ${Y0}H${x - w * .3}Q${x - w * .5} 900 ${x - w * .4} ${Y1}H${x - w}ZM${x + w} ${Y0}H${x + w * .3}Q${x + w * .5} 900 ${x + w * .4} ${Y1}H${x + w}Z" fill="#FFF6E0"/>`;
    s += T(`M${x} ${Y0}V${Y1}M${x - w} ${Y0 + 56}H${x + w}`, "#261D1B", 6) + T(`M${x - w / 2} ${Y0}V${Y1}M${x + w / 2} ${Y0}V${Y1}M${x - w} 902H${x + w}M${x - w} 946H${x + w}`, "#261D1B", 2.6) + "</g>";
    s += R(x - w - 13, Y1 - 2, 2 * w + 26, 14, "#6B5A50") + R(x - w - 13, Y1 - 2, 2 * w + 26, 4, "#9C8776");
  });
  L.def(`<linearGradient id="bulto" gradientUnits="userSpaceOnUse" x1="${TX0}" x2="${TX1}" y1="0" y2="0"><stop offset="0" stop-color="#4A1710" stop-opacity=".62"/><stop offset=".22" stop-color="#FFC070" stop-opacity=".1"/><stop offset=".42" stop-color="#FFD08A" stop-opacity=".36"/><stop offset=".7" stop-color="#7A2C18" stop-opacity=".1"/><stop offset="1" stop-color="#3A120D" stop-opacity=".66"/></linearGradient>`);
  s += `<path d="${torre}" fill="url(#bulto)"/>`;
  L.add(`<g filter="url(#fino)">${s}</g>`);
  s = ""; for (let i = 0; i < 9; i++) s += `<path d="${L.mancha(L.r(1080, 1560), L.r(740, 980), L.r(40, 100), L.r(8, 20), .4, 9, -.5)}" fill="#FFDc94"/>`;
  L.add(`<g filter="url(#lav)" opacity=".4">${s}</g>`);

  // Seto y pasto
  s = `<path d="M180 1100H2220V1500H180Z" fill="#6F7340"/>` + L.pinceladas("M180 1100H2220V1500H180Z", { n: 700, colores: ["#8A8A4A", "#5C6536", "#A59A54", "#4F5A33"], ancho: [3, 8], largo: [20, 60], angulo: 0, dispersion: .3, opacidad: [.3, .6], caja: [180, 1100, 2220, 1500] });
  s += seto(L, 240, 1028, 2160, 1112, SETO, 3200);
  L.def(`<linearGradient id="lados" x1="0" x2="1" y1="0" y2="0"><stop offset=".09" stop-color="#000"/><stop offset=".22" stop-color="#fff"/><stop offset=".78" stop-color="#fff"/><stop offset=".91" stop-color="#000"/></linearGradient><mask id="ml" maskUnits="userSpaceOnUse" x="0" y="0" width="2400" height="1500"><rect width="2400" height="1500" fill="url(#lados)"/></mask>`);
  L.add(`<g mask="url(#ml)"><g filter="url(#gou)">${s}</g></g>`);

  // Hiedra a la izquierda, bambú a la derecha, seto y pasto
  s = T("M300 1120Q330 900 290 690", "#6E5238", 34) + fronda(L, 300, 860, 84, 230, ["#5C6B30", "#7F8538", "#AD9A42", "#D2B458"], 420, 13);
  for (let i = 0; i < 46; i++) { const x = L.r(2010, 2170), y = L.r(720, 1000); s += T(`M${f(x)} 1080L${f(x + L.r(-20, 20))} ${f(y)}`, "#66793A", 4, .7) + hoja(L, x, y, L.r(.2, 2.9), L.r(40, 70), 1) + hoja(L, x, y + 50, L.r(.2, 2.9), L.r(40, 70), 0); } s += fronda(L, 2110, 900, 80, 170, ["#4F6332", "#6F7F3A", "#94903F", "#C3AC52"], 300, 13) + fronda(L, 330, 1090, 110, 46, SETO, 200, 12) + fronda(L, 2080, 1090, 110, 46, SETO, 200, 12);
  L.add(`<g filter="url(#gou)">${s}</g>`);

  // Mesas del fondo
  s = "";
  [[745, true], [1690, false]].forEach(([x, m]) => {
    [-235, -120, 120, 235].forEach((d) => { s += silla(L, x + d, 1200, 124); });
    s += `<path d="M${x - 230} 1150V1182Q${x} 1232 ${x + 230} 1182V1150Z" fill="#8A4E22"/><ellipse cx="${x}" cy="1150" rx="230" ry="36" fill="#C58446"/><ellipse cx="${x - 30}" cy="1144" rx="170" ry="20" fill="#E2A766" opacity=".6"/>`;
    [-150, -60, 60, 150].forEach((d) => { s += `<ellipse cx="${x + d}" cy="1164" rx="36" ry="7" fill="#F5EBDA"/><path d="M${x + d - 16} 1163Q${x + d} 1148 ${x + d + 18} 1163Z" fill="#AE3A2B"/>`; });
    [-24, 4, 30].forEach((d) => { s += `<path d="M${x + d - 13} 1146V1116Q${x + d} 1108 ${x + d + 13} 1116V1146Z" fill="#B98635"/>` + R(x + d - 9, 1114, 6, 30, "#F0CD7F", .8); });
    s += ramillete(L, x, 1080, 66, 38, 20, { aves: aves ? [[-6, -42, 70, m ? -8 : 8, m]] : [], n: 13, ramas: 10, espigas: 5 });
    [-1, 0, 1].forEach((d) => { s += silla(L, x + d * 140, 1262, 152); });
  });
  VELAS_F.forEach((v) => { s += vela(...v); });
  L.add(`<g filter="url(#fino)">${s}</g>`);

  // Hilos y focos
  s = ""; HILOS.forEach(([a, b, c]) => { s += T(`M${a}Q${b} ${c}`, "#33261F", 4); });
  focos().forEach(([x, y]) => { s += R(x - 6, y, 12, 14, "#33261F") + `<path d="M${f(x - 7)} ${f(y + 14)}Q${f(x - 17)} ${f(y + 32)} ${f(x)} ${f(y + 44)}Q${f(x + 17)} ${f(y + 32)} ${f(x + 7)} ${f(y + 14)}Z" fill="#F7DFA8" stroke="#A5713A" stroke-width="2"/>`; });
  L.add(`<g mask="url(#ml)"><g filter="url(#fino)">${s}</g></g>`);
  return L.svg();
}

function copa(x, y, h, c, luz, osc) {
  const w = h * .2, b = y - h;
  let s = `<ellipse cx="${x}" cy="${y}" rx="${f(w * .82)}" ry="${f(h * .045)}" fill="${osc}"/><path d="M${x - w * .7} ${y}Q${x - 5} ${y - h * .05} ${x - 5} ${y - h * .2}Q${x - 13} ${y - h * .28} ${x - 5} ${y - h * .34}L${x - 6} ${y - h * .46}H${x + 6}L${x + 5} ${y - h * .34}Q${x + 13} ${y - h * .28} ${x + 5} ${y - h * .2}Q${x + 5} ${y - h * .05} ${x + w * .7} ${y}Z" fill="${c}"/>`;
  const d = `M${f(x - w)} ${f(b)}C${f(x - w * 1.25)} ${f(b + h * .34)} ${f(x - w * .7)} ${f(b + h * .54)} ${x} ${f(b + h * .56)}C${f(x + w * .7)} ${f(b + h * .54)} ${f(x + w * 1.25)} ${f(b + h * .34)} ${f(x + w)} ${f(b)}Z`;
  s += `<path d="${d}" fill="${c}" opacity=".9"/>`;
  for (let k = 0; k < 4; k++) for (let i = -2; i <= 2; i++) { const px = x + (i + (k % 2) * .5 - .25) * w * .46, py = b + h * (.17 + k * .085); if (Math.abs(px - x) < w * (.95 - k * .12)) s += `<path d="M${f(px)} ${f(py - h * .045)}l${f(w * .2)} ${f(h * .045)}l${f(-w * .2)} ${f(h * .045)}l${f(-w * .2)} ${f(-h * .045)}Z" fill="${luz}" opacity=".5" stroke="${osc}" stroke-width="1.6"/>`; }
  s += `<path d="M${f(x + w * .5)} ${f(b + 6)}C${f(x + w * .85)} ${f(b + h * .3)} ${f(x + w * .5)} ${f(b + h * .48)} ${x} ${f(b + h * .55)}C${f(x + w * .7)} ${f(b + h * .54)} ${f(x + w * 1.25)} ${f(b + h * .34)} ${f(x + w)} ${f(b)}Z" fill="${osc}" opacity=".45"/>`;
  return s + `<ellipse cx="${x}" cy="${f(b)}" rx="${f(w)}" ry="${f(h * .04)}" fill="${luz}" fill-opacity=".6" stroke="${luz}" stroke-width="3"/>` + T(`M${f(x - w * .72)} ${f(b + h * .06)}Q${f(x - w * .92)} ${f(b + h * .26)} ${f(x - w * .55)} ${f(b + h * .42)}`, "#fff", 5, .65);
}

export function mesa(aves = true) {
  const L = new Lienzo(2400, 1500, 419); L.def(FINO);
  // Tablero redondo de madera
  const tab = "M300 1500C330 1350 720 1262 1200 1262C1680 1262 2070 1350 2100 1500Z"; let s = "";
  s += silla(L, 560, 1440, 250) + silla(L, 1840, 1440, 250);
  s += `<path d="${tab}" fill="#B9763A"/>` + L.pinceladas(tab, { n: 420, colores: ["#CF8E4E", "#A5642E", "#DDA05F", "#95572A", "#C27F41"], ancho: [3, 9], largo: [60, 220], angulo: 0, dispersion: .05, opacidad: [.25, .55], caja: [300, 1262, 2100, 1500] });
  s += T("M308 1484C360 1346 730 1266 1200 1266C1670 1266 2040 1346 2092 1484", "#EDB878", 6, .8);
  [1300, 1348, 1408, 1470].forEach((y) => { s += T(`M${1200 - Math.sqrt((y - 1262) / 238) * 800} ${y}H${1200 + Math.sqrt((y - 1262) / 238) * 800}`, "#7E4720", 2.4, .45); });
  L.add(`<g filter="url(#gou)">${s}</g>`);
  L.add(`<g filter="url(#lav)" opacity=".55">${[950, 1452].map((x) => `<ellipse cx="${x}" cy="1424" rx="110" ry="34" fill="#FFD48A"/>`).join("")}<ellipse cx="1200" cy="1412" rx="230" ry="30" fill="#6B3616"/></g>`);

  // Charola de espejo y floreros dorados
  s = `<ellipse cx="1200" cy="1398" rx="196" ry="33" fill="#8C5A30"/><ellipse cx="1200" cy="1394" rx="194" ry="31" fill="#D9B07A"/><ellipse cx="1160" cy="1388" rx="130" ry="15" fill="#F6DCAE" opacity=".7"/>`;
  const oro = L.degradado([[0, "#7A4F17"], [.18, "#D9A748"], [.34, "#FBE7A8"], [.52, "#C08E35"], [.72, "#8F6220"], [.88, "#E3B75E"], [1, "#6E4614"]], 0, 0, 1, 0);
  const florero = (x, y, w, h) => `<path d="M${x - w * .24} ${y - h}H${x + w * .24}V${y - h * .8}C${x + w * .56} ${y - h * .72} ${x + w * .54} ${y - h * .2} ${x + w * .42} ${y}Q${x} ${y + h * .08} ${x - w * .42} ${y}C${x - w * .54} ${y - h * .2} ${x - w * .56} ${y - h * .72} ${x - w * .24} ${y - h * .8}Z" fill="${oro}"/><ellipse cx="${x}" cy="${y - h}" rx="${w * .3}" ry="${w * .07}" fill="#F3D58A" stroke="#8F6220" stroke-width="2"/>`;
  // Tallos y follaje antes de los floreros
  [[1110, 1268], [1246, 1262], [1186, 1300], [1290, 1284]].forEach(([x, y], k) => { for (let i = 0; i < 5; i++) s += T(`M${x} ${y}Q${x + L.r(-20, 20)} ${y - 80} ${f(x + L.r(-80, 80))} ${f(y - L.r(110, 190))}`, L.e(["#5B7A3C", "#48682F", "#7A9150"]), 5); });
  for (let i = 0; i < 17; i++) { const a = Math.PI * (.95 + i / 16 * 1.1); s += rama(L, 1200 + Math.cos(a) * 90, 1196 + Math.sin(a) * 60, a, L.r(90, 150), L.e([0, 1, 1])); }
  for (let i = 0; i < 12; i++) { const a = Math.PI * (1.04 + i / 11 * .92); s += espiga(L, 1200 + Math.cos(a) * 80, 1180 + Math.sin(a) * 60, a, L.r(150, 215)); }
  s += T("M1190 1280Q1180 1120 1160 1010", "#5E8045", 13) + T("M1187 1280Q1177 1120 1157 1010", "#A9BE72", 4, .7) + T("M1240 1270Q1290 1140 1300 1060", "#5E8045", 10);
  s += aves ? ave(L, 1290, 1026, 118, 16) + ave(L, 1156, 966, 172, -6, false) : cala(L, 1156, 1000, 78, -8) + cala(L, 1296, 1040, 66, 14) + rama(L, 1220, 1130, -1.5, 170, 1);
  s += florero(1110, 1380, 92, 118) + florero(1252, 1366, 74, 108) + florero(1300, 1394, 74, 114) + florero(1190, 1412, 96, 118);
  [[1082, 1226, 1.9], [1330, 1220, 1], [1216, 1252, 2.2], [1150, 1130, 4], [1260, 1140, 5.2]].forEach(([x, y, a]) => { for (let i = 0; i < 4; i++) s += hoja(L, x, y, a + i * .8, 62, i % 3); });
  s += T("M1300 1290Q1350 1180 1374 1140", "#7D9A54", 9) + cala(L, 1392, 1084, 62, 24);
  s += margarita(L, 1078, 1070, 30) + margarita(L, 1130, 1110, 34) + margarita(L, 1384, 1192, 27) + margarita(L, 1118, 1250, 26) + margarita(L, 1330, 1090, 26) + ranunculo(L, 1168, 1156, 30) + ranunculo(L, 1322, 1158, 34);
  s += dalia(L, 1296, 1124, 54) + anemona(L, 1218, 1098, 58) + ranunculo(L, 1088, 1184, 58) + ranunculo(L, 1218, 1176, 56) + dalia(L, 1340, 1232, 54) + ranunculo(L, 1166, 1246, 42) + anemona(L, 1254, 1234, 62);
  VELAS_M.forEach((v) => { s += vela(...v); });
  VOTIVAS.forEach(([x, y]) => { s += `<path d="M${x - 32} ${y - 62}L${x - 25} ${y}Q${x} ${y + 9} ${x + 25} ${y}L${x + 32} ${y - 62}Z" fill="#F6DDA8" fill-opacity=".72"/>` + R(x - 19, y - 32, 38, 30, "#FFF3D6") + llama(x, y - 32, 20) + T([-22, -11, 0, 11, 22].map((d) => `M${x + d * 1.25} ${y - 58}L${x + d} ${y - 3}`).join(""), "#FFF9E8", 3, .6) + `<ellipse cx="${x}" cy="${y - 62}" rx="32" ry="7" fill="none" stroke="#FFFBEF" stroke-width="3"/>`; });
  // Lugares: bajoplato, plato, cubiertos y servilleta anudada
  const lugar = (x, y, e) => {
    let q = `<ellipse cx="${x}" cy="${y}" rx="${168 * e}" ry="${40 * e}" fill="#8F6233"/>`; for (let k = 0; k < 4; k++) q += `<ellipse cx="${x}" cy="${y - 2}" rx="${(164 - k * 9) * e}" ry="${(38 - k * 2.6) * e}" fill="none" stroke="${k % 2 ? "#C99A5C" : "#B27F44"}" stroke-width="${5 * e}" stroke-dasharray="${9 * e} 3"/>`;
    q += `<ellipse cx="${x}" cy="${y - 8 * e}" rx="${134 * e}" ry="${31 * e}" fill="#D9CBB4"/><ellipse cx="${x}" cy="${y - 11 * e}" rx="${132 * e}" ry="${29 * e}" fill="#FBF5E9"/><ellipse cx="${x}" cy="${y - 10 * e}" rx="${92 * e}" ry="${18 * e}" fill="#EFE5D3"/>`;
    q += `<g transform="translate(${x} ${y - 14 * e}) scale(${e})"><path d="M-6 -8C-50 -34 -96 -22 -124 6C-100 10 -84 20 -70 18C-46 12 -26 8 -4 6Z" fill="#B23A29"/><path d="M8 -8C44 -36 88 -30 112 -8C98 0 92 12 78 16C52 14 30 10 8 8Z" fill="#C24734"/><path d="M-22 4C-30 30 -40 52 -62 74H18C10 50 14 26 16 6Z" fill="#A93424"/><ellipse cx="2" cy="-4" rx="26" ry="19" fill="#CE5640"/><path d="M-18 -8Q2 -22 22 -8M-20 2Q2 -10 24 2M-90 0Q-54 -14 -26 -4M90 -10Q58 -18 30 -6M-22 20Q-30 46 -44 70M0 20Q-6 46 -10 70" stroke="#7E2216" stroke-width="3" fill="none" opacity=".55"/></g>`;
    [-1, 1].forEach((d) => [198, 218].forEach((u, i) => { q += T(`M${x + d * u * e} ${y - 26 * e}L${x + d * (u + 16) * e} ${y + 40 * e}`, "#8C8478", 7 * e) + T(`M${x + d * u * e} ${y - 26 * e}L${x + d * (u + 16) * e} ${y + 40 * e}`, "#F3EEE4", 3 * e); }));
    return q;
  };
  s += lugar(1200, 1480, .92) + lugar(700, 1462, .82) + lugar(1700, 1462, .82);
  s += copa(872, 1430, 205, "#C77B22", "#F5C56C", "#7D430F") + copa(1536, 1434, 205, "#8E1B26", "#D8606A", "#4D0B14") + copa(812, 1392, 180, "#7E8130", "#C9C873", "#474A17") + copa(1598, 1396, 180, "#D98E70", "#FAD3BC", "#9A5138") + copa(480, 1470, 190, "#7E8130", "#C9C873", "#474A17") + copa(1920, 1470, 190, "#C77B22", "#F5C56C", "#7D430F");
  L.add(`<g filter="url(#fino)">${s}</g>`);
  return L.svg();
}

