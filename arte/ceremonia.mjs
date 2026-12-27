/* Ceremonia: patio de piedra con remate mixtilíneo, arco de tela y flores, sillas y velas (fondo de la portada 0003).
   3000×1000: el centro de mesa de la portada queda al frente en x = 1500 y tapa la zona del altar.
   patio() es la escena de día; patioLuces() son solo las luces que se encienden al ocaso, alineadas con ella. */
import { Lienzo, f } from "./pincel.mjs";
import { FINO, HALO, halo, fronda, seto, silla, vela, ramillete } from "./flores.mjs";

const SUELO = 880, CX = 1500;
const T = (d, c, w, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linejoin="round" opacity="${o}"/>`;
const R = (x, y, w, h, c, o = 1) => `<rect x="${f(x)}" y="${f(y)}" width="${f(w)}" height="${f(h)}" fill="${c}" opacity="${o}"/>`;
const VENTANAS = [[470, 590, 210, 200], [2320, 590, 210, 200], [1030, 610, 110, 180], [1860, 610, 110, 180]];
const VELAS = [[1112, 962, 34, 92], [1152, 978, 40, 72], [1888, 962, 34, 92], [1848, 978, 40, 72], [1010, 990, 44, 128], [1990, 990, 44, 128], [960, 996, 38, 92], [2040, 996, 38, 92]];
const REMATE = "M980 452H1080V420H1124Q1130 352 1190 350Q1252 350 1262 412H1290Q1310 268 1500 266Q1690 268 1710 412H1738Q1748 350 1810 350Q1870 352 1876 420H1920V452H2020";

// aves = false: los arreglos van sin aves del paraíso, para combinar con cualquier flor de las plantillas
export function patio(aves = true) {
  const L = new Lienzo(3000, 1000, 203); L.def(FINO);
  const VERDE = ["#4E6A3A", "#6B8544", "#8FA052", "#B9B25F", "#DCC66F"], SETO = ["#2C4A2A", "#3A5E33", "#4B733C", "#66894A"];
  // Árboles detrás
  let s = "";
  [[300, 470, 260, 210], [640, 400, 240, 150], [1000, 370, 200, 140], [1330, 350, 170, 120], [1690, 350, 180, 120], [2010, 370, 210, 140], [2370, 400, 240, 150], [2710, 470, 260, 210]].forEach(([x, y, a, b]) => { s += fronda(L, x, y, a, b, VERDE, 300, 20); });
  L.add(`<g filter="url(#gou)" opacity=".92">${s}</g>`);

  // Muros: argamasa y piedra por piedra
  const muro = `M250 540H980V452${REMATE.slice(8)}V540H2750V${SUELO}H250Z`;
  L.def(`<clipPath id="muro"><path d="${muro}"/></clipPath>`);
  s = `<path d="${muro}" fill="#CDB897"/><g clip-path="url(#muro)">`;
  const PIEDRA = ["#B1926F", "#9A7D5E", "#C2A67F", "#857058", "#A78A6B", "#776552", "#B99F80", "#A08B78", "#C9A882"];
  for (let y = 270, k = 0; y < SUELO + 14; y += 24, k++) for (let x = 250 + (k % 2) * 19; x < 2760; x += 38) {
    if (y < 520 && (x < 950 || x > 2050)) continue;
    const px = x + L.r(-7, 7), py = y + L.r(-5, 5), a = L.r(15, 21), b = L.r(9, 13), c = L.e(PIEDRA), g = L.r(-.3, .3);
    s += `<path d="${L.mancha(px, py + 2, a, b, .2, 7, g)}" fill="#6B5742" opacity=".55"/><path d="${L.mancha(px, py, a, b, .2, 7, g)}" fill="${c}"/><path d="${L.mancha(px - 3, py - 3, a * .55, b * .4, .3, 6, g)}" fill="#E8D2AC" opacity=".35"/>`;
  }
  s += "</g>";
  // Pretil blanco con almenas en las alas
  const almenas = (x0, x1) => { let d = `M${x0} 552V462`; for (let x = x0; x < x1 - 60; x += 122) d += `H${x}V436H${x + 62}V462`; return d + `H${x1}V552Z`; };
  [[236, 980], [2020, 2764]].forEach(([a, b]) => {
    const d = almenas(a, b);
    s += `<path d="${d}" fill="#EFE7D8"/>` + L.pinceladas(d, { n: 120, colores: ["#FBF6EB", "#DDD1BD", "#E6DCCB"], ancho: [5, 12], largo: [20, 70], angulo: Math.PI / 2, dispersion: .4, opacidad: [.3, .6], caja: [a, 430, b, 552] });
    s += T(d.replace(/V552Z$/, "").replace(/^M\S+ 552V/, `M${a} `), "#85817C", 11) + R(a - 6, 538, b - a + 12, 20, "#7D7974") + R(a - 6, 538, b - a + 12, 5, "#ABA59C") + R(a, 558, b - a, 9, "#5D4A38", .4);
  });
  // Remate mixtilíneo de cantera gris
  s += T(REMATE, "#6F6B67", 24) + `<path d="${REMATE}" transform="translate(0 -6)" stroke="#A29C93" stroke-width="8" fill="none"/>`;
  // Pilastras blancas con pináculo
  [980, 2020].forEach((x) => {
    const p = `M${x - 36} 400H${x + 36}V${SUELO}H${x - 36}Z`;
    s += `<path d="${p}" fill="#EDE4D4"/>` + L.pinceladas(p, { n: 60, colores: ["#FBF6EB", "#D8CCB8", "#E6DCCB"], ancho: [5, 12], largo: [30, 90], angulo: Math.PI / 2, dispersion: .2, opacidad: [.3, .6], caja: [x - 36, 400, x + 36, SUELO] });
    s += R(x + 22, 400, 14, SUELO - 400, "#A8987F", .45) + `<path d="M${x - 26} 384L${x - 9} 232Q${x} 214 ${x + 9} 232L${x + 26} 384Z" fill="#F3ECDF"/><path d="M${x + 4} 222L${x + 9} 232L${x + 26} 384H${x + 8}Z" fill="#B7A88F" opacity=".6"/>`;
    s += R(x - 48, 380, 96, 24, "#7D7974") + R(x - 48, 380, 96, 6, "#ABA59C") + R(x - 46, 538, 92, 20, "#7D7974") + R(x - 46, 538, 92, 5, "#ABA59C") + R(x - 44, 832, 88, 48, "#E2D7C4");
  });
  // Ventanas con reja
  VENTANAS.forEach(([x, y, w, h], i) => {
    s += i < 2 ? R(x - 26, y - 44, w + 52, 30, "#F0E8DA") + R(x - 40, y - 60, w + 80, 20, "#7D7974") + R(x - 40, y - 60, w + 80, 5, "#ABA59C") : R(x - 30, y - 34, w + 60, h + 40, "#D9BE93") + T(`M${x - 30} ${y + 50}h30M${x - 30} ${y + 110}h30M${x + w} ${y + 40}h30M${x + w} ${y + 120}h30M${x + w * .5} ${y - 34}v34`, "#A58860", 3, .7);
    s += R(x, y, w, h, "#3B2519");
    const n = i < 2 ? 3 : 2;
    for (let k = 0; k < n; k++) for (let m = 0; m < 3; m++) s += R(x + 9 + k * (w - 9) / n, y + 10 + m * (h - 10) / 3, (w - 9) / n - 9, (h - 10) / 3 - 9, L.e(["#8A6A4A", "#73563D", "#9C7C58"]));
    for (let k = 1; k < w / 22; k++) s += T(`M${f(x + k * 22)} ${y}v${h}`, "#241A17", 2.6, .85);
    s += T(`M${x} ${y + h * .3}h${w}M${x} ${y + h * .7}h${w}`, "#241A17", 3, .85) + R(x, y, w, 8, "#1C110C", .6);
  });
  // Portada: cornisa, pilastras, arco blanco y puerta de madera
  s += R(1222, 520, 60, SUELO - 520, "#EFE7D8") + R(1718, 520, 60, SUELO - 520, "#EFE7D8") + R(1268, 520, 14, SUELO - 520, "#A8987F", .4) + R(1764, 520, 14, SUELO - 520, "#A8987F", .4);
  s += R(1212, 566, 80, 16, "#7D7974") + R(1708, 566, 80, 16, "#7D7974") + `<path d="M1170 478H1830L1806 520H1194Z" fill="#6F6B67"/>` + R(1160, 466, 680, 16, "#8B8781") + R(1160, 466, 680, 5, "#B4AEA5") + R(1194, 520, 612, 10, "#4F3F30", .45);
  s += `<path d="M1296 ${SUELO}V736A204 176 0 0 1 1704 736V${SUELO}Z" fill="#F1E9DB"/><path d="M1338 ${SUELO}V736A162 138 0 0 1 1662 736V${SUELO}Z" fill="#4A2815"/>`;
  for (let k = 0; k < 4; k++) { const x = 1348 + k * 78; s += R(x, 720, 70, 160, L.e(["#7A4423", "#844B27"])); for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) s += R(x + 7 + a * 30, 728 + b * 36, 25, 30, L.e(["#B98B5A", "#A67747", "#C79C6C"])); }
  s += T("M1500 610V880M1338 712H1662", "#2F180C", 6) + `<path d="M1350 706A150 118 0 0 1 1650 706Z" fill="#6B3B1E"/>` + T("M1500 706V592M1500 706L1394 626M1500 706L1606 626", "#3B200F", 5);
  L.add(`<g filter="url(#fino)">${s}</g>`);
  // Luz dorada y sombra de árboles sobre el muro
  s = ""; for (let i = 0; i < 12; i++) s += `<path d="${L.mancha(L.r(300, 2700), L.r(500, 820), L.r(60, 170), L.r(16, 40), .4, 10, -.4)}" fill="${L.e(["#FFE2A0", "#FFD98C", "#5B4430"])}"/>`;
  L.add(`<g filter="url(#lav)" opacity=".32" clip-path="url(#muro)">${s}</g>`);

  // Patio de adoquín
  s = `<path d="M60 872H2940V1000H60Z" fill="#A9998A"/>`;
  for (let y = 876, k = 0; y < 1010; k++) { const h = 9 + k * 2.6, w = h * 3.4; for (let x = 60 - (k % 2) * w / 2; x < 2960; x += w) s += `<path d="${L.mancha(x, y + h / 2, w * .49, h * .47, .1, 8)}" fill="${L.e(["#C2B1A0", "#B5A493", "#CDBCA8", "#AB9A8B", "#BCA796"])}"/>`; y += h; }
  L.def(`<linearGradient id="lados" x1="0" x2="1" y1="0" y2="0"><stop offset=".01" stop-color="#000"/><stop offset=".09" stop-color="#fff"/><stop offset=".91" stop-color="#fff"/><stop offset=".99" stop-color="#000"/></linearGradient><mask id="ml" maskUnits="userSpaceOnUse" x="0" y="0" width="3000" height="1000"><rect width="3000" height="1000" fill="url(#lados)"/></mask>`);
  L.add(`<g mask="url(#ml)"><g filter="url(#fino)">${s}</g></g>`);

  // Setos, arbustos y los árboles que cierran los lados
  s = seto(L, 300, 772, 930, 892, SETO, 1500) + seto(L, 2130, 772, 2700, 892, SETO, 1400) + fronda(L, 2150, 800, 92, 100, SETO, 260, 11);
  s += T("M2262 880V740", "#7A5A3C", 10) + fronda(L, 2262, 690, 82, 96, ["#3F6137", "#557A41", "#76944F", "#9DAE62"], 240, 11) + `<path d="M2226 862H2298L2288 910H2236Z" fill="#B0603D"/>` + R(2220, 856, 84, 12, "#C97A50");
  s += T("M200 900Q190 700 250 520M2800 900Q2812 700 2750 520", "#6E5238", 26) + fronda(L, 170, 560, 170, 250, VERDE, 420, 20) + fronda(L, 2830, 560, 170, 250, VERDE, 420, 20) + fronda(L, 210, 870, 130, 60, SETO, 220, 12) + fronda(L, 2790, 870, 130, 60, SETO, 220, 12);
  L.add(`<g filter="url(#gou)">${s}</g>`);

  // Sillas en filas a los lados del pasillo
  s = "";
  [[912, 84, 58], [946, 104, 74], [990, 132, 96]].forEach(([y, h, paso], k) => {
    for (let x = 1010 - k * 46; x > 330 - k * 30; x -= paso) s += silla(L, x, y, h);
    for (let x = 1990 + k * 46; x < 2670 + k * 30; x += paso) s += silla(L, x, y, h);
  });
  L.add(`<g filter="url(#fino)">${s}</g>`);

  // Arco de tela: el aro, la caída que cruza y las dos cortinas
  const tela = (d, g) => `<path d="${d}" fill="${g}"/>`;
  const G = L.degradado([[0, "#D9C5A8"], [.2, "#FFF8E9"], [.38, "#E3D2B8"], [.55, "#FFFAEE"], [.75, "#DCC9AD"], [1, "#F8EDD9"]], 0, 0, 1, 0);
  s = T("M1126 930V700Q1130 372 1500 368Q1870 372 1874 700V930", "#8A5D36", 15) + T("M1122 930V700Q1126 368 1500 364Q1866 368 1870 700V930", "#C08B58", 6);
  s += tela("M1100 560C1090 700 1094 820 1072 944Q1140 966 1204 944C1190 820 1196 690 1210 560Z", G) + tela("M1790 600C1806 720 1800 830 1790 944Q1860 966 1930 942C1908 820 1910 690 1896 580Z", G);
  s += tela("M1290 412Q1500 340 1690 424Q1850 500 1892 640L1800 690Q1770 560 1650 520Q1480 470 1290 412Z", L.degradado([[0, "#FFFBF0"], [.45, "#EADBC2"], [.7, "#FFF9EC"], [1, "#CDB696"]], .2, 0, .5, 1));
  s += T("M1300 408Q1520 372 1690 452Q1830 520 1868 650M1330 412Q1540 410 1670 482Q1790 545 1838 668M1400 430Q1560 450 1660 510Q1760 560 1812 676", "#B79F7D", 3, .55);
  s += T("M1122 600C1116 740 1118 850 1102 944M1150 600C1146 740 1150 850 1140 950M1180 600C1174 740 1176 850 1176 944M1822 640C1832 760 1826 860 1822 946M1850 640C1862 760 1856 860 1860 948M1878 640C1890 760 1884 860 1896 942", "#B79F7D", 3, .5);
  L.add(`<g filter="url(#fino)">${s}</g>`);
  // Flores: racimo alto a la izquierda, menor a la derecha, y ramos al pie
  const A1 = [[-40, -70, 92, -8, true], [44, -84, 100, 10], [-96, -10, 74, -50, true], [120, -62, 76, 30]], A2 = [[-20, -66, 84, -14, true], [40, -62, 88, 12], [76, 0, 64, 52]];
  L.add(`<g filter="url(#fino)">${ramillete(L, 1186, 500, 112, 116, 31, { aves: aves ? A1 : [], n: 30, ramas: 16, cuelga: 9, abajo: true })}${ramillete(L, 1850, 596, 78, 88, 27, { aves: aves ? A2 : [], n: 20, ramas: 13, cuelga: 7, abajo: true })}</g>`);
  s = "";
  [[1060, 900, 1, true], [1940, 900, 1, false]].forEach(([x, y, e, m]) => {
    s += `<path d="M${x - 34} ${y + 26}C${x - 52} ${y + 60} ${x - 30} ${y + 92} ${x - 24} ${y + 100}H${x + 24}C${x + 30} ${y + 92} ${x + 52} ${y + 60} ${x + 34} ${y + 26}Z" fill="#E9DCC6"/><path d="M${x + 8} ${y + 26}H${x + 34}C${x + 52} ${y + 60} ${x + 30} ${y + 92} ${x + 24} ${y + 100}H${x + 6}C${x + 24} ${y + 70} ${x + 18} ${y + 46} ${x + 8} ${y + 26}Z" fill="#B49F80" opacity=".6"/>`;
    s += ramillete(L, x, y, 60, 44, 23, { aves: aves ? [[-20, -44, 72, -12, true], [26, -46, 76, 14, false]] : [], n: 14, ramas: 11, cuelga: 4 });
  });
  VELAS.forEach((v) => { s += vela(...v); });
  L.add(`<g filter="url(#fino)">${s}</g>`);
  return L.svg();
}

export function patioLuces() {
  const L = new Lienzo(3000, 1000, 5); L.def(HALO);
  let s = "";
  VENTANAS.forEach(([x, y, w, h], i) => { const n = i < 2 ? 3 : 2; for (let k = 0; k < n; k++) for (let m = 0; m < 3; m++) s += R(x + 9 + k * (w - 9) / n, y + 10 + m * (h - 10) / 3, (w - 9) / n - 9, (h - 10) / 3 - 9, "#FFC56B", .82); s += halo(x + w / 2, y + h / 2, w * 1.1, .55); });
  for (let k = 0; k < 4; k++) for (let a = 0; a < 2; a++) for (let b = 0; b < 3; b++) s += R(1355 + k * 78 + a * 30, 728 + b * 36, 25, 30, "#FFCB78", .8);
  s += halo(CX, 740, 330, .5);
  VELAS.forEach(([x, y, w, h]) => { s += halo(x, y - h * .66, w * 2.1, .8); });
  // Guirnalda de luces dentro del arco
  for (let i = 0; i <= 26; i++) { const t = Math.PI * (1 - i / 26), x = CX + Math.cos(t) * 356, y = 720 - Math.sin(t) * 330; s += halo(x, y, 26, .9); }
  L.add(s); return L.svg();
}
