// El 28 de papel: hojas de papel kraft que se levantan y se enrollan hasta formar el número.
// Inspirado en la imagen de la campaña APR 28. Three.js, sin texturas: todo es geometría y luz.
import * as THREE from 'https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.min.js';

const ALTO = 2.0;                       // altura de las hojas
const KRAFT_ARRIBA = new THREE.Color('#D9B089');
const KRAFT_MEDIO = new THREE.Color('#86603F');
const KRAFT_ABAJO = new THREE.Color('#120B07');
const FILO = new THREE.Color('#FBE2C4');

const suave = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
const sale = t => 1 - Math.pow(1 - t, 3);
const tramo = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));

// ── Trazados en el suelo (x, z). "Arriba" del número es -z, lejos de la cámara ──
function curva(puntos, n) {
  const c = new THREE.CatmullRomCurve3(puntos.map(([x, z]) => new THREE.Vector3(x, 0, z)), false, 'centripetal');
  return c.getSpacedPoints(n).map(v => new THREE.Vector2(v.x, v.z));
}
function espiral(cx, cz, r0, r1, vueltas, a0, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) {
    const t = i / n, a = a0 + t * vueltas * Math.PI * 2, r = r0 + (r1 - r0) * t;
    pts.push(new THREE.Vector2(cx + r * Math.cos(a), cz + r * Math.sin(a)));
  }
  return pts;
}
function paralela(pts, d) {
  return pts.map((p, i) => {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)];
    const tx = b.x - a.x, tz = b.y - a.y, l = Math.hypot(tx, tz) || 1;
    return new THREE.Vector2(p.x - (tz / l) * d, p.y + (tx / l) * d);
  });
}

// ── Una hoja: cinta vertical que sigue el trazado, con su filo de arriba ──
function hoja(pts, material, materialFilo) {
  const pos = [], col = [], idx = [];
  pts.forEach((p, i) => {
    pos.push(p.x, 0, p.y, p.x, ALTO * .5, p.y, p.x, ALTO, p.y);
    for (const c of [KRAFT_ABAJO, KRAFT_MEDIO, KRAFT_ARRIBA]) col.push(c.r, c.g, c.b);
    if (i > 0) {
      const a = (i - 1) * 3, b = i * 3;
      idx.push(a, a + 1, b, a + 1, b + 1, b, a + 1, a + 2, b + 1, a + 2, b + 2, b + 1);
    }
  });
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  const malla = new THREE.Mesh(g, material);

  const gf = new THREE.BufferGeometry().setFromPoints(pts.map(p => new THREE.Vector3(p.x, ALTO, p.y)));
  const filo = new THREE.Line(gf, materialFilo);

  const grupo = new THREE.Group();
  grupo.add(malla, filo);
  grupo.userData = { malla, filo, segmentos: pts.length - 1 };
  return grupo;
}

export function papel28(contenedor, { quieto = false } = {}) {
  const renderer = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.05;
  contenedor.appendChild(renderer.domElement);

  const escena = new THREE.Scene();
  const camara = new THREE.PerspectiveCamera(28, 1, .1, 60);
  const objetivo = new THREE.Vector3(0, ALTO * .62, .05);

  escena.add(new THREE.HemisphereLight('#FFE9D2', '#2A160B', .38));
  const sol = new THREE.DirectionalLight('#FFE4C8', 2.9); sol.position.set(-4.5, 7, 3); escena.add(sol);
  const contra = new THREE.DirectionalLight('#F0B98A', 1.1); contra.position.set(4, 3.5, -4); escena.add(contra);
  const bajo = new THREE.DirectionalLight('#C98A55', .35); bajo.position.set(0, -2, 5); escena.add(bajo);

  const material = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .9, metalness: 0, side: THREE.DoubleSide });
  const materialFilo = new THREE.LineBasicMaterial({ color: FILO, transparent: true, opacity: .85 });

  const pivote = new THREE.Group();
  const papel = new THREE.Group();
  pivote.add(papel);
  escena.add(pivote);

  // El 2: varias hojas paralelas que siguen la curva del número
  const dos = curva([
    [-1.86, -.34], [-1.74, -.86], [-1.34, -1.16], [-.86, -1.08], [-.6, -.7],
    [-.72, -.22], [-1.18, .32], [-1.7, .86], [-1.56, 1.04], [-1.06, 1.12], [-.34, 1.2]
  ], 220);
  const hojasDos = [];
  const N = 11, sep = .034;
  for (let k = 0; k < N; k++) {
    const h = hoja(paralela(dos, (k - (N - 1) / 2) * sep), material, materialFilo);
    h.userData.inicio = k * .05;
    hojasDos.push(h); papel.add(h);
  }

  // El 8: dos rollos de papel, el de arriba más lejos y más pequeño
  const rolloArriba = hoja(espiral(1.02, -.6, .28, .5, 5.2, -Math.PI * .5, 520), material, materialFilo);
  const rolloAbajo = hoja(espiral(1.1, .48, .33, .6, 5.6, -Math.PI * .5, 600), material, materialFilo);
  rolloArriba.userData.inicio = .35;
  rolloAbajo.userData.inicio = .55;
  papel.add(rolloArriba, rolloAbajo);

  const hojas = [...hojasDos, rolloArriba, rolloAbajo];
  // Centrar el número sobre el pivote para que gire sobre sí mismo
  const centro = new THREE.Box3().setFromObject(papel).getCenter(new THREE.Vector3());
  papel.position.set(-centro.x, 0, -centro.z);

  // ── Tamaño ──
  function medir() {
    const w = contenedor.clientWidth, h = contenedor.clientHeight;
    renderer.setSize(w, h, false);
    camara.aspect = w / h;
    // que el número quepa a lo ancho: unas 4,6 unidades
    const fovH = 2 * Math.atan(Math.tan(THREE.MathUtils.degToRad(camara.fov / 2)) * camara.aspect);
    const d = Math.max(2.05 / Math.tan(fovH / 2), 6.4);
    const elev = THREE.MathUtils.degToRad(46);
    camara.position.set(objetivo.x, objetivo.y + d * Math.sin(elev), objetivo.z + d * Math.cos(elev));
    camara.lookAt(objetivo);
    camara.updateProjectionMatrix();
  }
  medir();
  new ResizeObserver(medir).observe(contenedor);

  // ── Animación: cada hoja se levanta y se desenrolla siguiendo su trazado ──
  const DURA = 2.1;
  function pose(t) {
    hojas.forEach(h => {
      const { malla, filo, segmentos, inicio } = h.userData;
      const p = suave(tramo(t, inicio, inicio + DURA));
      const s = Math.max(1, Math.round(segmentos * p));
      malla.geometry.setDrawRange(0, s * 12);
      filo.geometry.setDrawRange(0, s + 1);
      h.scale.y = .08 + .92 * sale(tramo(t, inicio, inicio + DURA * .85));
      h.visible = p > 0;
    });
  }

  let raton = 0, girado = 0, t0 = null, visible = true, quieta = false;
  if (!quieto) {
    // Solo con ratón: en el móvil, el dedo que hace scroll no debe girar el número
    window.addEventListener('pointermove', e => { if (e.pointerType === 'mouse') raton = (e.clientX / window.innerWidth) * 2 - 1; }, { passive: true });
  }
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible && quieta) { quieta = false; requestAnimationFrame(cuadro); } }).observe(contenedor);

  const FIN = DURA + .6;
  function cuadro(ahora) {
    if (!visible) { quieta = true; return; }
    if (t0 === null) t0 = ahora;
    const t = quieto ? FIN : (ahora - t0) / 1000;
    pose(t);
    // Un balanceo muy lento y el ratón giran el número un poco
    const meta = quieto ? 0 : raton * .14 + Math.sin(t * .35) * .06;
    girado += (meta - girado) * .05;
    pivote.rotation.y = girado;
    renderer.render(escena, camara);
    if (!quieto) requestAnimationFrame(cuadro);
  }
  requestAnimationFrame(cuadro);
  return { renderer };
}
