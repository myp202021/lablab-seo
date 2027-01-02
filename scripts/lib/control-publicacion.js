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
  '- LabLab NUNCA trabaja «a éxito» ni con «pago a éxito». No nombres competidores de LabLab. El outplacement no es obligatorio por ley en Chile.\n' +
  // 2-1-2027: errores de los artículos 10343 y 10345
  '- Estudio Cadem: los programas de 4 y de 12 meses son DOS programas con participantes distintos, no dos momentos de la misma búsqueda. Escribe «programa de 4 meses» y «programa de 12 meses», enlaza el estudio, di que el muestreo fue no probabilístico y nunca lo presentes como resultado de gerentes.\n' +
  '- Clima laboral y ley: no digas que cuidar o medir el clima es solo voluntario. El empleador debe proteger la vida y salud de los trabajadores (art. 184 del Código del Trabajo) y, con 10 o más trabajadores, evaluar los riesgos psicosociales con el cuestionario CEAL-SM/SUSESO cada dos años (https://www.suseso.gob.cl/606/w3-article-695450.html).\n' +
  '- HRVOX son encuestas de onboarding y salida: no digas que mide clima ni pulso. No afirmes que algo es «lo más utilizado», que pasa «en la gran mayoría de los casos» ni que las vacantes gerenciales «rara vez se publican».\n'

// Reglas de LabLab que el revisor genérico no mira
function revisarLabLab(html) {
  var t = C.texto(html), out = []
  if (/(pago|cobro|modalidad|trabaj\w*|cobra\w*)\s+a\s+[ée]xito|\ba\s+[ée]xito\b/i.test(t)) out.push({ tipo: 'a éxito', frase: (t.match(/.{0,60}a [ée]xito.{0,60}/i) || [''])[0] })
  var ant = t.match(/LabLab[^.]{0,80}\b(1[0-9]|[2-9][0-9])\s+años|\b(1[0-9]|[2-9][0-9])\s+años\s+de\s+(experiencia|trayectoria)[^.]{0,40}LabLab/)
  if (ant) out.push({ tipo: 'antigüedad falsa (LabLab es de 2019)', frase: ant[0] })
  if (/otras consultoras<\/t[hd]>|<t[hd][^>]*>\s*otras consultoras/i.test(html) || /Firma Internacional Reconocida|Consultora Local [A-Z]/.test(html)) out.push({ tipo: 'comparación contra otras consultoras', frase: 'tabla o ranking contra «otras consultoras» / «Firma Internacional»' })
  // 2-1-2027: lecturas equivocadas que el revisor genérico no detecta (artículos 10343 y 10345)
  if (/40,4 ?%/.test(t) && !/programa (?:de outplacement )?de (?:4|cuatro) meses/i.test(t)) out.push({ tipo: 'estudio Cadem mal leído (4 y 12 meses son programas distintos; decir «programa de 4 meses»)', frase: (t.match(/.{0,120}40,4 ?%.{0,60}/) || [''])[0] })
  var cl = t.match(/[^.]*clima laboral[^.]*\bno (?:es|son) obligatori[^.]*/i) || t.match(/[^.]*no obliga a (?:cuidar|medir|evaluar)[^.]*clima[^.]*/i)
  if (cl && !/CEAL-SM/.test(t)) out.push({ tipo: 'norma: omite el art. 184 del Código del Trabajo y la evaluación CEAL-SM/SUSESO', frase: cl[0].trim().slice(0, 200) })
  var hv = t.match(/[^.]*HRVOX[^.]*\b(?:clima|pulso)\b[^.]*/i)
  if (hv) out.push({ tipo: 'HRVOX es solo encuestas de onboarding y salida', frase: hv[0].trim().slice(0, 200) })
  return out
}

async function controlar(o) {
  var r = await C.revisarYCorregir({ titulo: o.titulo, html: o.html, cliente: 'LabLab', hechos: HECHOS, openaiKey: o.openaiKey || process.env.OPENAI_API_KEY, fetch: o.fetch, llm: o.llm, intentos: o.intentos || 3, extra: revisarLabLab })
  var extra = r.ok ? revisarLabLab(r.html) : [] // ya va dentro del ciclo; se repite por seguridad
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
