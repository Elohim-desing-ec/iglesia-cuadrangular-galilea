// Día / noche y música suave, en todas las páginas. Va en el <head> para que el tema se ponga antes de pintar.
// - Tema: html.dia = modo día (css/dia.css). Se elige con el botón del menú y se recuerda ('galilea-tema'). De entrada: noche.
// - Música: el archivo que diga CANCION. Hoy «Por amor Jesús nació» (Mi LaDo Melodioso, ℗ Records DK); para volver al
//   instrumental de oración hecho para esta web, poner 'audio/oracion.m4a'. Los navegadores no
//   dejan sonar nada hasta que la persona toca la página: por eso empieza con "Ingresar" o con el primer toque en Inicio.
//   En las demás páginas solo continúa si ya venía sonando. Si la apagan, se recuerda ('galilea-musica' = 'no').
(() => {
  const CANCION = 'audio/por-amor-jesus-nacio.m4a', NOMBRE = 'Por amor Jesús nació';
  const root = document.documentElement;
  const lee = (s, k) => { try { return s.getItem(k); } catch (e) { return null; } };
  const pon = (s, k, v) => { try { s.setItem(k, v); } catch (e) {} };
  const local = (() => { try { return window.localStorage; } catch (e) { return null; } })() || {getItem() { return null; }, setItem() {}};
  const sesion = (() => { try { return window.sessionStorage; } catch (e) { return null; } })() || {getItem() { return null; }, setItem() {}};
  const aplica = (dia) => { root.classList.toggle('dia', dia); root.style.colorScheme = dia ? 'light' : 'dark'; };
  aplica(lee(local, 'galilea-tema') === 'dia');

  document.addEventListener('DOMContentLoaded', () => {
    const cta = document.querySelector('header .nav-cta');
    if (cta) {
      const b = document.createElement('button');
      b.type = 'button'; b.className = 'tema-btn';
      b.innerHTML = '<i class="fa-solid fa-sun" aria-hidden="true"></i><i class="fa-solid fa-moon" aria-hidden="true"></i>';
      const nombra = () => { const t = root.classList.contains('dia') ? 'Cambiar a modo noche' : 'Cambiar a modo día'; b.setAttribute('aria-label', t); b.title = t; };
      b.addEventListener('click', () => {
        const dia = !root.classList.contains('dia');
        const cambia = () => { aplica(dia); nombra(); };
        if (document.startViewTransition && !matchMedia('(prefers-reduced-motion: reduce)').matches) document.startViewTransition(cambia); else cambia();
        pon(local, 'galilea-tema', dia ? 'dia' : 'noche');
      });
      nombra(); cta.prepend(b);
    }

    const audio = new Audio();
    audio.preload = 'none'; audio.loop = true; audio.src = CANCION;
    const m = document.createElement('button');
    m.type = 'button'; m.className = 'mus-btn';
    m.innerHTML = '<span class="mus-on" aria-hidden="true"><i></i><i></i><i></i><i></i></span><i class="fa-solid fa-music mus-off" aria-hidden="true"></i><span class="mus-txt">' + NOMBRE + '</span>';
    document.body.appendChild(m);
    const botones = () => [m, ...document.querySelectorAll('[data-musica]')];
    const pinta = () => botones().forEach(x => {
      const on = !audio.paused;
      x.classList.toggle('sonando', on); x.setAttribute('aria-pressed', on);
      if (x === m) { x.setAttribute('aria-label', on ? 'Apagar la música' : 'Escuchar «' + NOMBRE + '»'); x.title = on ? 'Apagar la música' : 'Escuchar «' + NOMBRE + '»'; }
      else x.querySelector('span').textContent = on ? 'Pausar música' : 'Escuchar aquí';
    });
    let f = 0;
    const sube = () => { cancelAnimationFrame(f); const t0 = performance.now(); const paso = (t) => { audio.volume = Math.min(.8, Math.max(0, (t - t0) / 3500 * .8)); if (audio.volume < .8 && !audio.paused) f = requestAnimationFrame(paso); }; f = requestAnimationFrame(paso); };
    const suena = () => { const t = +lee(sesion, 'musica-t:' + CANCION) || 0; if (t && !audio.currentTime) audio.currentTime = t; audio.volume = 0; return audio.play().then(() => { pon(sesion, 'musica', 'si'); sube(); }); };
    const calla = () => { audio.pause(); pon(sesion, 'musica', 'no'); };
    audio.addEventListener('play', pinta); audio.addEventListener('pause', pinta);
    botones().forEach(x => x.addEventListener('click', () => {
      if (audio.paused) { pon(local, 'galilea-musica', 'si'); suena().catch(() => {}); } else { pon(local, 'galilea-musica', 'no'); calla(); }
    }));
    pinta();
    const quiere = lee(local, 'galilea-musica') !== 'no' && !(navigator.connection && navigator.connection.saveData);
    const inicio = !!document.getElementById('intro') || !!document.querySelector('.hero#inicio');
    if (quiere && (lee(sesion, 'musica') === 'si' || (inicio && lee(sesion, 'musica') !== 'no'))) {
      const suelta = () => ['click', 'keydown', 'touchend'].forEach(t => document.removeEventListener(t, toque, true));
      const toque = (e) => {
        if (e.target.closest && e.target.closest('.mus-btn, [data-musica], iframe, video, [data-sermon="play"], .pr2-card, #cine, [data-reel], a[href]')) return;
        suena().then(suelta, () => {});
      };
      const espera = () => ['click', 'keydown', 'touchend'].forEach(t => document.addEventListener(t, toque, true));
      if (root.classList.contains('intro-on')) { espera(); document.addEventListener('galilea:intro-open', () => suena().then(suelta, () => {}), {once: true}); }
      else suena().catch(espera);
      m.addEventListener('click', suelta, {once: true});
      document.addEventListener('galilea:media', suelta, {once: true});
    }
    // un video o el reproductor de Spotify manda: la música se calla
    document.addEventListener('galilea:media', calla);
    let volver = false;
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { volver = !audio.paused; audio.pause(); } else if (volver) { volver = false; audio.play().catch(() => {}); }
    });
    window.addEventListener('pagehide', () => { if (audio.currentTime) pon(sesion, 'musica-t:' + CANCION, audio.currentTime.toFixed(1)); });
  });
})();
