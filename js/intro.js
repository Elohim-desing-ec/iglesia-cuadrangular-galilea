// Intro 2027 (index.html): las estrellas pasan a toda velocidad, llega un 2026 gigante, el 6 gira y se vuelve 7 con un
// destello, y al entrar la cámara atraviesa los números hasta la portada. Los números y las chispas se dibujan en un
// <canvas>; los textos son HTML (css/novedades.css, .i27). Se muestra una vez por visita, entra sola a los 7 s (o antes con
// "Ingresar", Enter o Esc) y nunca a quien pidió menos movimiento. Va en el <head> para decidirlo antes de pintar la página.
(() => {
  const root = document.documentElement;
  let show = false;
  try {
    show = !sessionStorage.getItem('galilea-intro') && !window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (show) sessionStorage.setItem('galilea-intro', '1');
  } catch (e) { /* sin sessionStorage (modo privado estricto): no hay intro */ }
  if (show) root.classList.add('intro-on');

  // el mensaje cambia solo: cuenta los días hasta el 1 de enero (hora de Ecuador), luego felicita, y desde febrero da la bienvenida
  const mensaje = () => {
    const hoy = Math.floor((Date.now() - 5 * 3600e3) / 864e5), faltan = Date.UTC(2027, 0, 1) / 864e5 - hoy;
    if (faltan > 1) return `Faltan ${faltan} días para el 2027`;
    if (faltan === 1) return 'Última noche del 2026';
    return hoy < Date.UTC(2027, 1, 1) / 864e5 ? 'Feliz año nuevo' : 'Bienvenido a casa';
  };

  document.addEventListener('DOMContentLoaded', () => {
    const intro = document.getElementById('intro');
    if (!intro) return;
    if (!root.classList.contains('intro-on')) { intro.remove(); return; }
    intro.querySelector('[data-intro-msg]').textContent = mensaje();

    // mientras la intro está abierta, el resto de la página no se puede tocar ni recorrer con el teclado
    const page = [...document.body.children].filter(el => el !== intro);
    page.forEach(el => { el.inert = true; });

    const cv = intro.querySelector('canvas'), g = cv.getContext('2d');
    const azar = (a, b) => a + Math.random() * (b - a);
    const paso = (t, a, b) => Math.min(1, Math.max(0, (t - a) / (b - a)));
    const suave = x => 1 - Math.pow(1 - x, 4);
    const GIRO = 2.05, CAE = 2.62; // segundos: empieza a girar el 6 y cae el 7
    const W0 = window.innerWidth;
    let tope = 2, lentos = 0; // si el equipo va lento, baja la nitidez y quita chispas
    // la luz se dibuja una vez en pequeño y se estira: mucho más barato que un degradado por cuadro
    const luz = document.createElement('canvas'); luz.width = luz.height = 128;
    { const l = luz.getContext('2d'), r = l.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, 'rgba(3,86,197,1)'); r.addColorStop(1, 'rgba(3,86,197,0)'); l.fillStyle = r; l.fillRect(0, 0, 128, 128); }
    let W, H, D, tam, cy, digitos, tinta;
    const mide = () => {
      D = Math.min(window.devicePixelRatio || 1, W0 < 700 ? 1.5 : 2, tope);
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * D); cv.height = Math.round(H * D);
      g.font = "800 100px Poppins, sans-serif";
      const an = [...'2026'].map(c => g.measureText(c).width - 5);
      const total = an.reduce((a, b) => a + b, 0);
      tam = Math.min(W * .92 / total, H * .5 / 100, 5.4) * 100;
      cy = H * (W < 700 ? .4 : .41);
      let x = (W - total * tam / 100) / 2;
      digitos = an.map(w => { const d = x + w * tam / 200; x += w * tam / 100; return d; });
      // el color sale una sola vez por medida: blanco arriba, azul de la marca abajo
      tinta = g.createLinearGradient(0, cy - tam * .4, 0, cy + tam * .4);
      tinta.addColorStop(0, '#ffffff'); tinta.addColorStop(.42, '#d3e4ff'); tinta.addColorStop(.72, '#4c93ff'); tinta.addColorStop(1, '#0356C5');
    };
    mide();
    const alCambiar = () => mide();
    window.addEventListener('resize', alCambiar);

    let pocas = root.classList.contains('lite') || (navigator.deviceMemory || 8) <= 3;
    const estrellas = Array.from({length: pocas ? 70 : W < 700 ? 130 : 260}, () => ({x: azar(-1, 1), y: azar(-1, 1), z: azar(.05, 1)}));
    let chispas = [], onda = -1, cayo = false, proxima = 3.6;
    const estalla = (x, y, n, v) => { for (let i = 0; i < n; i++) { const a = azar(0, 6.283), f = v * azar(.25, 1); chispas.push({x, y, vx: Math.cos(a) * f, vy: Math.sin(a) * f, v: 1, d: azar(.5, 1.1), r: azar(.8, 2.4), c: Math.random() < .5 ? '#ffffff' : '#7fb4ff'}); } };

    let t0 = 0, antes = 0, sale = 0, listo = false, entered = false;
    const numero = (c, i, dy, alfa) => { g.globalAlpha = alfa; g.fillText(c, digitos[i], cy + dy); };
    const cuadro = ms => {
      if (!t0) { t0 = antes = ms; }
      const t = (ms - t0) / 1000, dt = Math.min(.05, (ms - antes) / 1000); antes = ms;
      if (dt > .034 && t > .2 && ++lentos === 10) { tope = 1; mide(); }
      if (lentos === 24) { pocas = true; tope = .7; mide(); estrellas.length = Math.min(estrellas.length, 60); lentos++; }
      const s = sale ? (ms - sale) / 1000 : 0;
      g.setTransform(D, 0, 0, D, 0, 0); g.textAlign = 'center'; g.textBaseline = 'middle'; g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#02060E'; g.fillRect(0, 0, W, H);

      // luz azul detrás de los números: crece cuando cae el 7
      const fuerza = .3 + .35 * paso(t, .3, 1.4) + .5 * Math.max(0, 1 - Math.abs(t - CAE) * 1.6), radio = Math.max(W, H) * .62;
      g.globalAlpha = Math.min(.95, fuerza); g.drawImage(luz, W / 2 - radio, cy - radio, radio * 2, radio * 2);

      // estrellas: velocidad de viaje al inicio, casi quietas después y otra vez rápidas al entrar
      const vel = (1.5 * (1 - suave(paso(t, 0, 1.7))) + .035 + s * 2.4), m = Math.max(W, H) * .5;
      g.strokeStyle = '#cfe0ff'; g.lineCap = 'round';
      for (const e of estrellas) {
        const z1 = e.z; e.z -= vel * dt;
        if (e.z <= .04) { e.x = azar(-1, 1); e.y = azar(-1, 1); e.z = 1; continue; }
        const x = W / 2 + e.x * m / e.z, y = cy + e.y * m / e.z;
        if (x < -60 || x > W + 60 || y < -60 || y > H + 60) { e.z = 1; e.x = azar(-1, 1); e.y = azar(-1, 1); continue; }
        const zc = z1 + vel * .02;
        g.globalAlpha = Math.min(.9, (1 - e.z) * 1.1); g.lineWidth = (1 - e.z) * 2.2 + .3;
        g.beginPath(); g.moveTo(W / 2 + e.x * m / zc, cy + e.y * m / zc); g.lineTo(x, y + .1); g.stroke();
      }

      // números: llegan desde muy cerca y se asientan; el último gira de 6 a 7
      const llega = suave(paso(t, .55, 1.6)), queda = 1 - paso(s, 0, .25), golpe = Math.max(0, 1 - Math.abs(t - CAE - .06) * 7);
      const esc = 1 + (1 - llega) * 2.6 + golpe * .045 + t * .004;
      g.save();
      g.translate(W / 2 + golpe * azar(-5, 5), cy + golpe * azar(-5, 5)); g.scale(esc, esc); g.translate(-W / 2, -cy);
      g.font = `800 ${tam}px Poppins, sans-serif`; g.fillStyle = tinta;
      for (let i = 0; i < 3; i++) numero('202'[i], i, tam * .04, llega * queda);
      const k = paso(t, GIRO, CAE), rueda = k * k * (3 - 2 * k);
      if (k < 1) {
        // el giro se ve como un contador: el 6 sube, el 7 entra desde abajo
        g.save(); g.beginPath(); g.rect(digitos[3] - tam * .4, cy - tam * .47, tam * .8, tam * .94); g.clip();
        numero('6', 3, tam * .04 - rueda * tam * 1.05, llega);
        if (k > 0) numero('7', 3, tam * .04 + (1 - rueda) * tam * 1.05, llega);
        g.restore();
      } else numero('7', 3, tam * .04, queda);
      g.restore();

      if (k === 1 && !cayo) { cayo = true; onda = 0; estalla(digitos[3], cy, pocas ? 40 : 110, Math.min(W, 900) * .75); intro.classList.add('i27-siete'); }
      // destello y onda
      if (onda >= 0 && onda < 1) {
        onda += dt * 1.15; const o = suave(Math.min(1, onda));
        g.globalAlpha = (1 - o) * .9; g.strokeStyle = '#a9ccff'; g.lineWidth = 3 * (1 - o) + .5;
        g.beginPath(); g.arc(digitos[3], cy, o * Math.max(W, H) * .8, 0, 6.283); g.stroke();
        g.globalAlpha = Math.max(0, .55 - onda * 1.9); g.fillStyle = '#dbe9ff'; g.fillRect(0, 0, W, H);
      }
      // fuegos artificiales suaves, en azul y blanco
      if (t > proxima && !sale && !pocas) { proxima = t + azar(.55, 1.1); estalla(azar(W * .08, W * .92), azar(H * .08, H * .3), 34, Math.max(230, Math.min(W, 800) * .3)); }
      chispas = chispas.filter(p => (p.v -= dt * p.d) > 0);
      for (const p of chispas) {
        p.vx *= 1 - 1.7 * dt; p.vy = p.vy * (1 - 1.7 * dt) + 130 * dt; p.x += p.vx * dt; p.y += p.vy * dt;
        g.globalAlpha = p.v; g.fillStyle = p.c; g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill();
      }

      // salida: los números se vuelven ventanas hacia la portada y la cámara los atraviesa (por el trazo del primer 2)
      if (sale) {
        const a = paso(s, 0, 1.25), z = 1 + 26 * a * a * a;
        const px = digitos[1] - tam * .245, py = cy;
        g.globalCompositeOperation = 'destination-out'; g.globalAlpha = paso(s, 0, .28); g.fillStyle = '#000';
        g.save(); g.translate(px + (W / 2 - px) * a, py + (H / 2 - py) * a); g.scale(z * esc, z * esc); g.translate(-px, -py);
        g.font = `800 ${tam}px Poppins, sans-serif`;
        for (let i = 0; i < 4; i++) g.fillText('2027'[i], digitos[i], cy + tam * .04);
        g.restore();
        g.globalAlpha = paso(s, .8, 1.2); g.fillRect(0, 0, W, H);
        if (s > 1.25) { listo = true; root.classList.remove('intro-on', 'intro-leaving'); intro.remove(); window.removeEventListener('resize', alCambiar); }
      }
      if (!listo) requestAnimationFrame(cuadro);
    };
    // espera la letra de los números (medio segundo como mucho) y arranca
    const letra = document.fonts ? document.fonts.load('800 100px Poppins', '2027') : Promise.resolve();
    Promise.race([letra, new Promise(r => setTimeout(r, 500))]).catch(() => {}).then(() => { mide(); intro.classList.add('i27-va'); requestAnimationFrame(cuadro); });

    const enter = () => {
      if (entered) return;
      entered = true;
      page.forEach(el => { el.inert = false; });
      root.classList.add('intro-leaving');
      sale = performance.now();
      // js/script.js espera este aviso para animar el título de la portada
      document.dispatchEvent(new Event('galilea:intro-open'));
      // si el navegador pausa los cuadros (pestaña oculta), igual se quita
      setTimeout(() => { if (!listo) { listo = true; root.classList.remove('intro-on', 'intro-leaving'); intro.remove(); } }, 2200);
    };
    intro.querySelector('[data-intro-enter]').addEventListener('click', enter);
    setTimeout(enter, 7000);
    document.addEventListener('keydown', (e) => { if (e.key === 'Escape' || e.key === 'Enter') enter(); });
  });
})();
