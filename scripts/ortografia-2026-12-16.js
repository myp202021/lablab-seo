// LabLab 16-12-2026: revisión de reglas y ortografía (gpt-4o) del contenido de diciembre + títulos/extractos de todo el sitio.
// MODO=diag (solo propone, guarda respaldos/2026-12-16-ortografia/propuestas.json) | MODO=aplicar (aplica lo propuesto y validado).
var fs = require('fs'), path = require('path'), cp = require('child_process')
var MODO = process.env.MODO || 'diag'
var DIR = path.join(__dirname, '../respaldos/2026-12-16-ortografia'); fs.mkdirSync(DIR, { recursive: true })
var P = cp.execFileSync('security', ['find-generic-password', '-s', 'MyP · LabLab · WordPress app password', '-w']).toString().trim()
var K = cp.execFileSync('security', ['find-generic-password', '-s', 'OPENAI_KEY_CONTENIDO', '-w']).toString().trim()
var AUTH = 'Basic ' + Buffer.from('contacto@mulleryperez.cl:' + P).toString('base64')
var B = 'https://www.lablab.cl/wp-json/wp/v2/'
async function wp(ruta, opt) { opt = opt || {}; opt.headers = Object.assign({ Authorization: AUTH, 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0' }, opt.headers || {}); var r = await fetch(B + ruta, opt); var t = await r.text(); try { return { s: r.status, j: JSON.parse(t) } } catch (e) { return { s: r.status, j: null, t: t } } }
function texto(h) { return h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/\[[^\]]*\]/g, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim() }
var PROMPT = 'Eres corrector de estilo para un sitio chileno (español de Chile, tuteo, sin voseo). Revisa el texto y devuelve SOLO JSON {"cambios":[{"buscar":"...","reemplazar":"...","tipo":"tilde|signo|concordancia|mayuscula|typo|anglicismo|voseo","motivo":"..."}],"reglas":[{"fragmento":"...","regla":"competidor_con_nombre|cifra_sin_fuente|persona_inventada|diagnostico_gratis|precio","motivo":"..."}]}. ' +
  'Reglas de "cambios": SOLO errores reales y seguros (tildes faltantes o sobrantes, falta de ¿ o ¡ de apertura, concordancia, typos, mayúsculas indebidas en medio de oración, voseo, anglicismo innecesario con equivalente claro). "buscar" debe ser un fragmento EXACTO y literal del texto (entre 3 y 60 caracteres, con suficiente contexto para ser único) y "reemplazar" el mismo fragmento corregido. No cambies estilo, no reescribas, no toques nombres propios, siglas, cifras, títulos de leyes, URL ni citas. No marques como error las mayúsculas de títulos. Si no hay errores, lista vacía. ' +
  'Reglas de "reglas": marca nombres de empresas consultoras competidoras de outplacement/RR.HH. (no LabLab ni organismos públicos ni medios ni empresas clientes citadas como referencia), cifras precisas sin fuente citada cerca, personas con nombre y apellido que parezcan inventadas (testimonios, entrevistas), ofertas de diagnóstico gratis y precios.'
async function revisar(txt) {
  var r = await fetch('https://api.openai.com/v1/chat/completions', { method: 'POST', headers: { Authorization: 'Bearer ' + K, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'gpt-4o', temperature: 0, response_format: { type: 'json_object' }, messages: [{ role: 'system', content: PROMPT }, { role: 'user', content: txt }] }) })
  var j = await r.json(); if (!j.choices) throw new Error(JSON.stringify(j).slice(0, 300))
  return JSON.parse(j.choices[0].message.content)
}
// Reemplaza solo en nodos de texto (fuera de <...> y [...]).
function aplicarEnTexto(raw, buscar, reemplazar) {
  var partes = raw.split(/(<[^>]*>|\[[^\]]*\])/), n = 0
  for (var i = 0; i < partes.length; i += 2) { if (partes[i].indexOf(buscar) >= 0) { n += partes[i].split(buscar).length - 1; partes[i] = partes[i].split(buscar).join(reemplazar) } }
  return { raw: partes.join(''), n: n }
}
(async () => {
  var props = MODO === 'aplicar' ? JSON.parse(fs.readFileSync(path.join(DIR, 'propuestas.json'), 'utf8')) : []
  if (MODO === 'diag') {
    var items = []
    for (var tipo of ['posts', 'pages']) {
      var r = await wp(tipo + '?after=2026-12-01T00:00:00&per_page=50&context=edit&_fields=id,slug,title,excerpt,content,status')
      r.j.forEach(function (p) { items.push({ tipo: tipo, id: p.id, slug: p.slug, title: p.title.raw, excerpt: p.excerpt.raw, raw: p.content.raw }) })
    }
    fs.writeFileSync(path.join(DIR, 'contenido-antes.json'), JSON.stringify(items))
    for (var it of items) {
      var rev = await revisar('TÍTULO: ' + it.title + '\nEXTRACTO: ' + it.excerpt + '\nTEXTO: ' + texto(it.raw))
      props.push({ tipo: it.tipo, id: it.id, slug: it.slug, cambios: rev.cambios || [], reglas: rev.reglas || [] })
      console.log(it.slug, 'cambios', (rev.cambios || []).length, 'reglas', (rev.reglas || []).length)
    }
    // Títulos y extractos de todo el sitio (posts + pages publicados), en lotes.
    var todos = []
    for (var tipo2 of ['posts', 'pages']) for (var pg = 1; pg < 10; pg++) {
      var r2 = await wp(tipo2 + '?per_page=100&page=' + pg + '&status=publish&context=edit&_fields=id,slug,title,excerpt')
      if (r2.s !== 200 || !r2.j.length) break
      r2.j.forEach(function (p) { todos.push({ tipo: tipo2, id: p.id, slug: p.slug, title: p.title.raw, excerpt: p.excerpt.raw }) })
    }
    fs.writeFileSync(path.join(DIR, 'titulos-antes.json'), JSON.stringify(todos))
    for (var i = 0; i < todos.length; i += 25) {
      var lote = todos.slice(i, i + 25)
      var rev2 = await revisar(lote.map(function (x) { return 'ID ' + x.id + ' TÍTULO: ' + x.title + '\nID ' + x.id + ' EXTRACTO: ' + x.excerpt }).join('\n\n'))
      ;(rev2.cambios || []).forEach(function (c) {
        var due = lote.find(function (x) { return x.title.indexOf(c.buscar) >= 0 || x.excerpt.indexOf(c.buscar) >= 0 })
        if (due) props.push({ tipo: due.tipo, id: due.id, slug: due.slug, campos: true, cambios: [c], reglas: [] })
      })
    }
    fs.writeFileSync(path.join(DIR, 'propuestas.json'), JSON.stringify(props, null, 1))
    console.log('propuestas en', path.join(DIR, 'propuestas.json'))
    return
  }
  // aplicar: agrupar por (tipo,id)
  var grupos = {}
  props.forEach(function (p) { var k = p.tipo + '/' + p.id; (grupos[k] = grupos[k] || []).push.apply(grupos[k], p.cambios.filter(function (c) { return c.ok !== false })) })
  var log = []
  for (var k in grupos) {
    if (!grupos[k].length) continue
    var g = await wp(k + '?context=edit&_fields=id,link,title,excerpt,content')
    fs.writeFileSync(path.join(DIR, 'antes-' + k.replace('/', '-') + '.json'), JSON.stringify(g.j))
    var raw = g.j.content.raw, title = g.j.title.raw, exc = g.j.excerpt.raw, hechos = []
    grupos[k].forEach(function (c) {
      if (!c.buscar || c.buscar === c.reemplazar) return
      var a = aplicarEnTexto(raw, c.buscar, c.reemplazar); raw = a.raw
      var nt = title.split(c.buscar).length - 1; title = title.split(c.buscar).join(c.reemplazar)
      var ne = exc.split(c.buscar).length - 1; exc = exc.split(c.buscar).join(c.reemplazar)
      if (a.n + nt + ne) hechos.push(c.buscar + ' → ' + c.reemplazar + ' (' + (a.n + nt + ne) + ')')
    })
    if (!hechos.length) continue
    var body = { content: raw, title: title }; if (g.j.excerpt.raw) body.excerpt = exc
    var u = await wp(k, { method: 'POST', body: JSON.stringify(body) })
    log.push({ k: k, link: g.j.link, s: u.s, hechos: hechos }); console.log(k, u.s, hechos.length)
  }
  fs.writeFileSync(path.join(DIR, 'aplicado.json'), JSON.stringify(log, null, 1))
})()
