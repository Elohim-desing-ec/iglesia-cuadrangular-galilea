// AGENDA DE LA IGLESIA: el único lugar que hay que editar para cambiar el calendario de Inicio, Eventos y Horarios.
// - semanal: lo que se repite cada semana (dia: 0 = domingo … 6 = sábado). Sale con punto azul.
// - mensual: una vez al mes. semana: 1 = primero, -1 = último. Sale con punto dorado. reemplaza: true = ese día sale en lugar del semanal.
// - especiales: eventos con fecha. Punto dorado. reemplaza: true = sale en lugar del servicio semanal de la misma hora.
// Horas de Ecuador, en formato de 24 horas. img: afiche que se comparte por WhatsApp (si no hay, se dibuja una tarjeta).
// Después de editar, ejecuta "node .github/scripts/agenda-ics.js" para actualizar agenda.ics (los recordatorios suscritos).
(function (g) {
  const TEMPLO = 'Templo Galilea · Rosa Borja de Icaza, entre Pablo Echavarría y Alfredo Adum, Milagro';
  g.GALILEA_AGENDA = {
    lugar: TEMPLO,
    semanal: [
      {dia: 0, hora: '10:00', titulo: 'Servicio Dominical', texto: 'Adoración, Palabra y comunión para toda la familia. También en vivo por YouTube.', icono: 'fa-sun', url: 'predicas.html#envivo'},
      {dia: 1, hora: '19:30', titulo: 'Culto de Oración', texto: 'Nos reunimos para interceder y buscar la presencia de Dios.', icono: 'fa-hands-praying', url: 'horarios.html#horarios'},
      {dia: 2, hora: '19:30', titulo: 'Damas y Caballeros', texto: 'Se alternan cada semana: una semana damas, la siguiente caballeros.', icono: 'fa-people-group', url: 'grupos.html'},
      {dia: 3, hora: '19:30', titulo: 'Estudio Bíblico', texto: 'Profundiza en la Palabra con enseñanzas prácticas para tu vida diaria.', icono: 'fa-book-bible', url: 'escuela-biblica.html'},
      {dia: 5, hora: '19:30', titulo: 'Células Hogares', texto: 'Nos reunimos en el sector de cada célula, en casa de los líderes.', icono: 'fa-people-roof', url: 'ubicacion.html#celulas', lugar: 'En la casa de tu célula'},
      {dia: 6, hora: '19:30', titulo: 'Culto de Jóvenes', texto: 'Adoración y enseñanza para adolescentes y jóvenes.', icono: 'fa-fire', url: 'juventud.html'}
    ],
    mensual: [
      {dia: 0, semana: 1, hora: '13:00', titulo: 'Tiempo de Ayuno', texto: 'Primer domingo del mes: un tiempo para buscar a Dios en ayuno y oración.', icono: 'fa-hands-praying', url: 'horarios.html#horarios', img: 'fotos/usadas/anuncios/ayuno.jpg'},
      {dia: 2, semana: -1, hora: '19:30', titulo: 'Culto de Parejas', texto: 'Último martes del mes: un espacio para fortalecer los matrimonios.', icono: 'fa-heart', url: 'horarios.html#horarios', reemplaza: true}
    ],
    especiales: [
      {fecha: '2026-12-23', hora: '19:30', titulo: 'Anhelo Glorioso', texto: 'Servicio especial de Navidad.', icono: 'fa-star', url: 'predicas.html', img: 'fotos/usadas/anuncios/anhelo-glorioso.jpg', reemplaza: true},
      {fecha: '2026-12-26', hora: '19:30', titulo: 'Especial de Navidad · Jóvenes', texto: 'Culto de Jóvenes especial de Navidad.', icono: 'fa-star', url: 'juventud.html', reemplaza: true},
      {fecha: '2027-01-03', hora: '10:00', titulo: 'Culto Dominical y Santa Cena', texto: 'Empezamos el año alrededor de la mesa del Señor.', icono: 'fa-wine-glass', url: 'eventos.html#eventos', img: 'fotos/usadas/eventos/santa-cena.jpg', reemplaza: true},
      {fecha: '2027-01-05', hora: '19:30', titulo: 'Culto de Damas', texto: 'Esta semana les toca a las damas.', icono: 'fa-person-dress', url: 'damas.html', reemplaza: true, semanal: true},
      {fecha: '2027-01-12', hora: '19:30', titulo: 'Culto de Caballeros', texto: 'Esta semana les toca a los caballeros.', icono: 'fa-person', url: 'caballeros.html', reemplaza: true, semanal: true}
    ]
  };
  // eventos de un día (año, mes 0-11, día), ordenados por hora. Lo usan el calendario y agenda.ics.
  g.GALILEA_DIA = (y, m, d) => {
    const A = g.GALILEA_AGENDA, f = new Date(Date.UTC(y, m, d)), dow = f.getUTCDay();
    const key = f.toISOString().slice(0, 10), ultimo = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
    const esp = A.especiales.filter(e => e.fecha === key).map(e => ({...e, tipo: e.semanal ? 'semanal' : 'especial'}));
    const men = A.mensual.filter(e => e.dia === dow && (e.semana > 0 ? Math.ceil(d / 7) === e.semana : d + 7 > ultimo))
      .filter(e => !esp.some(x => x.hora === e.hora)).map(e => ({...e, tipo: 'especial'}));
    const quita = [...esp, ...men].filter(e => e.reemplaza).map(e => e.hora);
    const sem = A.semanal.filter(e => e.dia === dow && !quita.includes(e.hora)).map(e => ({...e, tipo: 'semanal'}));
    return [...esp, ...men, ...sem].map(e => ({lugar: A.lugar, ...e, fecha: key})).sort((a, b) => a.hora < b.hora ? -1 : 1);
  };
  g.GALILEA_ICS = (evs, base) => {
    const esc = s => String(s).replace(/([,;\\])/g, '\\$1').replace(/\n/g, '\\n');
    const z = (e, h) => new Date(Date.parse(`${e.fecha}T${e.hora}:00-05:00`) + h * 36e5).toISOString().replace(/[-:]|\.\d+/g, '');
    const fold = l => { let o = '', n = 0; for (const c of l) { const b = c.codePointAt(0) > 0x7ff ? 3 : c.codePointAt(0) > 0x7f ? 2 : 1; if (n + b > 73) { o += '\r\n '; n = 1; } o += c; n += b; } return o; };
    const al = (t, d) => ['BEGIN:VALARM', 'ACTION:DISPLAY', `DESCRIPTION:${esc(d)}`, `TRIGGER:${t}`, 'END:VALARM'];
    return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Iglesia Cuadrangular Galilea//Agenda//ES', 'CALSCALE:GREGORIAN', 'METHOD:PUBLISH',
      'X-WR-CALNAME:Iglesia Galilea', 'X-WR-TIMEZONE:America/Guayaquil', 'REFRESH-INTERVAL;VALUE=DURATION:PT12H',
      ...evs.flatMap(e => ['BEGIN:VEVENT', `UID:${e.fecha}-${e.hora.replace(':', '')}@iglesiacuadrangulargalilea.org`, `DTSTAMP:${z(e, 0)}`,
        `DTSTART:${z(e, 0)}`, `DTEND:${z(e, 2)}`, `SUMMARY:${esc(e.titulo + ' · Iglesia Galilea')}`, `DESCRIPTION:${esc(e.texto + '\n' + base + e.url)}`,
        `LOCATION:${esc(e.lugar)}`, ...al('-P1D', `Mañana: ${e.titulo}`), ...al('-PT1H', `En 1 hora: ${e.titulo}`), 'END:VEVENT']),
      'END:VCALENDAR'].map(fold).join('\r\n') + '\r\n';
  };
})(typeof window === 'undefined' ? globalThis : window);
