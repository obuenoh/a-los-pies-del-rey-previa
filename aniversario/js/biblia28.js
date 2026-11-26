// Hechos 28: una Biblia abierta en el capítulo 28. Al bajar por la página se pasan dos hojas
// y, de las páginas, salen las líneas que dibujan la silueta del 28 de la campaña APR 28.
// Al final, el dibujo se convierte en la imagen original. Escena SVG de 1000 × 1300.
import { LINEAS } from './lineas28.js';

const NS = 'http://www.w3.org/2000/svg';
const lim = t => Math.min(1, Math.max(0, t));
const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const curva = t => .5 - Math.cos(Math.PI * t) / 2;

let semilla = 7;
const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;

// ── La Biblia: puntos de la página derecha; la izquierda es su reflejo ──
const PAG = {
  lomoArriba: [500, 944], c1: [552, 898], c2: [726, 884], esquinaArriba: [872, 912],
  esquinaAbajo: [894, 1142], c3: [734, 1112], c4: [574, 1120], lomoAbajo: [500, 1164]
};
const espejo = ([x, y]) => [1000 - x, y];
const f = p => `${p[0].toFixed(1)} ${p[1].toFixed(1)}`;
const pagina = (P, m = (p => p)) =>
  `M${f(m(P.lomoArriba))}C${f(m(P.c1))} ${f(m(P.c2))} ${f(m(P.esquinaArriba))}L${f(m(P.esquinaAbajo))}C${f(m(P.c3))} ${f(m(P.c4))} ${f(m(P.lomoAbajo))}Z`;

// Una hoja que gira sobre el lomo: se levanta hacia quien mira y cae sobre la página izquierda
function hojaGirada(theta) {
  const g = ([x, y]) => { const d = x - 500; return [500 + d * Math.cos(theta), y - d * Math.sin(theta) * .62]; };
  return pagina(PAG, g);
}

function el(tag, attrs = {}, padre) {
  const e = document.createElementNS(NS, tag);
  for (const k in attrs) e.setAttribute(k, attrs[k]);
  if (padre) padre.append(e);
  return e;
}

function dibujarBiblia(svg) {
  const libro = el('g', { class: 'libro' }, svg);
  // tapa y canto de las hojas (líneas paralelas bajo cada página)
  el('path', { class: 'b-tapa', pathLength: 1, d: 'M84 1170C258 1140 430 1154 500 1200C570 1154 742 1140 916 1170' }, libro);
  for (let k = 7; k >= 1; k--) {
    const dy = k * 4, dx = k * 1.4;
    el('path', { class: 'b-canto', pathLength: 1, d: `M${106 - dx} ${1142 + dy}C${266} ${1112 + dy} ${426} ${1120 + dy} 500 ${1164 + dy}C574 ${1120 + dy} ${734} ${1112 + dy} ${894 + dx} ${1142 + dy}` }, libro);
  }
  el('path', { class: 'b-pagina', pathLength: 1, d: pagina(PAG, espejo) }, libro);
  el('path', { class: 'b-pagina', pathLength: 1, d: pagina(PAG) }, libro);
  el('path', { class: 'b-lomo', pathLength: 1, d: 'M500 944C495 1012 495 1096 500 1164' }, libro);

  // texto de las páginas: líneas con huecos, como palabras (sin citar ningún versículo)
  const texto = el('g', { class: 'b-texto' }, libro);
  for (let r = 0; r < 14; r++) {
    const o = 44 + r * 13.4;
    el('path', { d: `M162 ${912 + o}C290 ${888 + o} 436 ${898 + o} 470 ${934 + o}` }, texto);
    const x0 = r < 3 ? 610 : 530;
    el('path', { d: `M${x0} ${(r < 3 ? 904 : 934) + o}C${r < 3 ? 650 : 564} ${898 + o} 710 ${888 + o} 838 ${912 + o}` }, texto);
  }
  const cab = el('g', { class: 'b-cabecera' }, libro);
  el('text', { x: 304, y: 932, 'text-anchor': 'middle' }, cab).textContent = 'HECHOS';
  el('text', { x: 696, y: 932, 'text-anchor': 'middle' }, cab).textContent = 'HECHOS';
  el('text', { x: 538, y: 1012, class: 'b-capitulo' }, libro).textContent = '28';
  return libro;
}

export function biblia28(contenedor, { imagen, quieto = false }) {
  const svg = el('svg', { viewBox: '0 0 1000 1300', class: 'escena-biblia', 'aria-hidden': 'true' });
  svg.innerHTML = `
    <defs>
      <radialGradient id="luzLibro" cx="500" cy="1010" r="460" gradientUnits="userSpaceOnUse">
        <stop offset="0" stop-color="#FFE3C0" stop-opacity=".55"/><stop offset=".45" stop-color="#E8A86A" stop-opacity=".18"/><stop offset="1" stop-color="#E8A86A" stop-opacity="0"/>
      </radialGradient>
      <linearGradient id="papelIzq" x1="0" x2="1"><stop offset="0" stop-color="#1C120B"/><stop offset="1" stop-color="#2E1E13"/></linearGradient>
      <linearGradient id="papelDer" x1="1" x2="0"><stop offset="0" stop-color="#1C120B"/><stop offset="1" stop-color="#2E1E13"/></linearGradient>
    </defs>
    <ellipse class="luz" cx="500" cy="990" rx="500" ry="330" fill="url(#luzLibro)"/>`;
  contenedor.append(svg);
  const luz = svg.querySelector('.luz');
  dibujarBiblia(svg);
  svg.querySelectorAll('.b-pagina')[0].setAttribute('fill', 'url(#papelIzq)');
  svg.querySelectorAll('.b-pagina')[1].setAttribute('fill', 'url(#papelDer)');

  // dos hojas que se pasan
  const hojas = [0, 1].map(() => el('path', { class: 'b-hoja', d: hojaGirada(0) }, svg));

  // la imagen original del 28, donde terminarán las líneas
  const foto = el('image', { href: imagen, x: 100, y: 60, width: 800, height: 917, preserveAspectRatio: 'none', class: 'foto28' }, svg);

  // las líneas: un trazo de luz y su resplandor
  const capa = el('g', { class: 'lineas28' }, svg);
  const lineas = LINEAS.map(L => {
    const brillo = el('path', { d: L.d, pathLength: 1, class: 'l-brillo' }, capa);
    const trazo = el('path', { d: L.d, pathLength: 1, class: 'l-trazo' }, capa);
    // las que nacen más abajo (en la Biblia) salen antes; las largas tardan más
    const a = L.t === 's' ? .14 : .12 + (1 - lim((L.y - 60) / 917)) * .22 + azar() * .06;
    const d = L.t === 's' ? .5 : .2 + Math.min(.25, L.c / 5000);
    return { brillo, trazo, a, d, fuerza: L.t === 's' ? 1 : .82 };
  });

  // grosor de las líneas en píxeles reales, aunque la escena se escale
  const medir = () => {
    const k = svg.getBoundingClientRect().width / 1000 || 1;
    svg.style.setProperty('--fino', (1.15 / k).toFixed(2));
    svg.style.setProperty('--halo', (2.6 / k).toFixed(2));
    svg.style.setProperty('--libro', (1.1 / k).toFixed(2));
  };
  medir();
  new ResizeObserver(medir).observe(contenedor);

  function pintar(p) {
    // las hojas se levantan y caen sobre la izquierda
    hojas.forEach((h, i) => {
      const t = lim((p - (.02 + i * .05)) / .15);
      h.setAttribute('d', hojaGirada(Math.PI * curva(t)));
      h.style.opacity = t > 0 && t < 1 ? 1 : 0;
    });
    // la luz del libro crece mientras salen las líneas y se calma al final
    luz.style.opacity = .35 + .5 * Math.sin(Math.PI * lim((p - .04) / .9)) + .15 * lim((p - .85) / .15);
    // las líneas se dibujan desde la Biblia hacia arriba
    const apaga = 1 - lim((p - .8) / .16);
    lineas.forEach(L => {
      const t = suave(lim((p - L.a) / L.d));
      const off = (1 - t).toFixed(4);
      L.trazo.style.strokeDashoffset = off;
      L.brillo.style.strokeDashoffset = off;
      L.trazo.style.opacity = t > 0 ? apaga * L.fuerza : 0;
      L.brillo.style.opacity = t > 0 ? apaga * .16 : 0;
    });
    // el dibujo se convierte en la imagen original
    const v = curva(lim((p - .7) / .24));
    foto.style.opacity = v;
  }

  if (quieto) { pintar(1); return; }
  svg.classList.add('animada');

  const recorrido = contenedor.closest('[data-recorrido]');
  const progreso = () => {
    if (!recorrido) return 1;
    const r = recorrido.getBoundingClientRect();
    const total = recorrido.offsetHeight - window.innerHeight;
    return total > 0 ? lim(-r.top / total) : 1;
  };
  let actual = progreso(), pintado = -1, visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(contenedor);
  (function cuadro() {
    if (visible) {
      const meta = progreso();
      actual += (meta - actual) * .14;
      if (Math.abs(meta - actual) < .0004) actual = meta;
      if (Math.abs(actual - pintado) > .0002) { pintar(actual); pintado = actual; }
    }
    requestAnimationFrame(cuadro);
  })();
}
