// Avisos: pastillas negras con color (hora, día y lugar a la izquierda; el evento en grande a la derecha).
// Salen solas de js/agenda-datos.js: no hay que escribirlas aquí.
//   <div data-avisos="uno"></div>    una a la vez, van cambiando (portada de Inicio)
//   <div data-avisos="todos"></div>  todas juntas (Destacados y Comunidad)
(() => {
  const cajas = document.querySelectorAll('[data-avisos]');
  if (!cajas.length || !window.GALILEA_DIA) return;
  const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
  const MES = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];
  const esc = s => String(s).replace(/[&<>"]/g, c => ({'&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;'}[c]));
  const ec = (ms = Date.now()) => new Date(ms - 5 * 36e5); // hora de Ecuador, leída con getUTC…
  const hora = (h, m) => [`${h % 12 || 12}:${String(m).padStart(2, '0')}`, h < 12 ? 'AM' : 'PM'];
  // color y figura según el evento
  const ESTILO = [
    [/santa cena/i, 'azul', 'copa', 'Santa Cena'], [/ayuno/i, 'noche', 'gota', 'Ayuno'], [/oraci[oó]n/i, 'noche', 'gota'],
    [/parejas/i, 'cielo', 'aros'], [/j[oó]venes|juventud/i, 'azul', 'aros'], [/damas|caballeros/i, 'cielo', 'aros'],
    [/c[eé]lula/i, 'hondo', 'casa'], [/b[ií]blic/i, 'noche', 'libro'], [/domin/i, 'azul', 'sol', 'Culto dominical'], [/./, 'hondo', 'cruz']
  ];
  const FIG = {
    sol: '<circle cx="60" cy="60" r="44"/>', gota: '<path d="M60 8c20 28 34 45 34 64a34 34 0 0 1-68 0c0-19 14-36 34-64z"/>',
    aros: '<circle cx="38" cy="60" r="28"/><circle cx="82" cy="60" r="28"/>', cruz: '<path d="M50 8h20v30h28v20H70v54H50V58H22V38h28z"/>',
    casa: '<path d="M60 12l50 44H96v52H24V56H10z"/>', libro: '<path d="M8 26c20-8 36-6 49 4v72c-13-10-29-12-49-4zm104 0c-20-8-36-6-49 4v72c13-10 29-12 49-4z"/>',
    copa: '<path d="M26 12h68c4 34-8 54-28 58v26h20v12H34V96h20V70C34 66 22 46 26 12z"/>'
  };
  const pastilla = a => `<a class="av" data-t="${a.tono}" href="${esc(a.url)}">
      <span class="av-i"><span class="av-h"><i class="av-luz"></i>${a.h[0]} <em>${a.h[1]}</em></span>${a.lineas.map(l => `<span class="av-l"><i class="fa-solid ${l[0]}" aria-hidden="true"></i>${esc(l[1])} <b>${esc(l[2])}</b></span>`).join('')}</span>
      <span class="av-d"><svg viewBox="0 0 120 120" aria-hidden="true">${FIG[a.fig]}</svg><small>${esc(a.sobre)}</small><strong style="--n:${Math.max(9, a.grande.length)}">${esc(a.grande)}</strong></span></a>`;

  const avisos = () => {
    const ahora = Date.now(), t = ec(), dia0 = Date.UTC(t.getUTCFullYear(), t.getUTCMonth(), t.getUTCDate());
    let prox = [];
    for (let i = 0; i < 21; i++) {
      const x = new Date(dia0 + i * 864e5);
      prox.push(...window.GALILEA_DIA(x.getUTCFullYear(), x.getUTCMonth(), x.getUTCDate()).map(e => ({...e, falta: i, ini: Date.parse(`${e.fecha}T${e.hora}:00-05:00`)})));
    }
    prox = prox.filter(e => e.ini + 2 * 36e5 > ahora);
    // el más cercano, los especiales y después los de cada semana, sin repetir título
    const orden = [prox[0], ...prox.filter(e => e.tipo === 'especial').slice(0, 3), ...prox].filter(Boolean);
    const ya = new Set(), lista = [];
    for (const e of orden) {
      const st = ESTILO.find(s => s[0].test(e.titulo)), grande = st[3] || e.titulo.split(' · ')[0];
      if (ya.has(grande)) continue;
      ya.add(grande);
      const f = new Date(e.fecha + 'T00:00Z'), [h, m] = e.hora.split(':').map(Number), mins = Math.ceil((e.ini - ahora) / 6e4);
      const vivo = mins <= 0;
      lista.push({
        ini: e.ini, h: hora(h, m), url: e.url, tono: vivo ? 'cielo' : st[1], fig: st[2], grande,
        lineas: [['fa-calendar', DIAS[f.getUTCDay()], `${f.getUTCDate()} ${MES[f.getUTCMonth()]}`], ['fa-location-dot', 'Lugar', /c[eé]lula/i.test(e.lugar) ? 'Tu célula' : 'Templo Galilea']],
        sobre: vivo ? 'Está pasando ahora' : mins < 60 ? `Empieza en ${mins} min` : e.falta === 0 ? 'Hoy' : e.falta === 1 ? 'Mañana' : `Faltan ${e.falta} días`
      });
      if (lista.length === 5) break;
    }
    const prim = lista[0];
    lista.sort((a, b) => a.ini - b.ini);
    const H = t.getUTCHours();
    if (prim) lista.unshift({
      h: hora(H, t.getUTCMinutes()), url: '#agenda', tono: H < 12 ? 'cielo' : H < 18 ? 'azul' : 'noche', fig: H < 18 ? 'sol' : 'gota',
      grande: H < 12 ? 'Buenos días' : H < 18 ? 'Buenas tardes' : 'Buenas noches', sobre: `${DIAS[t.getUTCDay()]} ${t.getUTCDate()} ${MES[t.getUTCMonth()]}`,
      lineas: [['fa-bullhorn', prim.ini <= Date.now() ? 'Ahora' : prim.sobre === 'Hoy' ? 'Hoy' : 'Próximo', prim.grande], ['fa-clock', 'Hora', prim.h.join(' ')]]
    });
    return lista;
  };

  const pinta = () => {
    const lista = avisos();
    cajas.forEach(c => {
      const url = document.getElementById('agenda') ? '#agenda' : 'horarios.html#agenda';
      c.innerHTML = lista.map(a => pastilla(a.url === '#agenda' ? {...a, url} : a)).join('');
      if (c.dataset.avisos === 'uno') turno(c, Math.min(+c.dataset.i || 0, lista.length - 1));
    });
  };
  const turno = (c, i) => { c.dataset.i = i; [...c.children].forEach((x, k) => { x.classList.toggle('on', k === i); x.inert = k !== i; }); };
  pinta();
  setInterval(pinta, 6e4);
  const una = [...cajas].filter(c => c.dataset.avisos === 'uno');
  if (una.length) setInterval(() => una.forEach(c => { if (!document.hidden && !c.matches(':hover, :focus-within')) turno(c, (+c.dataset.i + 1) % c.children.length); }), 5500);
})();
