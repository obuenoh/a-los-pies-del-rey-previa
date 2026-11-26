// Hechos 28: las páginas de la Biblia se levantan y se convierten en el 28 de la campaña APR 28.
// Vídeo generado en Higgsfield (FLUX 3 Video) a partir de dos fotogramas preparados, convertido en
// una secuencia de imágenes que avanza con el scroll. Mezcla dos fotogramas vecinos para que no salte.

const lim = t => Math.min(1, Math.max(0, t));

export function hechos28(contenedor, { ruta = 'img/hechos28/', total = 95, ancho = 640, alto = 870, quieto = false }) {
  const lienzo = document.createElement('canvas');
  lienzo.className = 'video28';
  lienzo.width = ancho; lienzo.height = alto;
  contenedor.append(lienzo);
  const ctx = lienzo.getContext('2d');
  const fotos = new Array(total);
  let pendiente = true;

  const cargar = i => new Promise(listo => {
    if (fotos[i]) return listo();
    const im = new Image();
    im.decoding = 'async';
    im.onload = () => { fotos[i] = im; pendiente = true; listo(); };
    im.onerror = listo;
    im.src = `${ruta}${String(i).padStart(2, '0')}.webp`;
  });


  const cercana = (i, dir) => {
    for (let k = i; k >= 0 && k < total; k += dir) if (fotos[k]) return k;
    return -1;
  };

  function pintar(p) {
    const f = p * (total - 1);
    let a = cercana(Math.floor(f), -1), b = cercana(Math.ceil(f), 1);
    if (a < 0 && b < 0) return;
    if (a < 0) a = b; if (b < 0) b = a;
    const t = b === a ? 0 : lim((f - a) / (b - a));
    ctx.globalAlpha = 1;
    ctx.drawImage(fotos[a], 0, 0, ancho, alto);
    if (t > 0.001 && b !== a) { ctx.globalAlpha = t; ctx.drawImage(fotos[b], 0, 0, ancho, alto); }
    pendiente = false;
  }

  // Sin movimiento: solo el fotograma final
  if (quieto) { cargar(total - 1).then(() => pintar(1)); return; }

  // Primero el inicio y el final; después se rellena el medio de forma progresiva (de 16 en 16, de 8 en 8...)
  const orden = [0, total - 1];
  for (let paso = 16; paso >= 1; paso /= 2) for (let i = 0; i < total; i += paso) if (!orden.includes(i)) orden.push(i);
  (async () => {
    await cargar(0);
    await cargar(total - 1);
    for (let k = 2; k < orden.length; k += 6) await Promise.all(orden.slice(k, k + 6).map(cargar));
  })();

  // El avance lo marca el scroll dentro de la sección (data-recorrido), un poco suavizado
  const recorrido = contenedor.closest('[data-recorrido]');
  const progreso = () => {
    if (!recorrido) return 1;
    const r = recorrido.getBoundingClientRect();
    const recorridoTotal = recorrido.offsetHeight - window.innerHeight;
    return recorridoTotal > 0 ? lim(-r.top / recorridoTotal) : 1;
  };
  let actual = progreso(), pintado = -1, visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }).observe(contenedor);
  (function cuadro() {
    if (visible) {
      const meta = progreso();
      actual += (meta - actual) * .16;
      if (Math.abs(meta - actual) < .0005) actual = meta;
      if (pendiente || Math.abs(actual - pintado) > .0004) { pintar(actual); pintado = actual; }
    }
    requestAnimationFrame(cuadro);
  })();
}
