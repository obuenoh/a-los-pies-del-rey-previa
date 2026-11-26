// La cruz y las 28 hojas.
// Al bajar por la página, hojas de papel salen de la cruz de luz y la imagen original del 28,
// cortada en 28 tiras (una por año, un capítulo de Hechos cada una), pasa por la cruz y se monta a sus pies.
// Todo ocurre en un escenario de 1000 × 1300 que se escala al tamaño del contenedor.

const W = 1000, H = 1300, N = 28;
const IMG = { x: 120, y: 429, w: 760, h: 871 };           // dónde queda el 28 al final
const CRUZ = { x: 500, y: 221, z: -260 };                  // centro de la cruz (cruce de los dos brazos)
const PERSPECTIVA = 1400;

let semilla = 28;
const azar = () => (semilla = (semilla * 16807) % 2147483647) / 2147483647;
const entre = (a, b) => a + (b - a) * azar();
const lim = (t) => Math.min(1, Math.max(0, t));
const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const sale = t => 1 - Math.pow(1 - t, 3);

// Curva que sale de a, pasa exactamente por b a mitad de camino y llega a c
function porLaCruz(a, b, c, t) {
  const k = [0, 1, 2].map(i => 2 * b[i] - (a[i] + c[i]) / 2);
  const u = 1 - t;
  return [0, 1, 2].map(i => u * u * a[i] + 2 * u * t * k[i] + t * t * c[i]);
}

export function cruz28(contenedor, { imagen, quieto = false }) {
  const escena = document.createElement('div');
  escena.className = 'escena28';
  escena.innerHTML = `
    <div class="halo28"></div>
    <div class="cruz28"><i class="v"></i><i class="h"></i></div>`;
  contenedor.append(escena);
  const halo = escena.querySelector('.halo28');
  const cruz = escena.querySelector('.cruz28');

  // Hojas sueltas de papel: salen de la cruz y pasan junto a quien mira
  const hojas = Array.from({ length: 12 }, (_, k) => {
    const el = document.createElement('i');
    el.className = 'hoja28';
    escena.append(el);
    return {
      el, a: .02 + k * .034, d: .36,
      p0: [CRUZ.x + entre(-260, 260), CRUZ.y + entre(-180, 220), -3000 + entre(-400, 300)],
      p1: [CRUZ.x + entre(-50, 50), CRUZ.y + entre(-40, 40), CRUZ.z],
      p2: [CRUZ.x + entre(-1100, 1100), CRUZ.y + entre(-500, 1300), 950],
      giro: entre(240, 520) * (azar() < .5 ? -1 : 1), ladeo: entre(-35, 35), vuelo: entre(-50, 50)
    };
  });

  // Las 28 tiras de la imagen original, en un orden mezclado para que no lleguen en fila
  const anchoTira = IMG.w / N;
  const orden = Array.from({ length: N }, (_, i) => i).sort(() => azar() - .5);
  const tiras = Array.from({ length: N }, (_, i) => {
    const el = document.createElement('i');
    el.className = 'tira28';
    Object.assign(el.style, {
      left: (IMG.x + i * anchoTira) + 'px', top: IMG.y + 'px',
      width: (anchoTira + .6) + 'px', height: IMG.h + 'px',
      backgroundImage: `url(${imagen})`,
      backgroundSize: `${IMG.w}px ${IMG.h}px`,
      backgroundPosition: `${-i * anchoTira}px 0`
    });
    escena.append(el);
    const fin = [IMG.x + (i + .5) * anchoTira, IMG.y + IMG.h / 2, 0];
    return {
      el, fin, a: .2 + orden.indexOf(i) * .0155, d: .38,
      p0: [CRUZ.x + entre(-700, 700), CRUZ.y + entre(-400, 600), -2800 + entre(-600, 200)],
      p1: [CRUZ.x + entre(-30, 30), CRUZ.y + entre(-30, 30), CRUZ.z],
      ry: entre(-170, 170), rz: entre(-45, 45), rx: entre(-40, 40)
    };
  });

  // Escala del escenario al ancho del contenedor
  const medir = () => { escena.style.transform = `scale(${contenedor.clientWidth / W})`; };
  medir();
  new ResizeObserver(medir).observe(contenedor);

  const luz = t => 1 + 1.7 * Math.exp(-Math.pow((t - .5) / .1, 2));   // brillo al cruzar la cruz

  function pintar(p) {
    hojas.forEach(h => {
      const t = lim((p - h.a) / h.d);
      if (t <= 0 || t >= 1) { h.el.style.opacity = 0; return; }
      const e = .5 - Math.cos(t * Math.PI) / 2;
      const [x, y, z] = porLaCruz(h.p0, h.p1, h.p2, e);
      h.el.style.transform = `translate3d(${x - 60}px,${y - 80}px,${z}px) rotateY(${h.giro * e}deg) rotateX(${Math.sin(e * Math.PI * 2) * 30}deg) rotateZ(${h.ladeo + h.vuelo * e}deg)`;
      h.el.style.opacity = Math.min(1, t / .12, (1 - t) / .2);
      h.el.style.filter = `brightness(${luz(e)})`;
      h.el.style.zIndex = Math.round(z + 5000);
    });
    tiras.forEach(s => {
      const t = lim((p - s.a) / s.d);
      if (t <= 0) { s.el.style.opacity = 0; return; }
      const e = suave(t), g = 1 - sale(t);
      const [x, y, z] = porLaCruz(s.p0, s.p1, s.fin, e);
      const escala = t >= 1 ? 1 : .42 + .58 * sale(lim((t - .45) / .55));
      s.el.style.transform = t >= 1 ? 'none'
        : `translate3d(${x - s.fin[0]}px,${y - s.fin[1]}px,${z}px) rotateY(${s.ry * g}deg) rotateZ(${s.rz * g}deg) rotateX(${s.rx * g}deg) scale(${escala})`;
      s.el.style.opacity = Math.min(1, t / .1);
      s.el.style.filter = t >= 1 ? 'none' : `brightness(${luz(e)})`;
      s.el.style.zIndex = Math.round(z + 5000);
    });
    // La luz de la cruz respira con las hojas que pasan y se queda encendida al final
    const pulso = Math.sin(Math.PI * lim((p - .02) / .9));
    halo.style.opacity = .55 + .45 * pulso;
    cruz.style.filter = `brightness(${1 + .35 * pulso})`;
  }

  if (quieto) { pintar(1); return; }

  // El avance lo marca el scroll dentro de la sección (data-recorrido); se suaviza un poco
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
