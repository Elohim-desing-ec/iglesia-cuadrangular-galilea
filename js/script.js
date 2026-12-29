// Todo va dentro de una función para no crear variables globales: el script de PayPhone
// define cientos de nombres globales cortos (io, a, b...) y un choque de nombres lo rompe.
(() => {
// Light mode (html.lite) for slow devices: no blur and no snow, everything else stays the same. It turns on at once
// on phones with 2 GB of memory or less, or when the page is really seen to stutter (under ~24 frames per second
// for about 2 seconds of visible time), whatever the browser; it is remembered until the tab is closed.
(() => {
  const root = document.documentElement;
  const on = () => { root.classList.add('lite'); try { sessionStorage.setItem('lite', '1'); } catch (e) { /* private mode */ } };
  let saved = false;
  try { saved = sessionStorage.getItem('lite') === '1'; } catch (e) { /* private mode */ }
  if (saved || (navigator.deviceMemory && navigator.deviceMemory <= 2)) { on(); return; }
  let last = 0, time = 0, frames = 0, slow = 0, blocks = 0;
  const watch = (now) => {
    const dt = now - last;
    last = now;
    if (dt < 1000 && !document.hidden) { time += dt; frames++; } // longer gaps are a tab switch, not a slow device
    if (time >= 1000) {
      slow = frames < 24 ? slow + 1 : 0;
      time = frames = 0;
      if (slow >= 2) { on(); return; }
      if (++blocks >= 30) return; // 30 seconds without trouble: stop measuring
    }
    requestAnimationFrame(watch);
  };
  window.addEventListener('load', () => setTimeout(() => requestAnimationFrame(t => { last = t; requestAnimationFrame(watch); }), 2500));
})();

// Header scroll effect
const header = document.getElementById('siteHeader');
const toTop = document.getElementById('toTop');
// on phones the floating buttons (chat, back to top) slide away while scrolling down so they don't cover
// the content, and come back when scrolling up or after a short pause
let lastScrollY = window.scrollY;
let fabTimer = 0;
window.addEventListener('scroll', () => {
  if (header) header.classList.toggle('scrolled', window.scrollY > 40);
  if (toTop) toTop.classList.toggle('show', window.scrollY > 500);
  const down = window.scrollY > lastScrollY + 4;
  const up = window.scrollY < lastScrollY - 4;
  if (down && window.scrollY > 120) document.documentElement.classList.add('fab-away');
  if (up) document.documentElement.classList.remove('fab-away');
  if (down || up) lastScrollY = window.scrollY;
  clearTimeout(fabTimer);
  fabTimer = setTimeout(() => document.documentElement.classList.remove('fab-away'), 1200);
}, {passive: true});
if (toTop) {
  toTop.addEventListener('click', () => window.scrollTo({top:0,behavior:'smooth'}));
}

// Menú del celular y la tableta (≤960px): barra de abajo con lo más usado y hoja con todas las páginas.
// En computadora se usa el menú de arriba (#navLinks). Para cambiar una página del menú, edita MENU.
const MENU = [
  ['La iglesia', [['index.html', 'house', 'Inicio'], ['nosotros.html', 'church', 'Nosotros'], ['historia-cuadrangular.html', 'landmark', 'Historia'], ['ubicacion.html', 'location-dot', 'Ubicación'], ['ubicacion.html#celulas', 'house-chimney', 'Células'], ['contacto.html', 'envelope', 'Contacto']]],
  ['Cada semana', [['horarios.html', 'clock', 'Horarios'], ['eventos.html', 'calendar-days', 'Eventos'], ['predicas.html', 'circle-play', 'Prédicas']]],
  ['Comunidad', [['comunidad.html', 'people-group', 'Comunidad'], ['ministerios.html', 'hands-holding-circle', 'Ministerios'], ['misiones.html', 'earth-americas', 'Misiones'], ['comunidad.html#anuncios', 'bullhorn', 'Anuncios'], ['alabanzas.html', 'music', 'Alabanzas'], ['podcast.html', 'podcast', 'Podcast']]]
];
const BARRA = [['index.html', 'house', 'Inicio'], ['eventos.html', 'calendar-days', 'Agenda'], ['predicas.html', 'circle-play', 'Prédicas'], ['ofrendas.html', 'hand-holding-heart', 'Ofrendar']];
if (document.getElementById('burgerBtn')) {
  const aqui = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';
  const esta = h => h.replace('.html', '') === aqui;
  const enlace = ([h, ico, txt]) => `<a href="${h}"${esta(h) ? ' class="on" aria-current="page"' : ''}><i class="fa-solid fa-${ico}" aria-hidden="true"></i><span>${txt}</span></a>`;
  const enBarra = BARRA.some(b => esta(b[0]));
  const caja = document.createElement('div');
  caja.className = 'mm';
  caja.innerHTML = `<div class="mm-fondo"></div>
    <div class="mm-hoja" id="mmHoja" role="dialog" aria-modal="true" aria-label="Menú" inert>
      <div class="mm-asa" aria-hidden="true"></div>
      ${MENU.map(([t, l]) => `<p>${t}</p><div class="mm-red">${l.map(enlace).join('')}</div>`).join('')}
      <div class="mm-pie"></div>
    </div>
    <nav class="mm-barra" aria-label="Principal">${BARRA.map(enlace).join('')}<button type="button" class="${enBarra ? '' : 'on'}" aria-expanded="false" aria-controls="mmHoja"><i class="fa-solid fa-grip" aria-hidden="true"></i><span>Menú</span></button></nav>`;
  document.body.appendChild(caja);
  document.documentElement.classList.add('con-mm');
  const hoja = caja.querySelector('.mm-hoja'), boton = caja.querySelector('.mm-barra button');
  const social = document.querySelector('footer .contact-social');
  if (social) caja.querySelector('.mm-pie').appendChild(social.cloneNode(true));
  const abre = si => {
    document.documentElement.classList.toggle('mm-abierto', si);
    hoja.inert = !si;
    boton.setAttribute('aria-expanded', si);
    boton.querySelector('i').className = `fa-solid fa-${si ? 'xmark' : 'grip'}`;
    boton.querySelector('span').textContent = si ? 'Cerrar' : 'Menú';
    if (si) hoja.scrollTop = 0; else hoja.style.transform = '';
  };
  const abierto = () => document.documentElement.classList.contains('mm-abierto');
  boton.addEventListener('click', () => abre(!abierto()));
  caja.querySelector('.mm-fondo').addEventListener('click', () => abre(false));
  hoja.addEventListener('click', e => { if (e.target.closest('a')) abre(false); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && abierto()) { abre(false); boton.focus(); } });
  window.matchMedia('(min-width:961px)').addEventListener('change', e => { if (e.matches) abre(false); });
  window.addEventListener('pageshow', e => { if (e.persisted) abre(false); });
  // se cierra deslizando hacia abajo, como en las apps
  let y0 = null;
  hoja.addEventListener('touchstart', e => { y0 = hoja.scrollTop <= 0 ? e.touches[0].clientY : null; }, {passive: true});
  hoja.addEventListener('touchmove', e => {
    if (y0 === null) return;
    const d = e.touches[0].clientY - y0;
    hoja.style.transform = d > 0 ? `translateY(${d}px)` : '';
  }, {passive: true});
  hoja.addEventListener('touchend', e => {
    if (y0 === null) return;
    const d = e.changedTouches[0].clientY - y0; y0 = null;
    if (d > 90) abre(false); else hoja.style.transform = '';
  });
}

// Privacy consent (Ecuador's LOPDP). The site sets no tracking cookies of its own; YouTube and Google Maps embeds can,
// so each one waits behind a placeholder until the visitor allows external content. The choice is kept in
// localStorage ('galilea-consent' = 'all' | 'necessary') and can be changed from the footer "Cookies" button.
const CONSENT_KEY = 'galilea-consent';
const CONSENT_TEXT = {
  title: 'Tu privacidad importa',
  text: 'Esta web no usa cookies propias de seguimiento. Los videos de YouTube y Facebook, Spotify y los mapas de Google sí pueden usarlas, por eso solo se cargan si los permites.',
  more: 'Política de privacidad', all: 'Aceptar todo', necessary: 'Solo necesarias',
  phText: p => `${p} puede usar cookies. Se carga solo si lo permites.`, loadOne: 'Cargar solo este', loadAll: 'Permitir siempre'
};
const readConsent = () => { try { return localStorage.getItem(CONSENT_KEY); } catch (e) { return null; } };
const providerOf = url => url.includes('youtube') ? 'YouTube' : url.includes('facebook') ? 'Facebook' : url.includes('spotify') ? 'Spotify' : 'Google Maps';
const PROVIDER_ICON = {YouTube: 'fa-brands fa-youtube', Facebook: 'fa-brands fa-facebook', Spotify: 'fa-brands fa-spotify', 'Google Maps': 'fa-solid fa-map-location-dot'};
const startIframe = (iframe) => {
  if (!/maps|spotify/.test(iframe.dataset.consentSrc)) document.dispatchEvent(new Event('galilea:media')); // calla la música de fondo
  iframe.previousElementSibling?.classList.contains('ext-ph') && iframe.previousElementSibling.remove();
  iframe.style.removeProperty('display');
  if (!iframe.src) iframe.src = iframe.dataset.consentSrc;
};
const showPlaceholder = (iframe) => {
  if (iframe.previousElementSibling?.classList.contains('ext-ph')) return;
  const provider = providerOf(iframe.dataset.consentSrc);
  const ph = document.createElement('div');
  ph.className = 'ext-ph' + (getComputedStyle(iframe).position === 'absolute' ? ' ext-ph-fill' : '');
  ph.innerHTML = `<i class="${PROVIDER_ICON[provider]}"></i>
    <p>${CONSENT_TEXT.phText(provider)}</p>
    <div class="ext-ph-actions"><button type="button" class="ext-ph-one">${CONSENT_TEXT.loadOne}</button>
    <button type="button" class="ext-ph-all">${CONSENT_TEXT.loadAll}</button></div>`;
  ph.querySelector('.ext-ph-one').addEventListener('click', () => startIframe(iframe));
  ph.querySelector('.ext-ph-all').addEventListener('click', () => setConsent('all'));
  iframe.style.display = 'none';
  iframe.before(ph);
};
// load an external embed now if allowed, otherwise show its placeholder
const loadExternal = (iframe) => {
  if (!iframe.dataset.consentSrc || iframe.src) return;
  if (readConsent() === 'all') startIframe(iframe); else showPlaceholder(iframe);
};
const setConsent = (value) => {
  try { localStorage.setItem(CONSENT_KEY, value); } catch (e) {}
  const banner = document.querySelector('.cookie-banner');
  if (banner) { banner.classList.remove('show'); setTimeout(() => banner.remove(), 400); }
  if (value === 'all') {
    document.querySelectorAll('iframe[data-consent-src]').forEach(f => { if (!f.closest('[hidden]')) startIframe(f); });
  }
};
const showConsentBanner = () => {
  if (document.querySelector('.cookie-banner')) return;
  const banner = document.createElement('div');
  banner.className = 'cookie-banner';
  banner.setAttribute('role', 'dialog');
  banner.setAttribute('aria-label', CONSENT_TEXT.title);
  banner.innerHTML = `<div class="cookie-ico"><i class="fa-solid fa-shield-halved"></i></div>
    <div class="cookie-text"><strong>${CONSENT_TEXT.title}</strong>
    <p>${CONSENT_TEXT.text} <a href="privacidad.html">${CONSENT_TEXT.more}</a></p></div>
    <div class="cookie-actions"><button type="button" class="cookie-btn cookie-necessary">${CONSENT_TEXT.necessary}</button>
    <button type="button" class="cookie-btn cookie-all">${CONSENT_TEXT.all}</button></div>`;
  banner.querySelector('.cookie-all').addEventListener('click', () => setConsent('all'));
  banner.querySelector('.cookie-necessary').addEventListener('click', () => setConsent('necessary'));
  document.body.appendChild(banner);
  requestAnimationFrame(() => requestAnimationFrame(() => banner.classList.add('show')));
};
document.querySelectorAll('iframe[data-consent-src]').forEach(f => { if (!f.closest('[hidden]')) loadExternal(f); });
if (!readConsent()) showConsentBanner();
document.querySelectorAll('[data-cookie-settings]').forEach(btn => btn.addEventListener('click', showConsentBanner));

// Dropdown (Eventos) - on mobile the first tap opens the submenu instead of navigating
document.querySelectorAll('.has-dropdown').forEach(item => {
  const toggle = item.querySelector('.dropdown-toggle');
  if (!toggle) return;
  toggle.addEventListener('click', (e) => {
    if (!window.matchMedia('(max-width:960px)').matches) return;
    e.preventDefault();
    const isOpen = item.classList.toggle('open');
    toggle.setAttribute('aria-expanded', isOpen);
  });
  // close the desktop dropdown after jumping to a section on the same page
  item.querySelectorAll('.dropdown a').forEach(a => a.addEventListener('click', () => a.blur()));
});

// Reveal on scroll
const revealEls = document.querySelectorAll('.reveal');
const io = new IntersectionObserver((entries) => {
  entries.forEach(entry => {
    if (entry.isIntersecting) {
      entry.target.classList.add('visible');
      io.unobserve(entry.target);
    }
  });
}, {threshold:0.15});
revealEls.forEach(el => io.observe(el));

// FAQ accordion
document.querySelectorAll('.faq-item').forEach(item => {
  const q = item.querySelector('.faq-q');
  if (!q) return;
  q.addEventListener('click', () => {
    const isOpen = item.classList.contains('open');
    document.querySelectorAll('.faq-item').forEach(i => i.classList.remove('open'));
    if (!isOpen) item.classList.add('open');
  });
});

// Hero slideshow (only present on index.html) - crossfades the cover photos every few seconds.
// Each photo is downloaded just before it is shown, so the page does not load all of them at once.
const heroSlides = document.getElementById('heroSlides');
if (heroSlides && heroSlides.children.length > 1) {
  const slides = [...heroSlides.children];
  const portrait = window.matchMedia('(max-aspect-ratio: 1/1)').matches;
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const loading = new Map();
  const loadSlide = (slide) => {
    if (loading.has(slide)) return loading.get(slide);
    const img = slide.querySelector('img');
    const src = (portrait && img.dataset.srcMovil) || img.dataset.src;
    const p = new Promise(resolve => {
      if (!src) return resolve();
      img.onload = img.onerror = () => resolve();
      img.src = src;
    });
    loading.set(slide, p);
    return p;
  };
  let current = 0;
  let busy = false;
  // tarjetas con las próximas fotos (solo pantallas anchas): la que toca crece desde su sitio hasta llenar la portada
  const cartas = document.getElementById('heroCartas');
  const conCartas = cartas && window.matchMedia('(min-width: 1100px)').matches;
  let timer;
  const pintaCartas = () => {
    if (!conCartas) return;
    const orden = [1, 2, 3].map(k => (current + k) % slides.length);
    Promise.all(orden.map(i => loadSlide(slides[i]))).then(() => {
      if (orden[0] !== (current + 1) % slides.length) return;
      cartas.replaceChildren(...orden.map((i, k) => {
        const b = document.createElement('button');
        b.type = 'button';
        b.setAttribute('aria-label', `Ver foto ${i + 1} de ${slides.length}`);
        b.style.setProperty('--k', k);
        const im = new Image();
        im.alt = '';
        im.src = slides[i].querySelector('img').src;
        b.append(im);
        b.addEventListener('click', () => { ir(i, b); });
        return b;
      }));
    });
  };
  const ir = (next, carta) => {
    if (busy) return;
    busy = true;
    loadSlide(slides[next]).then(() => {
      slides.forEach(s => s.classList.remove('prev'));
      slides[current].classList.replace('active', 'prev');
      slides[next].classList.add('active');
      if (carta && !reduceMotion && slides[next].animate) {
        const c = carta.getBoundingClientRect(), h = heroSlides.getBoundingClientRect(), e = h.width / heroSlides.offsetWidth;
        const caja = [c.top - h.top, h.right - c.right, h.bottom - c.bottom, c.left - h.left].map(v => `${Math.max(0, v / e).toFixed(1)}px`).join(' ');
        slides[next].animate([{opacity: 1, clipPath: `inset(${caja} round 20px)`}, {opacity: 1, clipPath: 'inset(0px 0px 0px 0px round 0px)'}],
          {duration: 1100, easing: 'cubic-bezier(.7,0,.2,1)'});
        slides[current].animate([{opacity: 1}, {opacity: 1}], {duration: 1100});
      }
      current = next;
      if (conCartas) pintaCartas(); else loadSlide(slides[(next + 1) % slides.length]);
      busy = false;
    });
    clearInterval(timer);
    timer = setInterval(showNext, reduceMotion ? 9000 : 6000);
  };
  const showNext = () => { if (!document.hidden) ir((current + 1) % slides.length, cartas && cartas.firstElementChild); };
  if (conCartas) pintaCartas(); else loadSlide(slides[1]);
  timer = setInterval(showNext, reduceMotion ? 9000 : 6000);
}

// House-cell map (ubicacion.html) - one numbered pin per .hg with data-lat/data-lng, plus the church.
// Clicking a card flies the map to its pin; clicking a pin highlights its card. With WebGL it is a 3D globe
// (MapLibre): satellite Earth from far away that fades into OpenStreetMap streets up close, flying from the planet
// down to Milagro when it scrolls into view. Without WebGL it falls back to the flat Leaflet map.
const supportsWebGL = () => {
  try { const c = document.createElement('canvas'); return !!(c.getContext('webgl2') || c.getContext('webgl')); }
  catch (e) { return false; }
};
// zoom at which the whole planet fits a box (globe diameter ~ 512 * 2^z / PI px)
const planetZoomFor = el => Math.log2(Math.min(el.clientWidth, el.clientHeight) * 0.82 * Math.PI / 512);
const SATELLITE_SOURCE = {
  type: 'raster', tileSize: 256, maxzoom: 15,
  tiles: ['https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless-2021_3857/default/g/{z}/{y}/{x}.jpg'],
  attribution: '<a href="https://s2maps.eu" target="_blank" rel="noopener">Sentinel-2 cloudless</a> by EOX IT Services GmbH (Contains modified Copernicus Sentinel data 2021)'
};
// El motor del mapa pesa bastante: se descarga solo cuando la persona está por llegar al mapa.
// Si no responde en 12 segundos se sigue sin él (sale el mapa sencillo), así nada se queda cargando.
const traeArchivo = (url, integrity) => new Promise((ok, mal) => {
  const css = url.endsWith('.css');
  const n = document.createElement(css ? 'link' : 'script');
  if (css) n.rel = 'stylesheet';
  n.integrity = integrity; n.crossOrigin = 'anonymous'; n.referrerPolicy = 'no-referrer';
  n.onload = ok; n.onerror = mal; setTimeout(mal, 12000);
  n[css ? 'href' : 'src'] = url;
  document.head.append(n);
});
let motorMapa;
const traeMapa = () => motorMapa || (motorMapa = (supportsWebGL() ? Promise.all([
  traeArchivo('https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/5.6.2/maplibre-gl.css', 'sha384-gNYNsUmuZqDYiT3gbirWTV5K7rt71RoveS/yXAaU09d4ZUmeDVTD3XoqB6uJAIFR'),
  traeArchivo('https://cdnjs.cloudflare.com/ajax/libs/maplibre-gl/5.6.2/maplibre-gl.js', 'sha384-1qC0PnXk2fgMDybOtZF1ui4LM5Sxm7o0TbEkwfxTTVdlZvuNENNGCKUub7d644HP')
]) : Promise.reject()).catch(() => Promise.all([
  traeArchivo('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.css', 'sha384-c6Rcwz4e4CITMbu/NBmnNS8yN2sC3cUElMEMfP3vqqKFp7GOYaaBBCqmaWBjmkjb'),
  traeArchivo('https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/leaflet.min.js', 'sha384-NElt3Op+9NBMCYaef5HxeJmU4Xeard/Lku8ek6hoPTvYkQPh3zLIrJP7KiRocsxO')
])).catch(() => {}));
const cellsMapEl = document.getElementById('cellsMap');
if (cellsMapEl) {
  const CHURCH = [-2.1495905, -79.5821205];
  const CHURCH_POPUP = '<strong>Templo Galilea</strong><br>Sede principal<br><a href="https://maps.app.goo.gl/BS41eaCGVGgSNyBaA" target="_blank" rel="noopener">Ver en Google Maps →</a>';
  const isPhone = () => window.matchMedia('(max-width:900px)').matches;
  const cells = [];
  const points = [CHURCH];
  document.querySelectorAll('.hg').forEach(card => {
    if (!card.dataset.lat) return;
    const pos = [Number(card.dataset.lat), Number(card.dataset.lng)];
    // two cells sharing the exact same point: nudge the later pin ~20 m east so both numbers are visible
    while (points.some(p => Math.abs(p[0] - pos[0]) < 0.00005 && Math.abs(p[1] - pos[1]) < 0.00005)) pos[1] += 0.00018;
    const num = card.dataset.num;
    const leader = card.querySelector('.hg-lider').textContent.trim();
    const route = card.querySelector('.hg-ir').href;
    points.push(pos);
    cells.push({card, pos, num, popup: `<strong>Célula #${num}</strong><br>${leader}<br>Viernes · 7:30 PM<br><a href="${route}" target="_blank" rel="noopener">Cómo llegar →</a>`});
  });

  // each map flavour returns: pin(pos, html, extraClass, popupHtml, onTop) -> {el, open()}, focus(pos), showAll()
  const leafletMap = () => {
    const map = L.map(cellsMapEl, {scrollWheelZoom: false});
    L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png', {
      maxZoom: 19,
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
    }).addTo(map);
    const icon = (html, extra) => L.divIcon({
      className: '', html: `<div class="cell-pin ${extra}">${html}</div>`,
      iconSize: [40, 40], iconAnchor: [20, 49], popupAnchor: [0, -46]
    });
    map.fitBounds(points, {padding: [40, 40]});
    return {
      pin: (pos, html, extra, popup, onTop) => {
        const marker = L.marker(pos, {icon: icon(html, extra), zIndexOffset: onTop ? 1000 : 0}).addTo(map).bindPopup(popup);
        return {el: marker.getElement(), open: () => marker.openPopup()};
      },
      focus: pos => map.flyTo(pos, 16, {duration: 0.8}),
      showAll: () => map.fitBounds(points, {padding: [40, 40]})
    };
  };
  const globeMap = () => {
    cellsMapEl.classList.add('cells-globe');
    const bounds = points.reduce((b, p) => b.extend([p[1], p[0]]), new maplibregl.LngLatBounds());
    const map = new maplibregl.Map({
      container: cellsMapEl,
      style: {
        version: 8,
        projection: {type: 'globe'},
        sources: {
          sat: SATELLITE_SOURCE,
          osm: {
            type: 'raster', tileSize: 256, maxzoom: 19,
            tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a>'
          }
        },
        layers: [
          {id: 'sat', type: 'raster', source: 'sat'},
          // streets fade in as you get close to the city
          {id: 'osm', type: 'raster', source: 'osm', minzoom: 10,
            paint: {'raster-opacity': ['interpolate', ['linear'], ['zoom'], 11, 0, 13.5, 1]}}
        ],
        sky: {'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 8, 0]}
      },
      center: [CHURCH[1] + 40, CHURCH[0] + 8],
      zoom: planetZoomFor(cellsMapEl),
      minZoom: -1,
      maxZoom: 18,
      scrollZoom: false,
      attributionControl: {compact: true}
    });
    map.addControl(new maplibregl.NavigationControl({showCompass: true, visualizePitch: true}), 'top-right');
    const showAll = (duration = 2500) => map.fitBounds(bounds, {padding: 70, pitch: 40, bearing: -12, maxZoom: 14.5, duration, essential: true});
    map.on('load', () => {
      cellsMapEl.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
      setTimeout(() => showAll(5500), 400); // the trip from space down to Milagro
    });
    const allBtn = document.createElement('button');
    allBtn.type = 'button';
    allBtn.className = 'globe-btn cells-all-btn';
    allBtn.innerHTML = '<i class="fa-solid fa-house-chimney"></i> <span>Ver todas las células</span>';
    allBtn.addEventListener('click', () => showAll());
    cellsMapEl.appendChild(allBtn);
    return {
      pin: (pos, html, extra, popupHtml, onTop) => {
        const el = document.createElement('div');
        el.className = 'cell-marker';
        el.innerHTML = `<div class="cell-pin ${extra}">${html}</div>`;
        if (onTop) el.style.zIndex = 2;
        const popup = new maplibregl.Popup({offset: 52, maxWidth: '240px'}).setHTML(popupHtml);
        const marker = new maplibregl.Marker({element: el, anchor: 'bottom', offset: [0, -9]})
          .setLngLat([pos[1], pos[0]]).setPopup(popup).addTo(map);
        return {el, open: () => { if (!popup.isOpen()) marker.togglePopup(); }};
      },
      focus: pos => map.flyTo({center: [pos[1], pos[0]], zoom: 16.5, pitch: 50, bearing: -15, duration: 2400, essential: true}),
      showAll
    };
  };

  const start = () => {
    const view = window.maplibregl && supportsWebGL() ? globeMap() : leafletMap();
    view.pin(CHURCH, '<i class="fa-solid fa-cross"></i>', 'church', CHURCH_POPUP, true);
    const entries = cells.map(c => ({...c, marker: view.pin(c.pos, `<span>${c.num.padStart(2, '0')}</span>`, '', c.popup, false)}));
    const select = (entry) => {
      entries.forEach(e => {
        const on = e === entry;
        e.card.classList.toggle('active', on);
        e.marker.el?.querySelector('.cell-pin').classList.toggle('active', on);
        if (e.marker.el?.classList.contains('cell-marker')) e.marker.el.style.zIndex = on ? 3 : '';
      });
    };
    entries.forEach(entry => {
      entry.card.addEventListener('click', (e) => {
        if (e.target.closest('a')) return; // let "Cómo llegar" open normally
        select(entry);
        view.focus(entry.pos);
        entry.marker.open();
        if (isPhone()) cellsMapEl.scrollIntoView({behavior: 'smooth', block: 'center'});
      });
      entry.marker.el?.addEventListener('click', () => {
        select(entry);
        if (!isPhone()) {
          const list = entry.card.parentElement;
          list.scrollTo({top: entry.card.offsetTop - list.offsetTop - 4, behavior: 'smooth'});
        }
      });
    });
  };
  // distancia en línea recta: al templo y, si la persona da permiso, a su casa (se calcula en su teléfono, no se envía)
  const km = (a, b) => {
    const r = Math.PI / 180, x = Math.sin((b[0] - a[0]) * r / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin((b[1] - a[1]) * r / 2) ** 2;
    return 12742 * Math.asin(Math.sqrt(x));
  };
  const lejos = d => d < 0.1 ? 'menos de 100 m' : d < 1 ? `${Math.round(d * 10) * 100} m` : `${d.toFixed(1).replace('.', ',')} km`;
  cells.forEach(c => { c.casa = [Number(c.card.dataset.lat), Number(c.card.dataset.lng)]; c.card.querySelector('.hg-km').textContent = `A ${lejos(km(CHURCH, c.casa))} del templo`; });
  const cerca = document.getElementById('hgCerca'), aviso = document.getElementById('hgAviso');
  const avisa = t => { aviso.textContent = t; aviso.hidden = false; };
  cerca?.addEventListener('click', () => {
    if (!navigator.geolocation) return avisa('Tu navegador no permite buscar por ubicación. Elige una célula de la lista.');
    avisa('Buscando la célula más cercana…');
    navigator.geolocation.getCurrentPosition(p => {
      const yo = [p.coords.latitude, p.coords.longitude];
      const orden = cells.map(c => ({c, d: km(yo, c.casa)})).sort((a, b) => a.d - b.d);
      const lista = document.getElementById('hgLista');
      orden.forEach(({c, d}) => { c.card.querySelector('.hg-km').textContent = `A ${lejos(d)} de ti`; lista.appendChild(c.card); });
      lista.scrollTop = 0;
      avisa(`La más cercana es la célula ${orden[0].c.num}, con ${orden[0].c.card.querySelector('.hg-lider').textContent}.`);
      traeMapa().then(() => orden[0].c.card.click());
    }, () => avisa('No pudimos ver tu ubicación. Puedes elegir una célula de la lista.'), {timeout: 10000, maximumAge: 600000});
  });
  // the 3D version waits until the map is near the screen so the trip from space is seen
  const cellsObserver = new IntersectionObserver((list) => {
    if (!list[0].isIntersecting) return;
    cellsObserver.disconnect();
    traeMapa().then(() => {
      if (window.maplibregl || window.L) return start();
      cellsMapEl.innerHTML = '<p style="padding:28px;text-align:center">El mapa no cargó. Toca “Cómo llegar” en tu célula para abrirla en Google Maps.</p>';
    });
  }, {rootMargin: '100px'});
  new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); traeMapa(); } }, {rootMargin: '900px'}).observe(cellsMapEl);
  cellsObserver.observe(cellsMapEl);
}

// Event lists (eventos.html, index.html) - a grid with data-past moves cards whose data-fin has passed
// into that grid (marked "Realizado"); with data-past="" they are simply removed.
document.querySelectorAll('[data-past]').forEach(grid => {
  const now = new Date();
  const pastGrid = grid.dataset.past ? document.getElementById(grid.dataset.past) : null;
  grid.querySelectorAll('.event-card[data-fin]').forEach(card => {
    if (new Date(card.dataset.fin) >= now) return;
    if (!pastGrid) { card.remove(); return; }
    card.classList.add('is-past');
    card.querySelector('.event-status')?.remove();
    card.querySelector('.event-body > a')?.remove();
    const badge = document.createElement('div');
    badge.className = 'event-status';
    badge.innerHTML = '<i class="fa-solid fa-check"></i> Realizado';
    card.querySelector('.event-img').appendChild(badge);
    pastGrid.prepend(card);
  });
});

// Home page: show only the next N events (data-limit) after past ones were removed.
document.querySelectorAll('.events-grid[data-limit]').forEach(grid => {
  [...grid.querySelectorAll('.event-card')].slice(Number(grid.dataset.limit)).forEach(card => card.remove());
});

// Monthly sermon series (eventos.html) - sermons whose date has passed are marked "Realizada".
document.querySelectorAll('.series-card[data-fin]').forEach(card => {
  if (new Date(card.dataset.fin) >= new Date()) return;
  card.classList.add('is-past');
  card.querySelector('.series-date').innerHTML = '<span class="series-done"><i class="fa-solid fa-check"></i> Realizada</span>';
});

// "Próximo evento" with countdown (eventos.html) - shows the first upcoming card that has data-inicio.
const nextEvent = document.getElementById('nextEvent');
const upcomingGrid = document.getElementById('eventsUpcoming');

// Datos para Google (eventos.html): cada .event-card próxima con data-inicio y data-fin se publica como
// Event de schema.org, para que Google pueda mostrar los eventos en sus resultados. Se arma solo desde las
// tarjetas (las pasadas ya se movieron arriba); no hay que editar nada aparte al agregar un evento.
if (upcomingGrid) {
  const SITIO = 'https://iglesiacuadrangulargalilea.org/';
  const zona = {addressLocality: 'Milagro', addressRegion: 'Guayas', addressCountry: 'EC'};
  const templo = {
    '@type': 'Place',
    name: 'Iglesia Cuadrangular Galilea',
    address: {'@type': 'PostalAddress', streetAddress: 'Rosa Borja de Icaza, entre Pablo Echavarría y Alfredo Adum', ...zona},
  };
  const eventos = [...upcomingGrid.querySelectorAll('.event-card[data-inicio][data-fin]')].map(card => {
    const lugar = card.querySelector('.event-meta .fa-location-dot')?.parentElement.textContent.trim() || '';
    const img = card.querySelector('.event-img img');
    return {
      '@type': 'Event',
      name: card.querySelector('h3').textContent.trim(),
      startDate: card.dataset.inicio,
      endDate: card.dataset.fin,
      eventStatus: 'https://schema.org/EventScheduled',
      eventAttendanceMode: 'https://schema.org/OfflineEventAttendanceMode',
      location: !lugar || /galilea/i.test(lugar) ? templo : {'@type': 'Place', name: lugar, address: {'@type': 'PostalAddress', ...zona}},
      image: [img ? img.src : SITIO + 'img/compartir.jpg'],
      description: [...card.querySelectorAll('.event-meta span')].map(s => s.textContent.trim()).join(' · '),
      organizer: {'@type': 'Organization', name: 'Iglesia Cuadrangular Galilea', url: SITIO},
      isAccessibleForFree: true,
      url: SITIO + 'eventos.html',
    };
  });
  if (eventos.length) {
    const ld = document.createElement('script');
    ld.type = 'application/ld+json';
    ld.textContent = JSON.stringify({'@context': 'https://schema.org', '@graph': eventos});
    document.head.appendChild(ld);
  }
}
if (nextEvent && upcomingGrid) {
  const card = [...upcomingGrid.querySelectorAll('.event-card[data-inicio]')]
    .sort((a, b) => new Date(a.dataset.inicio) - new Date(b.dataset.inicio))[0];
  if (card) {
    const part = name => nextEvent.querySelector(`[data-ne="${name}"]`);
    part('title').textContent = card.querySelector('h3').textContent;
    part('meta').innerHTML = card.querySelector('.event-meta').innerHTML;
    const link = card.querySelector('.event-body > a');
    if (link) {
      part('link').href = link.href;
      part('link').target = link.target;
      part('link').rel = link.rel;
      part('link').innerHTML = link.innerHTML;
    } else {
      part('link').remove();
    }
    const start = new Date(card.dataset.inicio);
    const cd = part('countdown');
    const pad = n => String(n).padStart(2, '0');
    const tick = () => {
      const diff = start - new Date();
      if (diff <= 0) {
        cd.innerHTML = '<div class="countdown-live"><span class="live-dot"></span> ¡Está sucediendo ahora!</div>';
        return false;
      }
      const sec = Math.floor(diff / 1000);
      cd.querySelector('[data-cd="d"]').textContent = Math.floor(sec / 86400);
      cd.querySelector('[data-cd="h"]').textContent = pad(Math.floor(sec % 86400 / 3600));
      cd.querySelector('[data-cd="m"]').textContent = pad(Math.floor(sec % 3600 / 60));
      cd.querySelector('[data-cd="s"]').textContent = pad(sec % 60);
      return true;
    };
    if (tick()) {
      const timer = setInterval(() => { if (!tick()) clearInterval(timer); }, 1000);
    }
    nextEvent.hidden = false;
  }
}

// Weekly live-stream countdown (predicas.html). Counts down to the next service; during the service window
// it shows the YouTube live player instead. Times are Ecuador time (UTC-5, no daylight saving), so the
// countdown is correct for visitors in any time zone.
const LIVE_SCHEDULE = {day: 0, hour: 10, minute: 0, durationMin: 150, utcOffset: -5}; // Sunday 10:00 AM, 2.5 h
// one-off live services besides Sunday's: every countdown points to them first and goes back to Sunday afterwards
const LIVE_SPECIALS = [
  {start: '2026-12-23T19:30:00-05:00', title: 'Anhelo Glorioso', img: 'fotos/usadas/anuncios/anhelo-glorioso-fondo.jpg'}
];
const LIVE_OFFSET = LIVE_SCHEDULE.utcOffset * 3600e3;
const LIVE_DURATION = LIVE_SCHEDULE.durationMin * 60e3;
// start of the current or next service, as a timestamp (shared by predicas.html and the home page)
const nextServiceStart = (now) => {
  const local = new Date(now + LIVE_OFFSET); // UTC fields of this date = Ecuador wall-clock time
  const ahead = (LIVE_SCHEDULE.day - local.getUTCDay() + 7) % 7;
  let start = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate() + ahead,
    LIVE_SCHEDULE.hour, LIVE_SCHEDULE.minute) - LIVE_OFFSET;
  if (now >= start + LIVE_DURATION) start += 7 * 864e5;
  const special = LIVE_SPECIALS.map(e => Date.parse(e.start)).filter(t => now < t + LIVE_DURATION);
  return Math.min(start, ...special);
};
// name and "Miércoles 23 de diciembre · 7:30 PM" of the service that starts at that timestamp
const liveInfo = (start) => {
  const special = LIVE_SPECIALS.find(e => Date.parse(e.start) === start);
  const d = new Date(start + LIVE_OFFSET), h = d.getUTCHours();
  const day = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'][d.getUTCDay()];
  const month = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'][d.getUTCMonth()];
  const time = `${h % 12 || 12}:${String(d.getUTCMinutes()).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  return {
    special: !!special,
    title: special ? special.title : 'Culto Dominical',
    img: special ? special.img : '',
    when: `${day} ${d.getUTCDate()} de ${month} · ${time}`,
    short: `${new Date(Date.now() + LIVE_OFFSET).toISOString().slice(0, 10) === d.toISOString().slice(0, 10) ? 'Hoy' : day} · ${time}`
  };
};
const liveBox = document.getElementById('liveCountdown');
if (liveBox) {
  const embed = document.getElementById('liveEmbed');
  const toggle = document.getElementById('liveShow');
  const part = name => liveBox.querySelector(`[data-live="${name}"]`);
  const cd = part('countdown');
  const countdownHTML = cd.innerHTML;
  const duration = LIVE_DURATION;
  const pad = n => String(n).padStart(2, '0');

  const nextStart = nextServiceStart;
  const showEmbed = () => {
    const iframe = embed.querySelector('iframe');
    loadExternal(iframe);
    embed.hidden = false;
    toggle.parentElement.hidden = true;
  };
  toggle.addEventListener('click', showEmbed);

  let wasLive = null;
  let shown = 0;
  let start = 0;
  const tick = () => {
    const now = Date.now();
    if (now >= start + duration || !start) start = nextStart(now);
    const live = now >= start;
    if (start !== shown) {
      shown = start;
      const info = liveInfo(start);
      part('title').textContent = info.special ? info.title : 'Culto Dominical en vivo';
      part('when').textContent = `${info.when} (hora de Ecuador)`;
    }
    if (live !== wasLive) {
      wasLive = live;
      liveBox.classList.toggle('is-live', live);
      part('badge').textContent = live ? '¡Estamos en vivo!' : 'Próxima transmisión';
      if (live) {
        cd.innerHTML = '<div class="countdown-live"><span class="live-dot"></span> En vivo ahora</div>';
        showEmbed();
      } else {
        cd.innerHTML = countdownHTML;
      }
    }
    if (live) return;
    const sec = Math.floor((start - now) / 1000);
    cd.querySelector('[data-cd="d"]').textContent = Math.floor(sec / 86400);
    cd.querySelector('[data-cd="h"]').textContent = pad(Math.floor(sec % 86400 / 3600));
    cd.querySelector('[data-cd="m"]').textContent = pad(Math.floor(sec % 3600 / 60));
    cd.querySelector('[data-cd="s"]').textContent = pad(sec % 60);
  };
  tick();
  setInterval(tick, 1000);
}

// Cover of predicas.html: the small glass card with the next live service, and the row of tall cards with its arrows
const coverLive = document.getElementById('coverLive');
if (coverLive) {
  const el = name => coverLive.querySelector(`[data-cl="${name}"]`);
  const photo = el('img').getAttribute('src');
  const pad = n => String(n).padStart(2, '0');
  const tick = () => {
    const now = Date.now(), start = nextServiceStart(now), live = now >= start, info = liveInfo(start);
    coverLive.classList.toggle('is-live', live);
    if (el('img').getAttribute('src') !== (info.img || photo)) el('img').src = info.img || photo;
    el('label').textContent = live ? 'En vivo ahora' : 'Próxima transmisión';
    el('title').textContent = info.title;
    const sec = Math.max(0, Math.floor((start - now) / 1000)), d = Math.floor(sec / 86400);
    el('time').textContent = live ? '¡Ya empezamos!'
      : `${info.short.replace(' ·', '')} · ${d ? `${d} d ${Math.floor(sec % 86400 / 3600)} h` : `${Math.floor(sec / 3600)}:${pad(Math.floor(sec % 3600 / 60))}:${pad(sec % 60)}`}`;
  };
  tick();
  setInterval(tick, 1000);
}
document.querySelectorAll('[data-tall-row]').forEach(row => {
  const buttons = row.parentElement.querySelectorAll('.reel-btn');
  const update = () => {
    const max = row.scrollWidth - row.clientWidth - 2;
    buttons.forEach(b => {
      b.disabled = b.dataset.dir === '-1' ? row.scrollLeft <= 2 : row.scrollLeft >= max;
      b.hidden = max <= 0;
    });
  };
  buttons.forEach(b => b.addEventListener('click', () => row.scrollBy({left: Number(b.dataset.dir) * row.clientWidth * 0.8, behavior: 'smooth'})));
  row.addEventListener('scroll', update, {passive: true});
  window.addEventListener('resize', update);
  update();
});

// Weekly services (horarios.html): the next service of the week sits in the centre, its neighbours peek out at the
// sides. Moves with the arrows, the day buttons, a swipe, the arrow keys or a click on a side card.
const svFlow = document.getElementById('svFlow');
if (svFlow) {
  const items = [...svFlow.children], n = items.length;
  const days = document.getElementById('svDays');
  const today = String(new Date(Date.now() + LIVE_OFFSET).getUTCDay());
  let current = Math.max(0, items.findIndex(c => c.dataset.dia.includes(today)));
  const tabs = items.map((card, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = `<b>${card.dataset.corto}</b><span>${card.querySelector('.sv-top strong').textContent}</span>`;
    b.setAttribute('aria-label', `${card.querySelector('h3').textContent}, ${card.querySelector('.sv-tag').textContent.trim()}`);
    b.addEventListener('click', () => go(i));
    days.appendChild(b);
    return b;
  });
  const go = (to, scrollTab = true) => {
    current = (to + n) % n;
    items.forEach((card, i) => {
      let off = (i - current + n) % n;
      if (off > n / 2) off -= n;
      card.style.setProperty('--off', off);
      card.style.setProperty('--dist', Math.abs(off));
      card.style.zIndex = 10 - Math.abs(off);
      card.classList.toggle('is-on', off === 0);
      card.classList.toggle('is-far', Math.abs(off) > 2);
      card.querySelector('.sv-btn').tabIndex = off === 0 ? 0 : -1;
      tabs[i].setAttribute('aria-pressed', off === 0);
    });
    if (scrollTab) days.scrollTo({left: tabs[current].offsetLeft - (days.clientWidth - tabs[current].offsetWidth) / 2, behavior: 'smooth'});
  };
  svFlow.classList.add('is-flow');
  go(current);
  svFlow.parentElement.querySelectorAll('.sv-nav .reel-btn').forEach(b => b.addEventListener('click', () => go(current + Number(b.dataset.dir))));
  let x0 = null, swiped = false;
  svFlow.addEventListener('pointerdown', e => { x0 = e.clientX; swiped = false; });
  const release = e => {
    if (x0 === null) return;
    const dx = e.clientX - x0;
    x0 = null;
    if (Math.abs(dx) > 40) { swiped = true; go(current + (dx < 0 ? 1 : -1)); }
  };
  window.addEventListener('pointerup', release);
  window.addEventListener('pointercancel', () => { x0 = null; });
  svFlow.addEventListener('dragstart', e => e.preventDefault());
  svFlow.addEventListener('click', e => {
    if (swiped) { e.preventDefault(); swiped = false; return; }
    const card = e.target.closest('.sv-item');
    if (card && !card.classList.contains('is-on')) { e.preventDefault(); go(items.indexOf(card)); }
  });
  svFlow.parentElement.addEventListener('keydown', e => {
    if (e.key !== 'ArrowLeft' && e.key !== 'ArrowRight') return;
    if (!e.target.closest('.sv-flow,.sv-nav')) return;
    e.preventDefault();
    go(current + (e.key === 'ArrowRight' ? 1 : -1));
  });
}

// Video galleries (predicas.html): one video large in a glass panel and the rest as glass cards; clicking a card
// plays it in the large player (the card is marked .is-current). The YouTube player goes through the same privacy
// consent as every other embed (loadExternal). Markup: .pr2-feature with [data-sermon] parts + a .pr2-grid.
// - Latest services (#sermonFeature, home; predicas.html uses "Cine" below with the same list): every live service the channel publishes shows up here on
//   its own. data/predicas.json is refreshed by a GitHub task (.github/workflows/predicas.yml).
// - "Adoración en movimiento" (#danzaFeature): the dance videos are the plain links inside #danzaGrid (they stay as
//   links if this script does not run); to add one, copy one of those <a class="video-card"> lines.
const galleryDays = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
const galleryMonths = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre'];
const escHTML = s => s.replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
const ytThumb = id => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`;
// videos: [{id, title, kind, when, badge}] — when and badge are optional
const videoGallery = (feature, grid, more, videos, first = 6) => {
  const part = name => feature.querySelectorAll(`[data-sermon="${name}"]`);
  const player = part('player')[0];
  const poster = player.innerHTML;
  const show = (v, play) => {
    player.innerHTML = poster;
    const img = player.querySelector('img');
    img.loading = 'lazy';
    img.src = `https://i.ytimg.com/vi/${v.id}/maxresdefault.jpg`;
    img.onerror = () => { img.onerror = null; img.src = ytThumb(v.id); };
    img.alt = v.title;
    part('title')[0].textContent = v.title;
    part('date')[0].textContent = v.when || '';
    part('badge')[0].textContent = v.badge || v.kind;
    part('yt')[0].href = `https://www.youtube.com/watch?v=${v.id}`;
    part('play').forEach(b => { b.onclick = () => show(v, true); });
    grid.querySelectorAll('.pr2-card').forEach(c => c.classList.toggle('is-current', c.dataset.id === v.id));
    if (!play) return;
    player.innerHTML = `<iframe data-consent-src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0" title="${escHTML(v.title)}"
      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
    loadExternal(player.querySelector('iframe'));
  };
  grid.innerHTML = videos.map((v, i) => `<button type="button" class="pr2-card"${i >= first ? ' hidden' : ''} data-id="${escHTML(v.id)}">
      <span class="pr2-thumb"><img src="${ytThumb(escHTML(v.id))}" alt="" loading="lazy"><span class="pr2-mini-play"><i class="fa-solid fa-play"></i></span></span>
      <span class="pr2-meta"><span class="pr2-kind">${escHTML(v.kind)}</span><span class="pr2-when">${v.when || ''}</span></span>
      <span class="pr2-title">${escHTML(v.title)}</span>
      <span class="pr2-again"><span>Ver de nuevo <i class="fa-solid fa-arrow-right"></i></span><em>Reproduciendo</em></span>
    </button>`).join('');
  grid.querySelectorAll('.pr2-card').forEach((card, i) => card.addEventListener('click', () => {
    show(videos[i], true);
    feature.scrollIntoView({behavior: 'smooth', block: 'center'});
  }));
  show(videos[0], false);
  feature.hidden = false;
  if (more && videos.length > first) {
    more.hidden = false;
    more.addEventListener('click', () => {
      grid.querySelectorAll('.pr2-card[hidden]').forEach(c => { c.hidden = false; });
      more.hidden = true;
    });
  }
};

// los videos de danza son los enlaces de #danzaGrid; se leen aquí, antes de convertirlos en tarjetas
const DANZAS = [...document.querySelectorAll('#danzaGrid a.video-card')].map(a => ({
  id: (a.href.match(/[?&]v=([\w-]{6,})/) || [])[1],
  title: a.querySelector('.video-card-title').textContent.trim().replace(/^Danza - /, ''),
  kind: 'Danza', when: ''
})).filter(v => v.id);

// Cine (predicas.html, #cine): ventana de vidrio con buscador, filtros, mensaje principal, recientes y vistos.
// Las fotos de las tarjetas son capturas del propio culto (cuadro 3 que genera YouTube), no la portada repetida.
const cineGaleria = (cine, mensajes) => {
  const videos = [...mensajes, ...DANZAS], total = mensajes.length; // las danzas van al final y solo salen en su pestaña
  const c = n => cine.querySelector(`[data-c="${n}"]`);
  const llano = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  const vistos = () => { try { return JSON.parse(localStorage.getItem('galilea-vistos')) || []; } catch (e) { return []; } };
  const foto = (v, chica) => `<img src="https://i.ytimg.com/vi/${escHTML(v.id)}/${chica ? 'mq3' : 'hq720_3'}.jpg" data-id="${escHTML(v.id)}" alt="" loading="lazy">`;
  const corta = v => v.when.replace(/^\S+ /, '').replace(/ de (\p{L}{3})\p{L}* de /u, ' $1 ');
  const clase = v => v.kind === 'Danza' ? 'danza' : /santa cena/i.test(v.title) ? 'cena' : v.kind === 'Culto dominical' ? 'culto' : 'especial';
  const NOMBRE = {cena: 'Santa Cena', culto: 'Domingo', especial: 'Especial', danza: 'Danza'};
  let actual = 0, filtro = 'todos', todos = false;
  const riel = document.querySelectorAll('.cine-riel [data-tab]');
  const play = '<span class="cine-play" aria-hidden="true"><i class="fa-solid fa-play"></i></span>';
  const tarjeta = i => { const v = videos[i]; return `<button type="button" class="cine-card" data-i="${i}">${foto(v)}<span class="cine-card-t"><small>${NOMBRE[clase(v)]}</small><strong>${escHTML(v.title)}</strong><em>${corta(v)}</em></span>${play}</button>`; };
  const pintaLista = () => {
    const mios = vistos().map(id => videos.findIndex(v => v.id === id)).filter(i => i >= 0).slice(0, 5);
    c('titulo-lista').textContent = mios.length ? 'Vistos por ti' : 'Mensajes anteriores';
    c('lista').innerHTML = (mios.length ? mios : mensajes.map((v, i) => i).slice(5, 10)).map(i => `<button type="button" data-i="${i}">${foto(videos[i], true)}<span><strong>${escHTML(videos[i].title)}</strong><small>${corta(videos[i])}</small></span>${play}</button>`).join('');
  };
  const pintaFila = () => {
    const q = llano(cine.querySelector('.cine-buscar input').value.trim());
    const libre = !q && filtro === 'todos';
    let ids = videos.map((v, i) => i).filter(i => (filtro === 'todos' ? i < total : clase(videos[i]) === filtro) && (!q || llano(`${videos[i].title} ${videos[i].kind} ${videos[i].when}`).includes(q)));
    // sin buscar: primero los mensajes con título propio, que dicen más que "Culto dominical"
    if (libre && !todos) ids = ids.filter(i => i !== actual).sort((a, b) => (videos[a].title === 'Culto dominical' || clase(videos[a]) === 'cena') - (videos[b].title === 'Culto dominical' || clase(videos[b]) === 'cena'));
    c('titulo-fila').textContent = libre ? (todos ? 'Todos los mensajes' : 'También te puede gustar') : filtro === 'danza' ? 'Adoración en movimiento' : ids.length === 1 ? '1 mensaje' : `${ids.length} mensajes`;
    const cabe = todos || q ? ids : ids.slice(0, 4);
    c('todos').hidden = !!q || (!todos && ids.length <= 4);
    c('todos').textContent = todos ? 'Ver menos' : 'Ver todos';
    c('todos').setAttribute('aria-expanded', todos);
    c('fila').innerHTML = cabe.map(tarjeta).join('') || '<p class="cine-nada">No encontramos ese mensaje. Prueba con otra palabra.</p>';
  };
  const muestra = (i, ver) => {
    actual = i;
    const v = videos[i], url = `https://www.youtube.com/watch?v=${v.id}`;
    const f = c('foto');
    f.dataset.id = v.id; f.src = `https://i.ytimg.com/vi/${v.id}/hq720_3.jpg`;
    const danza = i >= total;
    c('aviso').textContent = v.badge || (danza ? 'Ministerio de danza' : 'Culto completo');
    c('frase').textContent = danza ? 'Adoración en movimiento de nuestro ministerio de danza.' : 'Vuelve a ver la alabanza y la Palabra completas, cuando y donde quieras.';
    c('fecha').hidden = danza;
    c('tipo').textContent = NOMBRE[clase(v)];
    c('fecha').textContent = v.when;
    c('titulo').textContent = v.title;
    c('yt').href = url;
    c('wa').href = `https://wa.me/?text=${encodeURIComponent(`Mira ${danza ? 'esta danza' : 'este mensaje'} de Iglesia Galilea: ${v.title} ${url}`)}`;
    c('ant').disabled = i === 0 || i === total; c('sig').disabled = i === total - 1 || i === videos.length - 1;
    const caja = c('video');
    caja.hidden = !ver; caja.innerHTML = '';
    c('hero').classList.toggle('viendo', !!ver);
    if (ver) {
      caja.innerHTML = `<iframe data-consent-src="https://www.youtube-nocookie.com/embed/${v.id}?autoplay=1&rel=0" title="${escHTML(v.title)}"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" allowfullscreen></iframe>`;
      loadExternal(caja.querySelector('iframe'));
      try { localStorage.setItem('galilea-vistos', JSON.stringify([v.id, ...vistos().filter(x => x !== v.id)].slice(0, 8))); } catch (e) {}
      pintaLista();
      const r = c('hero').getBoundingClientRect();
      if (r.top < 80 || r.bottom > window.innerHeight) c('hero').scrollIntoView({behavior: 'smooth', block: 'center'});
    }
    pintaFila();
  };
  // si YouTube no tiene la captura, se usa la portada del video
  cine.addEventListener('error', e => { const m = e.target; if (m.dataset && m.dataset.id && !m.src.includes('hqdefault')) m.src = ytThumb(m.dataset.id); }, true);
  cine.addEventListener('click', e => { const b = e.target.closest('[data-i]'); if (b) muestra(+b.dataset.i, true); });
  c('ver').addEventListener('click', () => muestra(actual, true));
  c('ant').addEventListener('click', () => muestra(actual - 1));
  c('sig').addEventListener('click', () => muestra(actual + 1));
  c('todos').addEventListener('click', () => { todos = !todos; pintaFila(); });
  cine.querySelector('.cine-buscar input').addEventListener('input', pintaFila);
  cine.querySelectorAll('[data-f]').forEach(b => b.addEventListener('click', () => {
    filtro = b.dataset.f; todos = false;
    cine.querySelectorAll('[data-f]').forEach(x => x.setAttribute('aria-pressed', x === b));
    riel.forEach(a => a.classList.toggle('on', a.dataset.tab === (filtro === 'danza' ? 'danza' : 'todos')));
    // al entrar o salir de Danza cambia también el video grande
    if ((filtro === 'danza') !== (actual >= total)) muestra(filtro === 'danza' ? total : 0); else pintaFila();
  }));
  riel.forEach(a => a.addEventListener('click', e => { e.preventDefault(); cine.querySelector(`[data-f="${a.dataset.tab}"]`).click(); }));
  c('recientes').innerHTML = videos.slice(0, 5).map((v, i) => `<button type="button" data-i="${i}">${foto(v)}<span><strong>${escHTML(v.title)}</strong><small>${corta(v)}</small></span>${play}</button>`).join('');
  pintaLista();
  muestra(0);
  cine.hidden = false;
};

const sermonFeature = document.getElementById('sermonFeature');
const cineEl = document.getElementById('cine');
if (sermonFeature || cineEl) {
  // "🔴 ¡ESTAMOS EN VIVO! - CULTO DOMINICAL - SANTA CENA🔴" -> {title: 'Santa Cena', kind: 'Culto dominical'}
  const KEEP_CAPS = /(^|[^\p{L}])(dios|jesús|jesucristo|cristo|señor|espíritu santo|santa cena|jericó|galilea)(?=[^\p{L}]|$)/giu;
  const tidy = text => {
    if (text !== text.toUpperCase()) return text;
    const t = text.toLowerCase().replace(KEEP_CAPS, (m, pre, w) => pre + w.replace(/(^|\s)\p{L}/gu, c => c.toUpperCase()));
    return t.replace(/^([¡¿"«]*)(\p{L})/u, (m, p, c) => p + c.toUpperCase());
  };
  const parse = raw => {
    const parts = raw.replace(/\p{Extended_Pictographic}|️/gu, '').replace(/ò/g, 'ó').replace(/Ò/g, 'Ó').split(/\s+[-|–]\s+/).map(s => s.trim()).filter(Boolean);
    let kind = '';
    const rest = parts.filter(p => {
      if (/^¡?\s*(estamos\s+)?en vivo\s*!?$/i.test(p)) return false;
      if (/^culto dominical$/i.test(p)) { kind = 'Culto dominical'; return false; }
      return true;
    });
    return {title: tidy(rest.join(' · ')) || kind || 'Culto en vivo', kind: kind || 'Mensaje'};
  };
  // the video is published right after the service (often in the early hours of Monday, Ecuador time),
  // so a Sunday/Monday date is shown as that Sunday's service
  const when = iso => {
    const d = new Date(new Date(iso).getTime() + LIVE_OFFSET);
    if (d.getUTCDay() === 1) d.setUTCDate(d.getUTCDate() - 1);
    return `${galleryDays[d.getUTCDay()]} ${d.getUTCDate()} de ${galleryMonths[d.getUTCMonth()]} de ${d.getUTCFullYear()}`;
  };
  fetch(`data/predicas.json?v=${Math.floor(Date.now() / 6e5)}`)
    .then(r => r.ok ? r.json() : Promise.reject(r.status))
    .then(list => {
      const videos = list.filter(v => v && v.id).slice(0, Number(sermonFeature && sermonFeature.dataset.max) || 99).map(v => ({id: v.id, ...parse(v.title), when: when(v.published)}));
      if (!videos.length) return;
      // the newest video during service hours is the live itself
      const now = Date.now();
      const liveNow = now >= nextServiceStart(now) && now - new Date(list[0].published) < LIVE_DURATION + 3 * 3600e3;
      videos[0].badge = liveNow ? 'En vivo ahora' : 'Último culto';
      if (cineEl) cineGaleria(cineEl, videos);
      else videoGallery(sermonFeature, document.getElementById('sermonGrid'), document.getElementById('sermonMore'), videos);
    })
    .catch(() => { /* without the list, the "Ver todos los cultos" button still links to the channel */ });
}

// Podcast (podcast.html): episodios de data/podcast.json; con la lista vacía se queda el aviso "en camino"
const podcastLista = document.getElementById('podcastLista');
if (podcastLista) {
  fetch(`data/podcast.json?v=${Math.floor(Date.now() / 6e5)}`).then(r => r.ok ? r.json() : []).then(list => {
    const eps = list.filter(e => e && /^[\w-]{11}$/.test(e.id));
    if (!eps.length) return;
    podcastLista.innerHTML = eps.map(e => `<article class="pd-ep"><div class="pd-video"><iframe data-consent-src="https://www.youtube-nocookie.com/embed/${e.id}?rel=0" title="${escHTML(e.title)}" allow="encrypted-media; picture-in-picture" allowfullscreen></iframe></div><h3>${escHTML(e.title)}</h3></article>`).join('');
    podcastLista.hidden = false;
    document.getElementById('podcastPronto').hidden = true;
    podcastLista.querySelectorAll('iframe').forEach(loadExternal);
  }).catch(() => {});
}

// Reels de Facebook (index.html, nosotros.html): [data-reel="ID"] abre el video en una ventana, con permiso de contenido externo
const reelBtns = document.querySelectorAll('[data-reel]');
if (reelBtns.length) {
  const dlg = document.createElement('dialog');
  dlg.className = 'reel-dlg';
  dlg.setAttribute('aria-label', 'Video de Facebook');
  document.body.appendChild(dlg);
  dlg.addEventListener('click', e => { if (e.target === dlg || e.target.closest('[data-cerrar]')) dlg.close(); });
  dlg.addEventListener('close', () => { dlg.innerHTML = ''; });
  reelBtns.forEach(btn => btn.addEventListener('click', () => {
    const url = `https://www.facebook.com/reel/${btn.dataset.reel}/`;
    dlg.innerHTML = `<button type="button" class="reel-x" data-cerrar aria-label="Cerrar"><i class="fa-solid fa-xmark"></i></button>
      <div class="reel-marco"><iframe data-consent-src="https://www.facebook.com/plugins/video.php?href=${encodeURIComponent(url)}&show_text=false&autoplay=true&width=__W__&height=__H__" title="${escHTML(btn.dataset.titulo || 'Reel de Iglesia Galilea')}" allow="autoplay; clipboard-write; encrypted-media; picture-in-picture; web-share" allowfullscreen></iframe></div>
      <a class="reel-fb" href="${url}" target="_blank" rel="noopener"><i class="fa-brands fa-facebook"></i> Ver en Facebook</a>`;
    dlg.showModal();
    // Facebook dibuja el video al tamaño que se le pide: se le pasa el del marco
    const marco = dlg.querySelector('.reel-marco'), f = marco.firstElementChild;
    f.dataset.consentSrc = f.dataset.consentSrc.replace('__W__', marco.clientWidth).replace('__H__', marco.clientHeight);
    loadExternal(f);
  }));
}

const danzaFeature = document.getElementById('danzaFeature');
if (danzaFeature) {
  const grid = document.getElementById('danzaGrid');
  if (DANZAS.length) videoGallery(danzaFeature, grid, document.getElementById('danzaMore'), DANZAS);
}

// Próximo culto (ubicacion.html): "Hoy", "Mañana" o "En 4 días"
const proximo = document.querySelector('[data-proximo-culto]');
if (proximo) {
  const dia = t => Math.floor((t + LIVE_OFFSET) / 864e5);
  const n = dia(nextServiceStart(Date.now())) - dia(Date.now());
  proximo.textContent = n <= 0 ? 'Es hoy' : n === 1 ? 'Es mañana' : `En ${n} días`;
}

// Home "Destacados" (index.html): hide highlights whose date has passed, keep only the next featured event,
// tick off finished sermons in the series list, and show a compact countdown to Sunday's live service.
const highlights = document.getElementById('destacados');
if (highlights) {
  const now = new Date();
  highlights.querySelectorAll('[data-fin]').forEach(el => {
    if (new Date(el.dataset.fin) >= now) return;
    if (el.matches('.hl-card')) el.remove(); else el.classList.add('done');
  });
  highlights.querySelectorAll('.hl-event').forEach((card, i) => { if (i > 0) card.remove(); });
  const mini = highlights.querySelector('[data-live-mini]');
  if (mini) {
    const update = () => {
      const t = Date.now(), start = nextServiceStart(t);
      const card = mini.closest('.hl-card'), info = liveInfo(start);
      card.querySelector('[data-live-title]').textContent = info.title;
      if (info.img) card.querySelector('.hl-bg').style.background = `url('${info.img}') center 78% / cover`;
      card.querySelector('[data-live-sub]').textContent = info.special ? `${info.when} por YouTube` : 'Cada domingo · 10:00 AM por YouTube';
      if (t >= start) {
        card.classList.add('is-live');
        mini.innerHTML = '<span class="live-dot"></span> <strong>¡En vivo ahora!</strong>';
        return;
      }
      card.classList.remove('is-live');
      const min = Math.floor((start - t) / 60000);
      const d = Math.floor(min / 1440), h = Math.floor(min % 1440 / 60), m = min % 60;
      mini.innerHTML = `Faltan <strong>${d ? d + 'd ' : ''}${h}h ${String(m).padStart(2, '0')}m</strong>`;
    };
    update();
    setInterval(update, 30000);
  }
  if (!highlights.querySelector('.hl-card')) highlights.remove();
}

// Photo wall (only present on index.html) - each row is duplicated so its endless slide is seamless.
// The copies are hidden from screen readers and the keyboard; clicking any photo opens it full screen
// (the lightbox code below binds every [data-ad-open], copies included, so this must run first).
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
  document.querySelectorAll('.pw-track').forEach(track => {
    [...track.children].forEach(card => {
      const clone = card.cloneNode(true);
      clone.setAttribute('aria-hidden', 'true');
      clone.tabIndex = -1;
      track.appendChild(clone);
    });
  });
}

// Contact form (contacto.html) - opens WhatsApp with the message already written.
// Nothing is stored on the web: the person still has to press send in WhatsApp.
const CONTACT_WHATSAPP = '593959009768';

const contactForm = document.getElementById('contactForm');
if (contactForm) {
  const statusEl = document.getElementById('contactFormStatus');
  const t = { hello: 'Hola, escribo desde la página web de Galilea.', nombre: 'Nombre', correo: 'Correo', telefono: 'Teléfono', motivo: 'Motivo', mensaje: 'Mensaje', done: 'Tu mensaje está listo en WhatsApp: solo falta que presiones enviar. ', link: '¿No se abrió? Toca aquí.' };
  contactForm.addEventListener('submit', function(e){
    e.preventDefault();
    const val = name => contactForm.elements[name].value.trim();
    const lines = [t.hello, '', `*${t.nombre}:* ${val('nombre')}`, `*${t.correo}:* ${val('correo')}`];
    if (val('telefono')) lines.push(`*${t.telefono}:* ${val('telefono')}`);
    lines.push(`*${t.motivo}:* ${contactForm.elements.motivo.selectedOptions[0].text}`, '', `*${t.mensaje}:*`, val('mensaje'));
    const url = `https://wa.me/${CONTACT_WHATSAPP}?text=${encodeURIComponent(lines.join('\n'))}`;
    // the form is not cleared: if WhatsApp does not open, the person keeps what they wrote
    if (statusEl) {
      const a = document.createElement('a');
      a.href = url; a.target = '_blank'; a.rel = 'noopener'; a.textContent = t.link;
      a.style.textDecoration = 'underline';
      statusEl.setAttribute('role', 'status');
      statusEl.replaceChildren(t.done, a);
    }
    const w = window.open(url, '_blank');
    if (w) w.opener = null; else window.location.href = url;
  });
}

// Newsletter form (present on every page) - demo submit
const newsletterForm = document.getElementById('newsletterForm');
if (newsletterForm) {
  newsletterForm.addEventListener('submit', function(e){
    e.preventDefault();
    alert('¡Gracias por suscribirte a nuestro boletín!');
    this.reset();
  });
}

// Copy buttons (ofrendas.html bank details) - <button class="copy-btn" data-copy="text">
document.querySelectorAll('.copy-btn[data-copy]').forEach(btn => {
  const original = btn.innerHTML;
  btn.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(btn.dataset.copy);
      btn.classList.add('copied');
      btn.innerHTML = '<i class="fa-solid fa-check"></i> Copiado';
      setTimeout(() => { btn.classList.remove('copied'); btn.innerHTML = original; }, 2000);
    } catch (e) { /* clipboard blocked: the number stays visible to copy by hand */ }
  });
});

// Announcement posters (eventos.html, index.html). Each [data-ad-reel] drops the posters whose data-fin has passed;
// on Eventos the next one moves up into the big featured slot (data-feature), on the home page only the next
// data-limit stay. A section with no posters left disappears. The arrows scroll the reel.
document.querySelectorAll('[data-ad-reel]').forEach(reel => {
  const now = new Date();
  reel.querySelectorAll('.ad-card[data-fin]').forEach(card => {
    if (new Date(card.dataset.fin) < now) card.remove();
  });
  const feature = reel.dataset.feature && document.getElementById(reel.dataset.feature);
  const first = reel.querySelector('.ad-card[data-fin]');
  if (feature && first) {
    first.classList.add('is-featured');
    feature.appendChild(first);
  }
  if (reel.dataset.limit) {
    [...reel.querySelectorAll('.ad-card')].slice(Number(reel.dataset.limit)).forEach(card => card.remove());
  }
  const wrap = reel.closest('.ad-reel-wrap');
  if (!reel.querySelector('.ad-card')) { wrap.remove(); return; }
  const buttons = wrap.querySelectorAll('.reel-btn');
  const update = () => {
    const max = reel.scrollWidth - reel.clientWidth - 2;
    buttons.forEach(b => { b.disabled = b.dataset.dir === '-1' ? reel.scrollLeft <= 2 : reel.scrollLeft >= max; });
    wrap.classList.toggle('no-arrows', max <= 0);
  };
  buttons.forEach(b => b.addEventListener('click', () => reel.scrollBy({left: Number(b.dataset.dir) * reel.clientWidth * 0.85, behavior: 'smooth'})));
  reel.addEventListener('scroll', update, {passive: true});
  window.addEventListener('resize', update);
  update();
});
document.querySelectorAll('section.ads').forEach(section => { if (!section.querySelector('.ad-card')) section.remove(); });
// Long photo galleries ([data-gallery-more]) show the first 8 photos and a "Ver más fotos" button for the rest.
// The hidden photos are lazy, so they only download once the visitor opens the gallery.
document.querySelectorAll('[data-gallery-more]').forEach(gallery => {
  const extra = gallery.children.length - 8;
  if (extra <= 0) return;
  gallery.classList.add('gal-collapsed');
  const more = document.createElement('button');
  more.type = 'button';
  more.className = 'gal-more';
  more.setAttribute('aria-expanded', 'false');
  const label = () => {
    const open = !gallery.classList.contains('gal-collapsed');
    more.setAttribute('aria-expanded', String(open));
    more.innerHTML = open ? '<i class="fa-solid fa-chevron-up"></i> Ver menos'
      : `<i class="fa-solid fa-images"></i> Ver más fotos <span>(${extra})</span>`;
  };
  label();
  gallery.after(more);
  more.addEventListener('click', () => {
    gallery.classList.toggle('gal-collapsed');
    label();
    if (gallery.classList.contains('gal-collapsed')) gallery.scrollIntoView({behavior: 'smooth', block: 'start'});
  });
});

// any [data-ad-open] button (posters, past-event photos) opens its image full screen
const adBox = document.getElementById('adLightbox');
if (adBox) {
  const boxImg = adBox.querySelector('img');
  const close = () => { adBox.hidden = true; document.body.style.overflow = ''; };
  document.querySelectorAll('[data-ad-open]').forEach(btn => btn.addEventListener('click', () => {
    const img = btn.querySelector('img');
    boxImg.src = btn.dataset.full || img.src; // data-full: larger copy for the full-screen view
    boxImg.alt = img.alt;
    adBox.hidden = false;
    document.body.style.overflow = 'hidden';
  }));
  adBox.addEventListener('click', close);
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && !adBox.hidden) close(); });
}


// Text animations: headings enter word by word (blur + rise), eyebrows "decode"
// from random characters, and the home-page stats count up. Everything starts when the element scrolls
// into view and is skipped entirely when the visitor prefers reduced motion.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  // wrap every word of el (including words inside <em>/<span>) in .tw > .tw-i, keeping spaces as text
  let wordIndex = 0;
  const splitWords = (node) => {
    [...node.childNodes].forEach(child => {
      if (child.nodeType === Node.ELEMENT_NODE) { splitWords(child); return; }
      if (child.nodeType !== Node.TEXT_NODE || !child.textContent.trim()) return;
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        // custom tags so existing rules like `.section-title span` do not style every word
        const outer = document.createElement('tw-w');
        outer.className = 'tw';
        const inner = document.createElement('tw-l');
        inner.className = 'tw-i';
        inner.style.setProperty('--i', wordIndex++);
        inner.textContent = part;
        outer.appendChild(inner);
        frag.appendChild(outer);
      });
      child.replaceWith(frag);
    });
  };

  const GLYPHS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789#%&*+<>/';
  const scramble = (el) => {
    const textNode = [...el.childNodes].reverse().find(n => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
    if (!textNode) return;
    const final = textNode.textContent;
    const start = performance.now();
    const duration = 900;
    const frame = (now) => {
      const progress = Math.min((now - start) / duration, 1);
      const settled = Math.floor(progress * final.length);
      textNode.textContent = [...final].map((ch, i) =>
        i < settled || ch === ' ' ? ch : GLYPHS[Math.floor(Math.random() * GLYPHS.length)]).join('');
      if (progress < 1) requestAnimationFrame(frame); else textNode.textContent = final;
    };
    requestAnimationFrame(frame);
  };

  const countUp = (el) => {
    const match = el.textContent.trim().match(/^(\D*)([\d,]+)(\D*)$/);
    if (!match) return;
    const target = Number(match[2].replace(/,/g, ''));
    const start = performance.now();
    const duration = 1600;
    const frame = (now) => {
      const t = Math.min((now - start) / duration, 1);
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      el.textContent = match[1] + Math.round(target * eased).toLocaleString('en-US') + match[3];
      if (t < 1) requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
  };

  const textObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      textObserver.unobserve(el);
      if (el.classList.contains('tw-host')) el.classList.add('tw-go');
      else if (el.classList.contains('eyebrow')) { el.classList.add('tw-go'); scramble(el); }
      else countUp(el);
    });
  }, {threshold: 0.3});

  // while the home intro is playing, the hero text waits so it animates in as the intro opens
  const introWait = document.documentElement.classList.contains('intro-on');
  const watch = (el) => {
    if (introWait && el.closest('.hero')) {
      document.addEventListener('galilea:intro-open', () => setTimeout(() => textObserver.observe(el), 250), {once: true});
    } else textObserver.observe(el);
  };
  document.querySelectorAll('.hero h1, .page-banner h1, .section-title, .cta-strip h2').forEach(el => {
    wordIndex = 0;
    splitWords(el);
    el.classList.add('tw-host');
    watch(el);
  });
  document.querySelectorAll('.eyebrow').forEach(el => {
    el.setAttribute('aria-label', el.textContent.trim());
    el.classList.add('tw-eyebrow');
    watch(el);
  });
  document.querySelectorAll('.hero-stats h3').forEach(el => watch(el));
}


// Scroll reveal: every content block below the hero that isn't already a .reveal fades/rises in as it scrolls
// into view (siblings staggered). Carousels, maps and sliders are left alone because they move on their own.
// The classes are removed once the entrance ends so the elements' own hover transforms keep working.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const BLOCKS = 'p, h2, h3, h4, img, figure, iframe, form, ul, ol, table, blockquote, .btn, .faq-item, ' +
    '[class*="card"], [class*="-item"], .countdown, .sermon-links, .cells-legend, .give-steps, .give-receipt';
  const SKIP = '.reveal, .hero, .page-banner, .testi-track, .photo-wall, .cm-fly, .reel-row, .video-row, .hero-slides, ' +
    '.cells-map, .leaflet-container, .ag, .pp-modal, .ad-lightbox, .tw-host, .eyebrow';
  const candidates = [...document.querySelectorAll('section, footer')]
    .flatMap(area => [...area.querySelectorAll(BLOCKS)])
    .filter(el => !el.closest(SKIP));
  // keep only the outermost block, so a card animates as one piece instead of each line inside it
  const blocks = candidates.filter(el => !candidates.some(other => other !== el && other.contains(el)));
  const srObserver = new IntersectionObserver((entries) => {
    entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      const el = entry.target;
      srObserver.unobserve(el);
      el.classList.add('sr-in');
      const delay = parseInt(el.style.getPropertyValue('--sr-d')) || 0;
      setTimeout(() => { el.classList.remove('sr', 'sr-in', 'sr-3d'); el.style.removeProperty('--sr-d'); }, delay + 1050);
    });
  }, {threshold: 0.12, rootMargin: '0px 0px -40px 0px'});
  const seen = new Map();
  // existing .reveal blocks get the same sibling stagger; the delay is dropped after the entrance so hovers stay instant
  document.querySelectorAll('.reveal:not(.visible)').forEach(el => {
    const n = seen.get(el.parentElement) || 0;
    seen.set(el.parentElement, n + 1);
    if (!n) return;
    el.style.setProperty('--sr-d', Math.min(n, 6) * 90 + 'ms');
    el.addEventListener('transitionend', () => el.style.removeProperty('--sr-d'), {once: true});
  });
  blocks.forEach(el => {
    const n = seen.get(el.parentElement) || 0;
    seen.set(el.parentElement, n + 1);
    el.style.setProperty('--sr-d', Math.min(n, 6) * 90 + 'ms');
    el.classList.add('sr');
    // cards tip forward in 3D as they arrive, like panels sliding up into place
    if (el.matches('[class*="card"]')) el.classList.add('sr-3d');
    srObserver.observe(el);
  });
}


// 3D globe (ubicacion.html): satellite Earth that spins slowly until touched, a pulsing pin on the church,
// and a button that flies from space down to Milagro and back. Built only when it scrolls into view;
// without WebGL/MapLibre it falls back to the Google Maps embed in data-fallback.
const globeEl = document.getElementById('churchGlobe');
if (globeEl) {
  const church = [Number(globeEl.dataset.lng), Number(globeEl.dataset.lat)];
  const card = globeEl.closest('.globe-card');
  const focusBtn = document.getElementById('globeFocus');
  const hasWebGL = supportsWebGL();
  const fallback = () => {
    card.classList.add('globe-fallback');
    card.innerHTML = `<iframe title="Mapa Iglesia Cuadrangular Galilea - Sede Principal" src="${globeEl.dataset.fallback}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
  };
  const planetZoom = () => planetZoomFor(globeEl);

  const build = () => {
    if (!window.maplibregl || !hasWebGL) { fallback(); return; }
    const map = new maplibregl.Map({
      container: globeEl,
      style: {
        version: 8,
        projection: {type: 'globe'},
        sources: {
          sat: SATELLITE_SOURCE
        },
        layers: [{id: 'sat', type: 'raster', source: 'sat'}],
        sky: {'atmosphere-blend': ['interpolate', ['linear'], ['zoom'], 0, 1, 5, 1, 8, 0]}
      },
      center: [church[0] + 40, church[1] + 8],
      zoom: planetZoom(),
      minZoom: -1,
      maxZoom: 16,
      scrollZoom: false,
      attributionControl: {compact: true}
    });
    map.addControl(new maplibregl.NavigationControl({showCompass: true, visualizePitch: true}), 'top-right');

    const pin = document.createElement('div');
    pin.className = 'globe-pin';
    pin.innerHTML = '<span class="globe-pin-dot"><i class="fa-solid fa-cross"></i></span><span class="globe-pin-label">Iglesia Galilea<small>Milagro, Ecuador</small></span>';
    new maplibregl.Marker({element: pin, anchor: 'bottom'}).setLngLat(church).addTo(map);

    // slow spin while nobody is touching the globe
    let spinning = true;
    let focused = false;
    const spin = () => {
      if (!spinning || map.isMoving() || map.getZoom() > 3) return;
      const c = map.getCenter();
      map.easeTo({center: [c.lng - 6, c.lat], duration: 1000, easing: t => t});
    };
    map.on('moveend', spin);
    map.on('load', () => {
      card.classList.add('globe-ready');
      // credits start folded behind the (i) button so they don't sit under the fly button
      globeEl.querySelector('.maplibregl-ctrl-attrib')?.classList.remove('maplibregl-compact-show');
      spin();
    });
    const stopSpin = () => { spinning = false; card.classList.add('globe-touched'); };
    ['mousedown', 'touchstart', 'wheel'].forEach(ev => globeEl.addEventListener(ev, stopSpin, {passive: true}));

    const label = focusBtn.querySelector('span');
    const icon = focusBtn.querySelector('i');
    focusBtn.addEventListener('click', () => {
      stopSpin();
      focused = !focused;
      if (focused) {
        map.flyTo({center: church, zoom: 13.5, pitch: 50, bearing: -25, duration: 5200, curve: 1.6, essential: true});
        label.textContent = 'Ver el planeta';
        icon.className = 'fa-solid fa-earth-americas';
      } else {
        map.flyTo({center: [church[0] + 40, church[1] + 8], zoom: planetZoom(), pitch: 0, bearing: 0, duration: 4200, essential: true});
        label.textContent = 'Acercar a la iglesia';
        icon.className = 'fa-solid fa-location-crosshairs';
        spinning = true;
      }
    });
  };

  const globeObserver = new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) return;
    globeObserver.disconnect();
    traeMapa().then(build);
  }, {rootMargin: '200px'});
  globeObserver.observe(globeEl);
}


// Living icons: every icon pops in when it scrolls into view and, when its card/button is hovered or tapped,
// plays a motion that matches what it shows (heart beats, clock spins, pin drops, plane flies...).
// Icons that already move on their own (FAQ plus, dropdown chevron, scroll cue, loaders) are left alone.
if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches && 'IntersectionObserver' in window) {
  const ICON_MOTION = {
    heart: 'beat', 'heart-crack': 'beat', 'heart-circle-check': 'beat', 'hand-holding-heart': 'lift', 'hands-praying': 'lift',
    'hands-holding-child': 'lift', clock: 'spin', 'earth-americas': 'spin', compass: 'spin', sun: 'spin', star: 'spin',
    'location-dot': 'drop', 'map-location-dot': 'drop', 'location-crosshairs': 'pop', 'diamond-turn-right': 'nudge',
    'arrow-right': 'nudge', 'chevron-right': 'nudge', 'arrow-up-right-from-square': 'fly', 'paper-plane': 'fly', dove: 'fly',
    play: 'pulse', 'tower-broadcast': 'pulse', 'microphone-lines': 'pulse', youtube: 'pulse', fire: 'flicker',
    whatsapp: 'ring', phone: 'ring', bell: 'ring', envelope: 'ring', 'envelope-open-text': 'ring', comment: 'ring', tiktok: 'ring',
    music: 'ring', cross: 'glow', church: 'glow', crown: 'glow', 'book-bible': 'glow', bullseye: 'glow', seedling: 'grow',
    'calendar-day': 'flip', 'calendar-days': 'flip', 'calendar-week': 'flip', 'calendar-check': 'flip', 'credit-card': 'flip',
    'building-columns': 'flip', language: 'flip', 'masks-theater': 'flip', water: 'wave', gift: 'ring', utensils: 'ring'
  };
  const SKIP_ICON = '.faq-q i, .dropdown-toggle i, .scroll-cue i, .fa-spin, .fa-circle-notch, .globe-hint i, .hl-cta i, ' +
    '.service-card-link i, .hero-slides i, .leaflet-container i, .maplibregl-map i, .verse-track i, .tw-host i, .hero-badge i';
  const icons = [...document.querySelectorAll('section i[class*="fa-"], footer i[class*="fa-"]')]
    .filter(icon => !icon.matches(SKIP_ICON));
  const play = (icon) => {
    icon.classList.remove('ico-play');
    void icon.offsetWidth; // restart the animation if it is already playing
    icon.classList.add('ico-play');
  };
  const iconObserver = new IntersectionObserver((list) => {
    list.forEach(entry => {
      if (!entry.isIntersecting) return;
      iconObserver.unobserve(entry.target);
      entry.target.classList.add('ico-in');
    });
  }, {threshold: 0.6});
  icons.forEach(icon => {
    const name = [...icon.classList].find(c => c.startsWith('fa-') && ICON_MOTION[c.slice(3)]);
    icon.classList.add('ico');
    icon.dataset.motion = name ? ICON_MOTION[name.slice(3)] : 'hop';
    icon.addEventListener('animationend', () => icon.classList.remove('ico-play', 'ico-in'));
    const trigger = icon.closest('a, button, [class*="card"], [class*="-item"], .give-method, .value-item, li') || icon.parentElement;
    trigger.addEventListener('pointerenter', () => play(icon));
    trigger.addEventListener('touchstart', () => play(icon), {passive: true});
    iconObserver.observe(icon);
  });
}


// Legal pages: highlight the table-of-contents entry of the section being read
const legalToc = document.querySelector('.legal-toc');
if (legalToc && 'IntersectionObserver' in window) {
  const links = new Map([...legalToc.querySelectorAll('a')].map(a => [a.getAttribute('href').slice(1), a]));
  const tocObserver = new IntersectionObserver((list) => {
    list.forEach(entry => {
      if (!entry.isIntersecting) return;
      links.forEach(a => a.classList.remove('active'));
      const a = links.get(entry.target.id);
      if (!a) return;
      a.classList.add('active');
      // on phones the index is a horizontal row: slide it (not the page) so the active entry stays visible
      const row = a.closest('ol');
      if (row.scrollWidth > row.clientWidth) row.scrollTo({left: a.offsetLeft - row.clientWidth / 2 + a.offsetWidth / 2, behavior: 'smooth'});
    });
  }, {rootMargin: '-35% 0px -60% 0px'});
  document.querySelectorAll('.legal-sec').forEach(sec => tocObserver.observe(sec));
}


// Online giving checkout (ofrendas.html): the 3D card and the summary show the chosen type and amount live,
// the card tilts toward the pointer and flips when tapped. Only a preview: the card data itself is typed in
// PayPhone's own secure box (js/payphone.js).
const coGive = document.getElementById('ppGive');
const coCard = document.getElementById('coCard');
if (coGive && coCard) {
  const custom = document.getElementById('ppCustomInput');
  const slot = coCard.closest('.co-card-slot');
  const THEMES = {Ofrenda: 'ofrenda', Diezmo: 'diezmo', Misiones: 'misiones'};
  const render = () => {
    const tipo = coGive.querySelector('input[name="ppTipo"]:checked').value;
    const pick = coGive.querySelector('input[name="ppMonto"]:checked').value;
    const usd = pick === 'otro' ? parseFloat(custom.value) : Number(pick);
    const valid = usd >= 1 && usd <= 1000;
    const money = valid ? '$ ' + usd.toFixed(2) : '$ —';
    coGive.querySelectorAll('[data-co="tipo"]').forEach(el => { el.textContent = tipo; });
    coGive.querySelectorAll('[data-co="monto"]').forEach(el => { el.textContent = money; });
    slot.dataset.theme = THEMES[tipo] || 'ofrenda';
    const step2 = coGive.querySelector('.co-steps [data-step="2"]');
    const step3 = coGive.querySelector('.co-steps [data-step="3"]');
    step2.classList.toggle('is-done', valid);
    step2.classList.toggle('is-current', !valid);
    step3.classList.toggle('is-current', valid);
    coCard.classList.remove('co-bump');
    void coCard.offsetWidth;
    coCard.classList.add('co-bump');
  };
  coGive.addEventListener('change', render);
  custom.addEventListener('input', render);
  render();
  coCard.addEventListener('click', () => coCard.classList.toggle('is-flipped'));
  if (window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    const visual = coCard.closest('.co-visual');
    visual.addEventListener('pointermove', (e) => {
      const r = slot.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width - 0.5;
      const y = (e.clientY - r.top) / r.height - 0.5;
      slot.style.setProperty('--ry', (x * 18).toFixed(2) + 'deg');
      slot.style.setProperty('--rx', (-y * 14).toFixed(2) + 'deg');
      slot.style.setProperty('--gx', ((x + 0.5) * 100).toFixed(1) + '%');
      slot.style.setProperty('--gy', ((y + 0.5) * 100).toFixed(1) + '%');
    });
    visual.addEventListener('pointerleave', () => {
      ['--rx', '--ry', '--gx', '--gy'].forEach(v => slot.style.removeProperty(v));
    });
  }
}


// Misiones page: the "Ora / Ve / Da" steps rotate on their own (or on tap) and the counter [ 01 / 03 ] follows.
const misSteps = document.getElementById('misSteps');
if (misSteps) {
  const steps = [...misSteps.querySelectorAll('.mis-step')];
  const label = misSteps.querySelector('[data-mis-step]');
  let i = 0, timer = 0;
  const show = (n) => {
    i = n;
    steps.forEach((st, k) => st.classList.toggle('is-active', k === n));
    label.textContent = steps[n].dataset.step;
  };
  const auto = () => { clearInterval(timer); timer = setInterval(() => show((i + 1) % steps.length), 4500); };
  steps.forEach((st, k) => st.addEventListener('click', () => { show(k); auto(); }));
  if (!window.matchMedia('(prefers-reduced-motion: reduce)').matches) auto();
}


// Jóvenes page: the big statement lines reveal when they scroll into view, and the floating photo drifts
// with the pointer.
const yvStatement = document.getElementById('yvStatement');
if (yvStatement) {
  if ('IntersectionObserver' in window) {
    const yvObserver = new IntersectionObserver((list) => {
      if (!list[0].isIntersecting) return;
      yvStatement.classList.add('is-in');
      yvObserver.disconnect();
    }, {threshold: 0.3});
    yvObserver.observe(yvStatement);
  } else {
    yvStatement.classList.add('is-in');
  }
  const float = yvStatement.querySelector('.yv-float');
  if (float && window.matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    yvStatement.addEventListener('pointermove', (e) => {
      const r = yvStatement.getBoundingClientRect();
      float.style.setProperty('--fx', ((e.clientX - r.left) / r.width - 0.5) * 80 + 'px');
      float.style.setProperty('--fy', ((e.clientY - r.top) / r.height - 0.5) * 60 + 'px');
    });
  }
}

// ===== EFECTOS DE MOVIMIENTO (intro, cursor, fotos que vuelan, muro de fotos, texto que se ilumina) =====
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const docEl = document.documentElement;
// one rAF-throttled scroll loop shared by every scroll-driven effect below
const scrollJobs = [];
let scrollQueued = false;
const runScrollJobs = () => { scrollQueued = false; scrollJobs.forEach(job => job()); };
window.addEventListener('scroll', () => {
  if (!scrollQueued) { scrollQueued = true; requestAnimationFrame(runScrollJobs); }
}, {passive: true});
window.addEventListener('resize', runScrollJobs);
const clamp01 = (n) => Math.min(Math.max(n, 0), 1);

// The home intro (logo + "Ingresar" button) lives in js/intro.js; it fires 'galilea:intro-open' when the visitor enters.

// Home hero: while scrolling down, the text drifts up and fades and the photos zoom in slightly
const heroEl = document.querySelector('.hero');
if (heroEl && !reduceMotion) {
  const heroJob = () => {
    if (window.scrollY > heroEl.offsetHeight * 1.2) return;
    heroEl.style.setProperty('--hp', clamp01(window.scrollY / heroEl.offsetHeight).toFixed(3));
  };
  scrollJobs.push(heroJob);
  heroJob();
}

// Home hero extras: floating glass cards (next live service with a ticking countdown + "una familia te espera"),
// the cover-photo counter (01 / 14 with a filling bar) and depth that follows the mouse.
if (heroEl) {
  const pad2 = (n) => String(n).padStart(2, '0');
  // the cards slide in with the title: right away, or when the visitor enters through the home intro
  const floatBox = heroEl.querySelector('.hero-float');
  if (floatBox) {
    const showFloat = () => setTimeout(() => floatBox.classList.add('hf-ready'), 700);
    if (docEl.classList.contains('intro-on')) document.addEventListener('galilea:intro-open', showFloat, {once: true});
    else showFloat();
  }
  const heroLive = document.getElementById('heroLive');
  if (heroLive) {
    const label = heroLive.querySelector('[data-hl-label]');
    const go = heroLive.querySelector('[data-hl-go]');
    const cells = {};
    heroLive.querySelectorAll('[data-u]').forEach(b => { cells[b.dataset.u] = b; });
    const setCell = (unit, value) => {
      const el = cells[unit];
      if (el.textContent === value) return;
      el.textContent = value;
      if (reduceMotion) return;
      el.classList.remove('tick');
      void el.offsetWidth; // restart the little drop-in animation
      el.classList.add('tick');
    };
    const tickLive = () => {
      const now = Date.now();
      const start = nextServiceStart(now);
      const live = now >= start;
      heroLive.classList.toggle('is-live', live);
      const info = liveInfo(start);
      heroLive.querySelector('[data-hl-when]').textContent = info.special ? `${info.title} · ${info.short}` : info.short;
      label.textContent = live ? '¡Estamos en vivo!' : 'Próximo culto en vivo';
      go.textContent = live ? 'Ver en vivo ahora' : 'Ver transmisión';
      if (live) return;
      let sec = Math.floor((start - now) / 1000);
      setCell('d', String(Math.floor(sec / 86400)));
      sec %= 86400;
      setCell('h', pad2(Math.floor(sec / 3600)));
      sec %= 3600;
      setCell('m', pad2(Math.floor(sec / 60)));
      setCell('s', pad2(sec % 60));
    };
    tickLive();
    setInterval(tickLive, 1000);
  }
  const heroCount = heroEl.querySelector('.hero-count');
  if (heroCount && heroSlides) {
    const slideList = [...heroSlides.children];
    const cur = heroCount.querySelector('[data-hc-cur]');
    const bar = heroCount.querySelector('b');
    heroCount.querySelector('[data-hc-total]').textContent = pad2(slideList.length);
    new MutationObserver(() => {
      const n = pad2(slideList.findIndex(sl => sl.classList.contains('active')) + 1);
      if (cur.textContent === n) return;
      cur.textContent = n;
      bar.style.animation = 'none';
      void bar.offsetWidth;
      bar.style.animation = '';
    }).observe(heroSlides, {subtree: true, attributes: true, attributeFilter: ['class']});
  }
  if (!reduceMotion) {
    heroEl.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = heroEl.getBoundingClientRect();
      heroEl.style.setProperty('--mx', ((e.clientX - r.left) / r.width - 0.5).toFixed(3));
      heroEl.style.setProperty('--my', ((e.clientY - r.top) / r.height - 0.5).toFixed(3));
    });
    heroEl.addEventListener('pointerleave', () => { heroEl.style.setProperty('--mx', 0); heroEl.style.setProperty('--my', 0); });
  }
}

// "Vidas que crecen juntas": photos fly out of the depth, through the title and past the viewer as you scroll
const cmStage = document.getElementById('cmStage');
if (cmStage && !reduceMotion && 'IntersectionObserver' in window) {
  const flyers = [...cmStage.querySelectorAll('.cm-fly img')].map(img =>
    ({img, x: Number(img.dataset.x), y: Number(img.dataset.y), o: Number(img.dataset.o)}));
  let stageOn = false;
  const flyJob = () => {
    if (!stageOn) return;
    const r = cmStage.getBoundingClientRect();
    const vh = window.innerHeight;
    const p = (vh - r.top) / (vh + r.height);      // 0 = entering at the bottom, 1 = gone at the top
    const hw = r.width / 2;
    const hh = Math.min(r.height, vh) / 2;
    flyers.forEach(f => {
      if (!f.img.offsetParent) return;                // hidden on phones (.side)
      const z = (p + f.o * 0.6 - 0.55) * 3600;        // depth: far behind (-2000) -> beside the title (0) -> past the viewer
      const alpha = clamp01((z + 1900) / 600) * clamp01(1 - (z - 250) / 450);
      // while far away, push the photo outward so perspective doesn't pull it over the title:
      // it stays on a ring around the text (80% -> 100% of its spot) and only spreads once it passes the viewer
      const spread = z < 0 ? (0.8 + 0.2 * clamp01((z + 2000) / 2000)) * (900 - z) / 900 : 1;
      f.img.style.transform = `translate(-50%,-50%) translate3d(${(f.x * hw * spread).toFixed(1)}px,${(f.y * hh * spread).toFixed(1)}px,${z.toFixed(1)}px)`;
      f.img.style.opacity = alpha.toFixed(3);
    });
  };
  new IntersectionObserver(([entry]) => { stageOn = entry.isIntersecting; flyJob(); }).observe(cmStage);
  scrollJobs.push(flyJob);
}

// Las fotos del muro (data-tarde) se descargan cuando ya falta poco para verlas: así el inicio abre rápido en el celular
const tardias = document.querySelectorAll('img[data-tarde]');
if (tardias.length) {
  const trae = () => tardias.forEach(img => { img.src = img.dataset.tarde; });
  const cuadro = document.getElementById('photoWall');
  if (cuadro && 'IntersectionObserver' in window) new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); trae(); } }, {rootMargin: '700px 0px'}).observe(cuadro);
  else trae();
}

// Photo wall: besides sliding on their own, the rows are pushed sideways (in opposite directions) by the scroll
const photoWall = document.getElementById('photoWall');
if (photoWall && !reduceMotion && 'IntersectionObserver' in window) {
  const rows = [...photoWall.querySelectorAll('.pw-row')];
  let wallOn = false;
  const wallJob = () => {
    if (!wallOn) return;
    const d = (window.innerHeight - photoWall.getBoundingClientRect().top) * 0.3;
    rows.forEach((row, i) => { row.style.translate = `${(i % 2 ? d : -d).toFixed(1)}px 0`; });
  };
  new IntersectionObserver(([entry]) => { wallOn = entry.isIntersecting; wallJob(); }).observe(photoWall);
  scrollJobs.push(wallJob);
}

// Long descriptions light up word by word as they scroll through the screen (grey -> full colour)
if (!reduceMotion && 'IntersectionObserver' in window) {
  const litEls = [...document.querySelectorAll('.section-desc')]
    .filter(el => !el.closest('.hero, .page-banner') && el.textContent.trim().length > 60);
  const litOn = new Set();
  litEls.forEach(el => {
    const words = [];
    const walk = (node) => [...node.childNodes].forEach(child => {
      if (child.nodeType === Node.ELEMENT_NODE) { walk(child); return; }
      if (child.nodeType !== Node.TEXT_NODE || !child.textContent.trim()) return;
      const frag = document.createDocumentFragment();
      child.textContent.split(/(\s+)/).forEach(part => {
        if (!part) return;
        if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
        const w = document.createElement('lit-w'); // custom tag so no existing `p span` rule styles it
        w.textContent = part;
        words.push(w);
        frag.appendChild(w);
      });
      child.replaceWith(frag);
    });
    walk(el);
    words.forEach((w, i) => w.style.setProperty('--k', (i / words.length).toFixed(3)));
    el.classList.add('lit');
  });
  const paintLit = (el, vh, atEnd) => {
    const r = el.getBoundingClientRect();
    const p = atEnd ? 1 : (vh * 0.92 - r.top) / (vh * 0.42 + r.height);
    el.style.setProperty('--lp', clamp01(p).toFixed(3));
  };
  const litJob = () => {
    if (!litOn.size) return;
    const vh = window.innerHeight;
    const atEnd = vh + window.scrollY >= docEl.scrollHeight - 4;
    litOn.forEach(el => paintLit(el, vh, atEnd));
  };
  const litObserver = new IntersectionObserver((entries) => entries.forEach(entry => {
    if (entry.isIntersecting) litOn.add(entry.target); else litOn.delete(entry.target);
    paintLit(entry.target, window.innerHeight, false);
  }));
  litEls.forEach(el => litObserver.observe(el));
  scrollJobs.push(litJob);
}

// Custom cursor (computers with a mouse only): a dot that follows exactly and a ring that trails behind it.
// The ring grows over links/buttons, turns into a "Ver" bubble over photos ([data-cursor]) and stretches into
// a pill while the page scrolls. Over text fields and embedded videos/maps the normal cursor comes back.
if (!reduceMotion && window.matchMedia('(hover: hover) and (pointer: fine)').matches) {
  const dot = document.createElement('div');
  dot.className = 'cur-dot';
  const ring = document.createElement('div');
  ring.className = 'cur-ring';
  ring.innerHTML = '<div class="cur-ring-b"><span class="cur-label"></span></div>';
  [dot, ring].forEach(el => { el.setAttribute('aria-hidden', 'true'); document.body.appendChild(el); });
  const ringBody = ring.firstElementChild;
  const label = ringBody.firstElementChild;
  const HOT = 'a, button, [role="button"], label, select, summary, .btn, input[type="checkbox"], input[type="radio"], input[type="submit"], input[type="button"]';
  const PLAIN = 'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]), textarea, [contenteditable="true"], iframe, .maplibregl-canvas, .leaflet-container';
  let mx = -100, my = -100, rx = -100, ry = -100, stretch = 0, lastY = window.scrollY, running = false;
  docEl.classList.add('has-cursor');
  const setState = (cls, on) => docEl.classList.toggle(cls, on);
  const frame = () => {
    rx += (mx - rx) * 0.2;
    ry += (my - ry) * 0.2;
    const dy = window.scrollY - lastY;
    lastY = window.scrollY;
    stretch += (Math.min(Math.abs(dy) / 28, 1) - stretch) * 0.16;
    dot.style.transform = `translate3d(${mx}px,${my}px,0)`;
    ring.style.transform = `translate3d(${rx.toFixed(1)}px,${ry.toFixed(1)}px,0)`;
    ringBody.style.setProperty('--st', stretch.toFixed(3));
    // the page moved under a still mouse: look again at what is under it now
    if (dy && docEl.classList.contains('cur-on')) aim(document.elementFromPoint(mx, my));
    const settled = Math.abs(mx - rx) < 0.1 && Math.abs(my - ry) < 0.1 && stretch < 0.01;
    if (settled) running = false; else requestAnimationFrame(frame);
  };
  const kick = () => { if (!running) { running = true; requestAnimationFrame(frame); } };
  // ring style depends on what is under the pointer
  function aim(target) {
    const t = target instanceof Element ? target : null;
    const view = t && t.closest('[data-cursor]');
    setState('cur-plain', !!(t && t.closest(PLAIN)));
    setState('cur-view', !!view);
    setState('cur-hot', !view && !!(t && t.closest(HOT)));
    if (view) label.textContent = view.dataset.cursor;
  }
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    mx = e.clientX; my = e.clientY;
    if (!docEl.classList.contains('cur-on')) { rx = mx; ry = my; setState('cur-on', true); }
    aim(e.target);
    kick();
  }, {passive: true});
  window.addEventListener('scroll', kick, {passive: true});
  document.addEventListener('pointerdown', () => setState('cur-down', true));
  document.addEventListener('pointerup', () => setState('cur-down', false));
  // leaving the window (or moving into an embedded video/map frame) hides it until the mouse comes back
  document.addEventListener('mouseout', (e) => { if (!e.relatedTarget) setState('cur-on', false); });
  window.addEventListener('blur', () => setState('cur-on', false));

  // magnetic buttons: they lean toward the pointer a few pixels and spring back when it leaves
  document.querySelectorAll('.btn, .contact-social a, .hero-badge, .to-top').forEach(el => {
    el.classList.add('magnetic');
    el.addEventListener('pointermove', (e) => {
      if (e.pointerType !== 'mouse') return;
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left - r.width / 2) / (r.width / 2);
      const y = (e.clientY - r.top - r.height / 2) / (r.height / 2);
      el.style.translate = `${(x * 8).toFixed(1)}px ${(y * 6).toFixed(1)}px`;
    });
    el.addEventListener('pointerleave', () => { el.style.translate = ''; });
  });
}

// Pared de fotos de los ministerios: las miniaturas se descargan cuando ya falta poco para verlas
document.querySelectorAll('.yv-wall').forEach(pared => {
  if (!('IntersectionObserver' in window)) return pared.classList.add('cerca');
  new IntersectionObserver((l, o) => { if (l[0].isIntersecting) { o.disconnect(); pared.classList.add('cerca'); } }, {rootMargin: '700px 0px'}).observe(pared);
});

// Páginas al instante: al acercar el dedo o el mouse a un enlace de la web, esa página se va adelantando.
// No se hace si la persona activó el ahorro de datos o tiene muy mala señal.
const red = navigator.connection;
if (!red?.saveData && !/2g/.test(red?.effectiveType || '')) {
  const listas = new Set([location.pathname]);
  const adelanta = e => {
    const a = e.target.closest?.('a[href]');
    if (!a || a.origin !== location.origin || a.target === '_blank' || !/(\/|\.html)$/.test(a.pathname) || listas.has(a.pathname)) return;
    listas.add(a.pathname);
    const l = document.createElement('link');
    l.rel = 'prefetch'; l.href = a.pathname;
    document.head.append(l);
  };
  document.addEventListener('pointerover', adelanta, {passive: true});
  document.addEventListener('touchstart', adelanta, {passive: true});
}

})();
