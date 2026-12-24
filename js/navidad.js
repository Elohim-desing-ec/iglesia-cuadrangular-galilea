// Navidad: copos de nieve blancos que caen suave sobre todas las páginas, y en la intro de inicio la estrella,
// "Feliz Navidad" y Lucas 2:11 (css/style.css, bloque NAVIDAD). Solo del 28 de noviembre al 6 de enero: fuera de
// esas fechas no hace nada, así que no hay que quitarlo a mano. Va en el <head> para poner html.navidad antes de pintar.
// Quien pidió menos movimiento ve la intro navideña pero sin nieve.
(() => {
  const d = new Date(), m = d.getMonth(), day = d.getDate();
  if (!(m === 11 || (m === 10 && day >= 28) || (m === 0 && day <= 6))) return;
  const root = document.documentElement;
  root.classList.add('navidad');
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  document.addEventListener('DOMContentLoaded', () => {
    const cv = document.createElement('canvas');
    cv.className = 'nieve';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    const ctx = cv.getContext('2d');
    const phone = window.matchMedia('(max-width:960px)').matches;
    const dpr = Math.min(window.devicePixelRatio || 1, phone ? 1.5 : 2);

    // dibujos de copos hechos una sola vez: puntos suaves y cristales de seis puntas. Llevan una sombra azul muy leve
    // para que se vean también sobre las secciones claras.
    const sprite = (r, crystal) => {
      const pad = 6, s = Math.ceil((r + pad) * 2 * dpr), c = document.createElement('canvas');
      c.width = c.height = s;
      const g = c.getContext('2d');
      g.scale(dpr, dpr);
      g.translate(r + pad, r + pad);
      g.shadowColor = 'rgba(70,110,180,.35)';
      g.shadowBlur = 4;
      g.fillStyle = g.strokeStyle = '#fff';
      if (crystal) {
        g.lineWidth = Math.max(1, r / 7);
        g.lineCap = 'round';
        for (let k = 0; k < 6; k++) {
          g.save();
          g.rotate((k * Math.PI) / 3);
          g.beginPath();
          g.moveTo(0, 0); g.lineTo(0, -r);
          g.moveTo(0, -r * 0.55); g.lineTo(-r * 0.28, -r * 0.8);
          g.moveTo(0, -r * 0.55); g.lineTo(r * 0.28, -r * 0.8);
          g.stroke();
          g.restore();
        }
      } else {
        const grad = g.createRadialGradient(0, 0, 0, 0, 0, r);
        grad.addColorStop(0, 'rgba(255,255,255,1)');
        grad.addColorStop(0.6, 'rgba(255,255,255,.85)');
        grad.addColorStop(1, 'rgba(255,255,255,0)');
        g.fillStyle = grad;
        g.beginPath(); g.arc(0, 0, r, 0, Math.PI * 2); g.fill();
      }
      return { img: c, size: s / dpr };
    };
    const dots = [2, 3, 4.5].map(r => sprite(r, false));
    const crystals = [6, 9, 13].map(r => sprite(r, true));

    let W = 0, H = 0, flakes = [];
    const rand = (a, b) => a + Math.random() * (b - a);
    const make = (top) => {
      const crystal = Math.random() < 0.32;
      const set = crystal ? crystals : dots;
      const sp = set[Math.floor(Math.random() * set.length)];
      const depth = rand(0.45, 1);
      return {
        sp, crystal, depth,
        x: rand(0, W), y: top ? rand(-H, 0) : rand(0, H),
        vy: rand(0.35, 0.9) * depth, sway: rand(0.4, 1.2), phase: rand(0, Math.PI * 2),
        rot: rand(0, Math.PI), vr: rand(-0.006, 0.006), a: rand(0.55, 0.95) * depth
      };
    };
    const count = () => {
      const base = Math.round((W * H) / 26000);
      // en la intro cae más nieve; dentro de la página, poca para que no estorbe al leer
      return root.classList.contains('intro-on') ? Math.min(base * 2, 130) : Math.min(base, 60);
    };
    const resize = () => {
      W = window.innerWidth; H = window.innerHeight;
      cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const n = count();
      while (flakes.length < n) flakes.push(make(false));
      flakes.length = n;
    };
    resize();
    window.addEventListener('resize', resize);
    // al entrar desde la intro se quitan los copos de más poco a poco (los que salen por abajo no vuelven)
    let target = count();
    document.addEventListener('galilea:intro-open', () => { setTimeout(() => { target = Math.min(Math.round((W * H) / 26000), 60); }, 1700); });

    let t = 0, raf = 0, last = performance.now();
    const frame = (now) => {
      if (root.classList.contains('lite')) { cv.remove(); raf = 0; return; } // equipo lento (js/script.js): sin nieve
      const dt = Math.min((now - last) / 16.7, 3);
      last = now; t += 0.01 * dt;
      ctx.clearRect(0, 0, W, H);
      for (let i = flakes.length - 1; i >= 0; i--) {
        const f = flakes[i];
        f.y += f.vy * dt;
        f.x += Math.sin(t * f.sway + f.phase) * 0.35 * f.depth * dt;
        f.rot += f.vr * dt;
        if (f.y > H + 20) {
          if (flakes.length > target) { flakes.splice(i, 1); continue; }
          Object.assign(f, make(true), { y: -20 });
        }
        if (f.x > W + 20) f.x = -20; else if (f.x < -20) f.x = W + 20;
        const s = f.sp.size;
        ctx.globalAlpha = f.a;
        if (f.crystal) {
          ctx.save(); ctx.translate(f.x, f.y); ctx.rotate(f.rot);
          ctx.drawImage(f.sp.img, -s / 2, -s / 2, s, s);
          ctx.restore();
        } else {
          ctx.drawImage(f.sp.img, f.x - s / 2, f.y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
      raf = requestAnimationFrame(frame);
    };
    raf = requestAnimationFrame(frame);
    // con la pestaña oculta no se gasta batería
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cancelAnimationFrame(raf);
      else if (cv.isConnected) { last = performance.now(); raf = requestAnimationFrame(frame); }
    });
  });
})();
