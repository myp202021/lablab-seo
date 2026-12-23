// Calendario de temas por mes (M&P, 23-12-2026; pedido de Christopher: temas de enero 2027 desde Search Console
// —consultas de los últimos 90 días en posición 5–20— y desde las preguntas de IA donde el cliente no aparece o aparece abajo).
// Lee data/temas-AAAA-MM.json: { temas: [{ fecha: 'AAAA-MM-DD', titulo|tema|pregunta, kw, ia, origen: [...] }] }.
// Un tema entra desde su fecha (hora de Chile) y en el orden del archivo; los agentes lo ponen antes que data/brechas.json
// (que temas-blog.yml reescribe cada lunes) y siguen saltando lo que ya está publicado con su propio control de duplicados.
// HOY=AAAA-MM-DD simula otra fecha (solo para pruebas en seco o PRUEBA=1).
var fs = require('fs')
var path = require('path')

function hoyChile() {
  return process.env.HOY || new Date().toLocaleDateString('en-CA', { timeZone: 'America/Santiago' })
}

// hasta (opcional): fecha tope distinta de hoy; '9999-12-31' = todo el calendario (para adelantar temas si la lista normal se agotó)
function temasActivos(dirData, clave, hasta) {
  clave = clave || 'temas'
  var hoy = hasta || hoyChile()
  var out = []
  var archivos = []
  try { archivos = fs.readdirSync(dirData).filter(function (f) { return /^temas-\d{4}-\d{2}\.json$/.test(f) }).sort() } catch (e) { return out }
  archivos.forEach(function (f) {
    try {
      var j = JSON.parse(fs.readFileSync(path.join(dirData, f), 'utf8'))
      ;(j[clave] || []).forEach(function (t) { if (t.fecha && t.fecha <= hoy) out.push(Object.assign({ calendario: f }, t)) })
    } catch (e) { console.log('Calendario ' + f + ' ilegible: ' + e.message) }
  })
  if (out.length && !hasta) console.log('Calendario: ' + out.length + ' temas activos al ' + hoy + ' (' + archivos.join(', ') + ')')
  return out
}

module.exports = { temasActivos: temasActivos, hoyChile: hoyChile }
