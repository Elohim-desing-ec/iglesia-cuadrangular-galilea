// Crea agenda.ics (calendario al que la gente se suscribe) con los datos de js/agenda-datos.js:
// desde el mes actual hasta 12 meses después. Uso: node .github/scripts/agenda-ics.js
const fs = require('fs'), path = require('path');
const raiz = path.resolve(__dirname, '../..');
require(path.join(raiz, 'js/agenda-datos.js'));
const hoy = new Date(Date.now() - 5 * 36e5), evs = [];
for (let i = 0; i < 366; i++) {
  const d = new Date(Date.UTC(hoy.getUTCFullYear(), hoy.getUTCMonth(), 1 + i));
  evs.push(...GALILEA_DIA(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
}
fs.writeFileSync(path.join(raiz, 'agenda.ics'), GALILEA_ICS(evs, 'https://iglesiacuadrangulargalilea.org/'));
console.log(evs.length + ' eventos en agenda.ics');
