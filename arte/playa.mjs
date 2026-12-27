/* Playa: mar al atardecer, arco de madera con tela y flores, sillas en la arena y palmeras a los lados.
   2400×1500 con cielo transparente (lo pone el CSS); es una de las ubicaciones de las plantillas. */
import { Lienzo, f } from "./pincel.mjs";
import { FINO, petalo, ramillete, silla, vela } from "./flores.mjs";

const T = (d, c, w, o = 1) => `<path d="${d}" stroke="${c}" stroke-width="${f(w)}" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;

function palmera(L, x0, y0, x1, y1, r) {
  const cx = (x0 + x1) / 2 + (x0 - x1) * .35, cy = (y0 + y1) / 2 + 40, en = (t) => { const u = 1 - t; return [u * u * x0 + 2 * u * t * cx + t * t * x1, u * u * y0 + 2 * u * t * cy + t * t * y1]; };
  let s = "", h = "";
  for (let i = 0; i <= 46; i++) { const [x, y] = en(i / 46), w = 27 - i * .3; s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(w)}" ry="13" fill="${["#8A6A4A", "#9C7B57", "#7A5C40"][i % 3]}"/>` + T(`M${f(x - w * .7)} ${f(y + 7)}Q${f(x)} ${f(y + 14)} ${f(x + w * .7)} ${f(y + 7)}`, "#5B422C", 2.5, .6); }
  const V = ["#3F6B3E", "#53834A", "#6F9A54", "#2F5636", "#87AD5F"];
  for (let i = 0; i < 13; i++) {
    const a = -Math.PI / 2 + (i - 6) * .43 + L.r(-.12, .12), l = r * L.r(.82, 1.08), cae = .5 + Math.abs(Math.cos(a)) * .35, c = L.e(V);
    const p = (t) => [x1 + Math.cos(a) * l * t, y1 + Math.sin(a) * l * t * .8 + l * cae * t * t];
    let d = "";
    for (let k = 1; k <= 17; k++) { const t = k / 17, [x, y] = p(t), [qx, qy] = p(Math.max(0, t - .05)), g = Math.atan2(y - qy, x - qx), w = l * .3 * Math.sin(Math.PI * Math.min(1, t * .85 + .12)) + 8; [-1, 1].forEach((m) => { d += petalo(x, y, g + m * (.95 - t * .45), w, w * .07, m * .15); }); }
    const [mx, my] = p(.5), [ex, ey] = p(1);
    h += `<path d="${d}" fill="${c}"/>` + T(`M${f(x1)} ${f(y1)}Q${f(mx * 2 - (x1 + ex) / 2)} ${f(my * 2 - (y1 + ey) / 2)} ${f(ex)} ${f(ey)}`, "#C9C77A", 3.5, .8);
  }
  for (let i = 0; i < 4; i++) h += `<circle cx="${f(x1 - 24 + i * 16)}" cy="${f(y1 + 16 + (i % 2) * 10)}" r="15" fill="${i % 2 ? "#7A5230" : "#8F6338"}"/>`;
  return s + h;
}

export function playa() {
  const L = new Lienzo(2400, 1500, 77); L.def(FINO);
  L.def(`<linearGradient id="lados" x1="0" x2="1" y1="0" y2="0"><stop offset="0" stop-color="#000"/><stop offset=".07" stop-color="#fff"/><stop offset=".93" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="ml" maskUnits="userSpaceOnUse" x="0" y="0" width="2400" height="1500"><rect width="2400" height="1500" fill="url(#lados)"/></mask>`);
  // Mar por franjas, con el camino de luz al centro
  let s = `<path d="M0 842H2400V1110H0Z" fill="${L.degradado([[0, "#7FA9AE"], [.35, "#5E979F"], [.75, "#7DB7B4"], [1, "#BFDCD0"]])}"/>`;
  for (let i = 0; i < 520; i++) { const y = 848 + Math.pow(L.R(), 1.3) * 230, x = L.r(0, 2400), k = (y - 840) / 240, w = 26 + k * 110; s += T(`M${f(x)} ${f(y)}q${f(w / 2)} ${f(-3 - k * 5)} ${f(w)} 0`, L.e(["#A9D0CC", "#4C848F", "#DDEEE4", "#6FA6AB"]), 2 + k * 3, L.r(.35, .75)); }
  for (let i = 0; i < 130; i++) { const y = L.r(846, 1080), k = (y - 840) / 240, x = 1200 + L.r(-1, 1) * (60 + k * 230), w = 20 + k * 60; s += T(`M${f(x - w)} ${f(y)}h${f(w * 2)}`, L.e(["#FFE7B8", "#FFF4D8", "#FBCF93"]), 2 + k * 3, L.r(.4, .85)); }
  // Montes lejanos
  s = `<path d="M0 844C160 800 300 770 470 800C600 822 700 836 860 844ZM1640 844C1800 822 1900 786 2060 790C2220 794 2320 816 2400 826V844Z" fill="#8FA5AE" opacity=".8"/>` + s;
  // Arena, espuma y huellas de viento
  s += `<path d="M0 1086C300 1060 620 1112 960 1088C1300 1066 1640 1112 1980 1084C2140 1072 2300 1080 2400 1090V1500H0Z" fill="${L.degradado([[0, "#C9A878"], [.12, "#E3C799"], [.5, "#EFDAB2"], [1, "#F4E6C8"]])}"/>`;
  [[0, "#FFFDF4", 12, .95], [16, "#F3E3C0", 8, .7]].forEach(([dy, c, w, o]) => { s += T(`M0 ${1086 + dy}C300 ${1060 + dy} 620 ${1112 + dy} 960 ${1088 + dy}C1300 ${1066 + dy} 1640 ${1112 + dy} 1980 ${1084 + dy}C2140 ${1072 + dy} 2300 ${1080 + dy} 2400 ${1090 + dy}`, c, w, o); });
  for (let i = 0; i < 420; i++) { const y = L.r(1130, 1490), x = L.r(0, 2400), w = L.r(20, 90); s += T(`M${f(x)} ${f(y)}q${f(w / 2)} ${f(L.r(-7, 7))} ${f(w)} 0`, L.e(["#D7B884", "#FBF0D8", "#E6CC9E", "#C8A673"]), L.r(1.5, 4), L.r(.3, .7)); }
  L.add(`<g mask="url(#ml)"><g filter="url(#fino)">${s}</g></g>`);
  // Pasillo de pétalos
  s = `<path d="M1130 1180H1270L1420 1500H980Z" fill="#FFFBF0" opacity=".75"/>`;
  for (let i = 0; i < 260; i++) { const y = L.r(1180, 1498), k = (y - 1180) / 320, m = L.e([-1, 1]), x = 1200 + m * (72 + k * 150) + L.r(-14, 14) * (1 + k); s += `<ellipse cx="${f(x)}" cy="${f(y)}" rx="${f(5 + k * 7)}" ry="${f(3 + k * 4)}" fill="${L.e(["#D98E8D", "#F4C8BE", "#FFFFFF", "#B4636A", "#F2B79A"])}" transform="rotate(${f(L.r(0, 90))} ${f(x)} ${f(y)})"/>`; }
  // Palmeras
  s += palmera(L, 250, 1290, 400, 640, 330) + palmera(L, 70, 1330, 170, 820, 260) + palmera(L, 2150, 1290, 2010, 650, 330) + palmera(L, 2330, 1330, 2240, 830, 260);
  L.add(`<g filter="url(#fino)">${s}</g>`);
  // Arco de madera con tela
  const M = L.degradado([[0, "#7A4E2A"], [.4, "#B98350"], [1, "#6B4424"]], 0, 0, 1, 0), tela = L.degradado([[0, "#DCCBB0"], [.25, "#FFFAEE"], [.5, "#E9DBC4"], [.75, "#FFFDF5"], [1, "#D6C3A4"]], 0, 0, 1, 0);
  s = `<ellipse cx="1200" cy="1196" rx="330" ry="22" fill="#A98355" opacity=".45"/>`;
  [936, 1440].forEach((x) => { s += `<rect x="${x}" y="690" width="24" height="506" fill="${M}"/>`; });
  s += `<rect x="896" y="676" width="608" height="26" rx="6" fill="#A06C3C"/><rect x="896" y="676" width="608" height="8" rx="4" fill="#CF9C66"/>`;
  s += `<path d="M930 700C900 860 940 1020 892 1186Q950 1204 1010 1184C1000 1020 1020 880 1064 716Z" fill="${tela}"/><path d="M1470 700C1500 860 1460 1020 1508 1186Q1450 1204 1390 1184C1400 1020 1380 880 1336 716Z" fill="${tela}"/>`;
  s += `<path d="M922 672Q1050 850 1200 784Q1350 850 1478 672L1440 668Q1330 770 1200 724Q1070 770 960 668Z" fill="${L.degradado([[0, "#FFFDF5"], [.5, "#E4D3B8"], [1, "#FFF9EC"]])}"/>` + T("M950 690Q1070 812 1196 758M1450 690Q1330 812 1204 758M940 720C924 880 950 1030 920 1184M980 720C964 880 986 1030 966 1190M1460 720C1476 880 1450 1030 1480 1184M1420 720C1436 880 1414 1030 1434 1190", "#BFA680", 3, .55);
  s += ramillete(L, 962, 702, 104, 80, 29, { n: 24, ramas: 15, cuelga: 6, abajo: true }) + ramillete(L, 1450, 698, 74, 60, 25, { n: 16, ramas: 12, cuelga: 4, abajo: true });
  L.add(`<g filter="url(#fino)">${s}</g>`);
  // Sillas a los lados del pasillo, ramos y velas
  s = "";
  [[1250, 120, 88], [1318, 150, 108], [1404, 186, 134]].forEach(([y, h, paso], k) => { for (let i = 0; i < 5; i++) s += silla(L, 1040 - k * 40 - i * paso, y, h) + silla(L, 1360 + k * 40 + i * paso, y, h); });
  s += ramillete(L, 880, 1176, 56, 38, 21, { n: 12, ramas: 10, cuelga: 3 }) + ramillete(L, 1520, 1176, 56, 38, 21, { n: 12, ramas: 10, cuelga: 3 });
  [[1080, 1236, 30, 70], [1320, 1236, 30, 70], [1052, 1300, 36, 88], [1348, 1300, 36, 88]].forEach((v) => { s += vela(...v); });
  L.add(`<g mask="url(#ml)"><g filter="url(#fino)">${s}</g></g>`);
  return L.svg();
}
