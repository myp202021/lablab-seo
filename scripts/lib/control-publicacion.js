// control-publicacion.js — LabLab, 2-12-2026 (orden de Christopher: ningún post con contenido inventado y todos con imagen destacada).
// Lo usan TODOS los scripts que generan contenido (blog diario, ranking semanal, ranking inicial).
//   var CP = require('./lib/control-publicacion')
//   SYSTEM_PROMPT += CP.REGLAS_PROMPT
//   var c = await CP.controlar({ titulo, html, fetch })      → { ok, html, problemas }  (si !ok: NO publicar, exitCode = 1)
//   var mediaId = await CP.imagen({ titulo, wp })            → id de foto CC0 o 0         (si 0: NO publicar, exitCode = 1)
//   PRUEBA=1 → hace todo menos publicar (y borra con force la foto subida).
var C = require('./chequeo-contenido'), F = require('./foto-cc0'), T = require('./temas-foto')
var HECHOS = require('../../data/hechos-cliente.json').hechos

var REGLAS_PROMPT = C.REGLAS_PROMPT +
  '- HECHOS DE LABLAB (lo único que puedes afirmar de LabLab): ' + HECHOS.join(' ') + '\n' +
  '- LabLab NUNCA trabaja «a éxito» ni con «pago a éxito». No nombres competidores de LabLab. El outplacement no es obligatorio por ley en Chile.\n'

// Reglas de LabLab que el revisor genérico no mira
function revisarLabLab(html) {
  var t = C.texto(html), out = []
  if (/(pago|cobro|modalidad|trabaj\w*|cobra\w*)\s+a\s+[ée]xito|\ba\s+[ée]xito\b/i.test(t)) out.push({ tipo: 'a éxito', frase: (t.match(/.{0,60}a [ée]xito.{0,60}/i) || [''])[0] })
  if (/\b1[0-9]\s+años\s+de\s+(experiencia|trayectoria)/i.test(t) && /LabLab/.test((t.match(/.{0,80}\b1[0-9]\s+años\s+de\s+(experiencia|trayectoria).{0,80}/i) || [''])[0])) out.push({ tipo: 'antigüedad falsa', frase: (t.match(/.{0,80}\b1[0-9]\s+años\s+de\s+(experiencia|trayectoria).{0,80}/i) || [''])[0] })
  if (/otras consultoras<\/t[hd]>|<t[hd][^>]*>\s*otras consultoras|Firma Internacional|Consultora Local/i.test(html)) out.push({ tipo: 'comparación contra otras consultoras', frase: 'tabla o ranking contra «otras consultoras» / «Firma Internacional»' })
  return out
}

async function controlar(o) {
  var r = await C.revisarYCorregir({ titulo: o.titulo, html: o.html, cliente: 'LabLab', hechos: HECHOS, openaiKey: o.openaiKey || process.env.OPENAI_API_KEY, fetch: o.fetch, llm: o.llm, intentos: o.intentos || 3 })
  var extra = revisarLabLab(r.html)
  if (extra.length) { r.ok = false; r.problemas = (r.problemas || []).concat(extra) }
  if (!r.ok) console.log('  ❌ Control anti-invención: NO se publica. ' + r.problemas.slice(0, 6).map(function (p) { return p.tipo + ': ' + String(p.frase).slice(0, 120) }).join(' | '))
  else console.log('  ✅ Control anti-invención OK')
  return r
}

async function imagen(o) {
  var id = await F.fotoCC0({ fetch: o.fetch, sitio: 'https://www.lablab.cl', wp: o.wp, prefijo: 'lablab', consultas: F.consultasPara(o.titulo, T.TEMAS, T.BASE), alt: o.titulo })
  if (!id) console.log('  ❌ Sin imagen destacada: NO se publica')
  return id
}

function prueba() { return process.env.PRUEBA === '1' || process.env.PRUEBA === 'true' }

module.exports = { REGLAS_PROMPT: REGLAS_PROMPT, HECHOS: HECHOS, controlar: controlar, revisarLabLab: revisarLabLab, imagen: imagen, prueba: prueba }
