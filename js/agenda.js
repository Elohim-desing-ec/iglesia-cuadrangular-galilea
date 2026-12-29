// Agenda (Inicio, Eventos y Horarios): dibuja el calendario en cada <div data-agenda> con los datos de js/agenda-datos.js.
// Vistas Mes / Semana / Día, panel del evento, recordatorio (Google Calendar o archivo .ics con avisos 1 día y 1 hora antes),
// suscripción a toda la agenda (agenda.ics) y compartir por WhatsApp con imagen. El correo solo se recuerda en el
// dispositivo de la persona (localStorage 'galilea-correo'): la web no lo envía ni lo guarda en ningún servidor.
(() => {
  const roots = document.querySelectorAll('[data-agenda]');
  if (!roots.length || !window.GALILEA_DIA) return;
  const SITIO = 'https://iglesiacuadrangulargalilea.org/';
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MESES = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
  const cap = s => s[0].toUpperCase() + s.slice(1);
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const D = (y, m, d) => new Date(Date.UTC(y, m, d));
  const parts = x => [x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()];
  const key = x => x.toISOString().slice(0, 10);
  const mas = (x, n) => D(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate() + n);
  const evs = x => window.GALILEA_DIA(...parts(x));
  const hoyEc = () => { const t = new Date(Date.now() - 5 * 36e5); return D(...parts(t)); };
  const hora = h => { const [a, b] = h.split(':').map(Number); return `${a % 12 || 12}:${String(b).padStart(2, '0')} ${a < 12 ? 'AM' : 'PM'}`; };
  const inicio = e => Date.parse(`${e.fecha}T${e.hora}:00-05:00`);
  const fechaLarga = e => { const x = new Date(e.fecha + 'T00:00Z'); return `${cap(DIAS[x.getUTCDay()])} ${x.getUTCDate()} de ${MESES[x.getUTCMonth()]} de ${x.getUTCFullYear()}`; };
  const guardado = () => { try { return localStorage.getItem('galilea-correo') || ''; } catch (e) { return ''; } };

  // tarjeta para compartir: el afiche del evento o, si no hay, una imagen dibujada aquí (1080 x 1350)
  const imagen = (e) => new Promise((ok, no) => {
    const cv = document.createElement('canvas'), W = cv.width = 1080, H = cv.height = 1350, g = cv.getContext('2d');
    const logo = new Image(), foto = new Image();
    let faltan = 2;
    const pinta = () => {
      if (--faltan) return;
      g.fillStyle = '#02060E'; g.fillRect(0, 0, W, H);
      const alto = e.img ? 608 : 700;
      if (foto.naturalWidth) {
        const s = Math.max(W / foto.naturalWidth, alto / foto.naturalHeight), w = foto.naturalWidth * s, h = foto.naturalHeight * s;
        g.save(); g.beginPath(); g.rect(0, 0, W, alto); g.clip(); g.drawImage(foto, (W - w) / 2, (alto - h) * (e.img ? .5 : .35), w, h); g.restore();
      }
      let gr = g.createLinearGradient(0, alto - 260, 0, alto); gr.addColorStop(0, 'rgba(2,6,14,0)'); gr.addColorStop(1, '#02060E');
      g.fillStyle = gr; g.fillRect(0, alto - 260, W, 262);
      gr = g.createRadialGradient(W, H, 50, W, H, 900); gr.addColorStop(0, 'rgba(3,86,197,.75)'); gr.addColorStop(1, 'rgba(3,86,197,0)');
      g.fillStyle = gr; g.fillRect(0, alto, W, H - alto);
      g.fillStyle = e.tipo === 'especial' ? '#f5b942' : '#7fb0ff'; g.font = '700 34px Inter, sans-serif';
      g.fillText(e.tipo === 'especial' ? 'EVENTO ESPECIAL' : 'CADA SEMANA', 80, alto + 70);
      g.fillStyle = '#fff'; let px = 92, lin;
      do {
        g.font = `700 ${px}px Poppins, sans-serif`; lin = ['']; // el título se reparte en líneas que entren en el ancho
        for (const w of e.titulo.split(' ')) { const t = (lin[lin.length - 1] + ' ' + w).trim(); if (g.measureText(t).width > W - 160 && lin[lin.length - 1]) lin.push(w); else lin[lin.length - 1] = t; }
        px -= 6;
      } while (lin.length > 2 && px > 50);
      let y = alto + 175; for (const l of lin) { g.fillText(l, 80, y); y += px + 18; }
      g.fillStyle = '#dbe7ff'; g.font = '600 42px Inter, sans-serif'; g.fillText(fechaLarga(e), 80, y + 14);
      g.fillText(`${hora(e.hora)} · ${e.lugar.split(' · ')[0]}`, 80, y + 74);
      if (logo.naturalWidth) { const h = 96; g.drawImage(logo, 80, H - 80 - h, logo.naturalWidth * h / logo.naturalHeight, h); }
      g.textAlign = 'right'; g.font = '500 28px Inter, sans-serif'; g.fillStyle = '#c9d8f5'; g.fillText('iglesiacuadrangulargalilea.org', W - 80, H - 105);
      cv.toBlob(b => b ? ok(new File([b], 'iglesia-galilea.jpg', {type: 'image/jpeg'})) : no(), 'image/jpeg', .9);
    };
    for (const i of [logo, foto]) i.onload = i.onerror = pinta;
    logo.src = 'img/logo-galilea.webp'; foto.src = e.img || 'fotos/usadas/ligeras/portada-v2-inicio-6-1200.webp';
  });
  const texto = e => `*${e.titulo}*\n📅 ${fechaLarga(e)}\n🕒 ${hora(e.hora)}\n📍 ${e.lugar}\n\n¡Te esperamos en Iglesia Galilea!\n${SITIO}${e.url}`;
  const baja = (blob, nombre) => { const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nombre; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000); };
  const ics = e => baja(new Blob([window.GALILEA_ICS([e], SITIO)], {type: 'text/calendar;charset=utf-8'}), 'recordatorio-galilea.ics');
  const google = (e, correo) => {
    const z = n => new Date(inicio(e) + n * 36e5).toISOString().replace(/[-:]|\.\d+/g, '');
    const q = new URLSearchParams({action: 'TEMPLATE', text: `${e.titulo} · Iglesia Galilea`, dates: `${z(0)}/${z(2)}`, details: `${e.texto}\n${SITIO}${e.url}`, location: e.lugar, ctz: 'America/Guayaquil'});
    if (correo) q.set('authuser', correo);
    return 'https://calendar.google.com/calendar/render?' + q;
  };

  roots.forEach((root, n) => {
    const hoy = hoyEc();
    let vista = 'mes', sel = hoy, ver = D(hoy.getUTCFullYear(), hoy.getUTCMonth(), 1), idx = 0, listo = null, enVista = false;
    // empieza en el primer día con algo por venir
    for (let i = 0; i < 14; i++) { const x = mas(hoy, i), k = evs(x).findIndex(e => inicio(e) + 2 * 36e5 > Date.now()); if (k >= 0) { sel = x; idx = k; break; } }
    ver = D(sel.getUTCFullYear(), sel.getUTCMonth(), 1);
    root.className = 'agd';
    root.innerHTML = `
      <aside class="agd-side">
        <img src="img/logo-galilea.png" alt="" class="agd-logo" loading="lazy">
        <div class="agd-tabs" role="tablist" aria-label="Secciones de la agenda">
          <button type="button" role="tab" data-tab="cal" aria-selected="true"><i class="fa-solid fa-calendar-days"></i> Calendario</button>
          <button type="button" role="tab" data-tab="prox" aria-selected="false"><i class="fa-solid fa-star"></i> Especiales</button>
          <button type="button" role="tab" data-tab="rec" aria-selected="false"><i class="fa-solid fa-bell"></i> Recordatorios</button>
        </div>
        <button type="button" class="agd-hoy"><i class="fa-solid fa-location-crosshairs"></i> Ir a hoy</button>
      </aside>
      <div class="agd-main">
        <div class="agd-head"><div><h3 class="agd-hola"></h3><p>Cada día es una nueva oportunidad para buscar a Dios.</p></div>
          <div class="agd-ley"><span><i class="agd-dot es"></i> Especial</span><span><i class="agd-dot"></i> Semanal</span></div></div>
        <div class="agd-cols">
          <div class="agd-left">
            <div data-panel="cal">
              <div class="agd-bar"><div class="agd-vistas" role="group" aria-label="Vista"><button type="button" data-v="mes">Mes</button><button type="button" data-v="semana">Semana</button><button type="button" data-v="dia">Día</button></div>
                <div class="agd-nav"><button type="button" data-go="-1" aria-label="Anterior"><i class="fa-solid fa-chevron-left"></i></button><strong aria-live="polite"></strong><button type="button" data-go="1" aria-label="Siguiente"><i class="fa-solid fa-chevron-right"></i></button></div></div>
              <div class="agd-grid"></div>
            </div>
            <div data-panel="prox" class="agd-lista" hidden></div>
            <div data-panel="rec" class="agd-rec" hidden>
              <h4>Que tu teléfono te lo recuerde</h4>
              <p>Suscríbete una sola vez y todos los servicios y eventos de Galilea aparecen en tu calendario, con aviso un día y una hora antes. Si cambia algo, se actualiza solo.</p>
              <div class="agd-btns"><a class="agd-btn pri" data-sub="apple"><i class="fa-brands fa-apple"></i> iPhone o Mac</a><a class="agd-btn" data-sub="google" target="_blank" rel="noopener"><i class="fa-brands fa-google"></i> Google Calendar</a><a class="agd-btn" href="agenda.ics" download="agenda-galilea.ics"><i class="fa-solid fa-download"></i> Outlook u otro</a></div>
              <p class="agd-nota">¿Solo un evento? Elígelo en el calendario y toca «Recordármelo».</p>
            </div>
          </div>
          <div class="agd-right">
            <article class="agd-card agd-ev" aria-live="polite"></article>
            <form class="agd-card agd-mail" novalidate>
              <label for="agdMail${n}"><i class="fa-solid fa-envelope"></i> Recordármelo en mi correo</label>
              <div class="agd-campo"><input id="agdMail${n}" type="email" autocomplete="email" maxlength="120" placeholder="tucorreo@gmail.com"><button type="submit" aria-label="Guardar en mi calendario de Google"><i class="fa-solid fa-plus"></i></button></div>
              <p class="agd-msg" role="status">Con tu Gmail se abre tu Google Calendar con el evento listo: solo toca «Guardar».</p>
            </form>
          </div>
        </div>
      </div>`;
    const $ = s => root.querySelector(s), grid = $('.agd-grid'), card = $('.agd-ev'), mail = $('.agd-mail input'), msg = $('.agd-msg');
    const h = new Date(Date.now() - 5 * 36e5).getUTCHours();
    $('.agd-hola').textContent = h < 12 ? '¡Buenos días!' : h < 19 ? '¡Buenas tardes!' : '¡Buenas noches!';
    mail.value = guardado();
    $('[data-sub="apple"]').href = SITIO.replace('https', 'webcal') + 'agenda.ics';
    $('[data-sub="google"]').href = 'https://calendar.google.com/calendar/render?cid=' + encodeURIComponent(SITIO.replace('https', 'webcal') + 'agenda.ics');
    const actual = () => evs(sel)[idx];

    const prepara = () => { listo = null; const e = actual(); if (!e || !enVista) return; const f = e.fecha + e.hora; imagen(e).then(x => { const a = actual(); if (a && a.fecha + a.hora === f) listo = x; }).catch(() => {}); };
    const panel = () => {
      const l = evs(sel), e = l[idx];
      if (!e) {
        card.innerHTML = `<span class="agd-tag">Día libre</span><h4>Sin servicio este día</h4><p>Es un buen día para orar en casa. Puedes escribirnos si necesitas que oremos contigo.</p>
          <a class="agd-btn full" href="https://wa.me/593959009768?text=${encodeURIComponent('Hola, quisiera que oren por mí.')}" target="_blank" rel="noopener"><i class="fa-brands fa-whatsapp"></i> Pedir oración</a>`;
        return;
      }
      const paso = inicio(e) + 2 * 36e5 < Date.now();
      card.innerHTML = `${l.length > 1 ? `<div class="agd-varios">${l.map((x, i) => `<button type="button" data-i="${i}" aria-pressed="${i === idx}">${hora(x.hora)}</button>`).join('')}</div>` : ''}
        <span class="agd-tag ${e.tipo === 'especial' ? 'es' : ''}">${paso ? 'Ya pasó' : e.tipo === 'especial' ? 'Evento especial' : 'Cada semana'}</span>
        <h4>${esc(e.titulo)}</h4><p>${esc(e.texto)}</p>
        <ul><li><i class="fa-solid fa-clock"></i> ${hora(e.hora)}</li><li><i class="fa-solid fa-calendar-day"></i> ${fechaLarga(e)}</li><li><i class="fa-solid fa-location-dot"></i> ${esc(e.lugar)}</li></ul>
        <a class="agd-btn full pri" href="${e.url}">Ver detalles</a>
        <div class="agd-btns">${paso ? '' : '<button type="button" class="agd-btn" data-a="rec"><i class="fa-solid fa-bell"></i> Recordármelo</button>'}<button type="button" class="agd-btn wa" data-a="wa"><i class="fa-brands fa-whatsapp"></i> Compartir</button></div>`;
      prepara();
    };
    const puntos = l => l.map(e => `<i class="agd-dot${e.tipo === 'especial' ? ' es' : ''}"></i>`).join('');
    const celda = (x, corto) => {
      const l = evs(x), k = key(x);
      return `<button type="button" class="agd-dia${x.getUTCMonth() !== ver.getUTCMonth() && corto ? ' fuera' : ''}${k === key(hoy) ? ' hoy' : ''}" data-k="${k}" aria-pressed="${k === key(sel)}" aria-label="${cap(DIAS[x.getUTCDay()])} ${x.getUTCDate()} de ${MESES[x.getUTCMonth()]}${l.length ? ': ' + esc(l.map(e => e.titulo).join(', ')) : ', sin eventos'}">
        <span class="agd-num">${x.getUTCDate()}</span><span class="agd-pts">${puntos(l)}</span>${l.map(e => `<span class="agd-mini${e.tipo === 'especial' ? ' es' : ''}">${esc(e.titulo)}</span>`).join('')}</button>`;
    };
    const fila = e => `<button type="button" class="agd-fila${e.tipo === 'especial' ? ' es' : ''}" data-k="${e.fecha}" data-h="${e.hora}"><span class="agd-fecha"><strong>${+e.fecha.slice(8)}</strong>${MESES[+e.fecha.slice(5, 7) - 1].slice(0, 3)}</span><span><strong>${esc(e.titulo)}</strong><small>${cap(DIAS[new Date(e.fecha + 'T00:00Z').getUTCDay()])} · ${hora(e.hora)}</small></span><i class="fa-solid fa-arrow-right"></i></button>`;
    const pinta = () => {
      root.querySelectorAll('[data-v]').forEach(b => b.setAttribute('aria-pressed', b.dataset.v === vista));
      const t = $('.agd-nav strong');
      grid.dataset.vista = vista;
      const cab = `<div class="agd-cab" aria-hidden="true">${DIAS.map(d => `<span>${cap(d.slice(0, 3))}</span>`).join('')}</div>`;
      if (vista === 'mes') {
        t.textContent = `${cap(MESES[ver.getUTCMonth()])} ${ver.getUTCFullYear()}`;
        const ini = mas(ver, -ver.getUTCDay()), fin = D(ver.getUTCFullYear(), ver.getUTCMonth() + 1, 0), total = Math.ceil((ver.getUTCDay() + fin.getUTCDate()) / 7) * 7;
        grid.innerHTML = cab + `<div class="agd-dias">${Array.from({length: total}, (_, i) => celda(mas(ini, i), true)).join('')}</div>`;
      } else if (vista === 'semana') {
        const ini = mas(sel, -sel.getUTCDay()), f = mas(ini, 6);
        t.textContent = `${ini.getUTCDate()} ${MESES[ini.getUTCMonth()].slice(0, 3)} – ${f.getUTCDate()} ${MESES[f.getUTCMonth()].slice(0, 3)}`;
        grid.innerHTML = cab + `<div class="agd-dias">${Array.from({length: 7}, (_, i) => celda(mas(ini, i))).join('')}</div>`;
      } else {
        t.textContent = `${cap(DIAS[sel.getUTCDay()])} ${sel.getUTCDate()} ${MESES[sel.getUTCMonth()].slice(0, 3)}`;
        grid.innerHTML = `<div class="agd-lista">${evs(sel).map(fila).join('') || '<p class="agd-vacio">Este día no hay servicio programado.</p>'}</div>`;
      }
    };
    const elige = (k, hh) => { sel = new Date(k + 'T00:00Z'); idx = Math.max(0, evs(sel).findIndex(e => e.hora === hh)); if (vista === 'mes') ver = D(sel.getUTCFullYear(), sel.getUTCMonth(), 1); pinta(); panel(); };
    const tab = t => {
      root.querySelectorAll('[data-tab]').forEach(b => b.setAttribute('aria-selected', b.dataset.tab === t));
      root.querySelectorAll('[data-panel]').forEach(p => { p.hidden = p.dataset.panel !== t; });
    };
    const prox = []; for (let i = 0; i < 100 && prox.length < 6; i++) prox.push(...evs(mas(hoy, i)).filter(e => e.tipo === 'especial' && inicio(e) > Date.now()));
    $('[data-panel="prox"]').innerHTML = '<h4>Próximos eventos especiales</h4>' + prox.slice(0, 6).map(fila).join('');

    root.addEventListener('click', async (ev) => {
      const b = ev.target.closest('button'); if (!b) return;
      const d = b.dataset;
      if (d.tab) tab(d.tab);
      else if (d.v) { vista = d.v; ver = D(sel.getUTCFullYear(), sel.getUTCMonth(), 1); pinta(); }
      else if (d.go) {
        const s = +d.go;
        if (vista === 'mes') { ver = D(ver.getUTCFullYear(), ver.getUTCMonth() + s, 1); pinta(); }
        else { sel = mas(sel, vista === 'semana' ? 7 * s : s); idx = 0; ver = D(sel.getUTCFullYear(), sel.getUTCMonth(), 1); pinta(); panel(); }
      } else if (d.k) { const enCal = !!b.closest('.agd-dias'); elige(d.k, d.h); if (enCal) root.querySelector(`.agd-dia[data-k="${d.k}"]`)?.focus({preventScroll: true}); if (matchMedia('(max-width:900px)').matches) card.scrollIntoView({behavior: 'smooth', block: 'nearest'}); }
      else if (d.i) { idx = +d.i; panel(); card.querySelector(`[data-i="${idx}"]`)?.focus({preventScroll: true}); }
      else if (b.matches('.agd-hoy')) { tab('cal'); elige(key(hoy)); }
      else if (d.a === 'rec') { ics(actual()); msg.textContent = 'Se descargó el recordatorio: ábrelo y toca «Agregar». Te avisará un día y una hora antes.'; }
      else if (d.a === 'wa') {
        const e = actual(), t = texto(e);
        // teléfono: abre el menú de compartir con la imagen y el texto; se elige WhatsApp
        if (listo && navigator.canShare && navigator.canShare({files: [listo]}) && matchMedia('(pointer:coarse)').matches) {
          try { await navigator.share({files: [listo], text: t}); return; } catch (x) { if (x.name === 'AbortError') return; }
        }
        // computadora: WhatsApp Web no recibe imágenes por enlace; se descarga la imagen y se abre el mensaje escrito
        window.open('https://wa.me/?text=' + encodeURIComponent(t), '_blank', 'noopener');
        if (listo) { baja(listo, 'iglesia-galilea.jpg'); msg.textContent = 'Abrimos WhatsApp con el mensaje y descargamos la imagen: arrástrala al chat para enviarla.'; }
      }
    });
    grid.addEventListener('keydown', (ev) => {
      const paso = {ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7}[ev.key], b = ev.target.closest('.agd-dia');
      if (!paso || !b) return;
      ev.preventDefault();
      const k = key(mas(new Date(b.dataset.k + 'T00:00Z'), paso)); elige(k); root.querySelector(`.agd-dia[data-k="${k}"]`)?.focus({preventScroll: true});
    });
    $('.agd-mail').addEventListener('submit', (ev) => {
      ev.preventDefault();
      const e = actual();
      if (!e) { msg.textContent = 'Primero elige un día con punto en el calendario.'; return; }
      if (!mail.value.trim() || !mail.checkValidity()) { msg.textContent = 'Escribe un correo válido, por ejemplo tucorreo@gmail.com.'; mail.focus(); return; }
      try { localStorage.setItem('galilea-correo', mail.value.trim()); } catch (x) {}
      window.open(google(e, mail.value.trim()), '_blank', 'noopener');
      msg.textContent = `Listo: en Google Calendar toca «Guardar» y «${e.titulo}» queda en ${mail.value.trim()}. Tu correo se recuerda solo en este dispositivo.`;
    });
    pinta(); panel();
    if ('IntersectionObserver' in window) new IntersectionObserver((x, o) => { if (x[0].isIntersecting) { enVista = true; o.disconnect(); prepara(); } }, {rootMargin: '200px'}).observe(root);
    else { enVista = true; prepara(); }
  });
})();
