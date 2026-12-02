// Acciones por pregunta de IA débil (medición 2-12-2026). Agrega a 5 artículos existentes una sección visible con preguntas y
// respuestas (solo hechos del sitio, sin competidores) y las mismas preguntas en el FAQPage JSON-LD. No quita nada.
// MODO=prueba (default) | aplicar | verificar | indexnow · Corre desde el Mac (WAF) con la clave del llavero (lib/wpmac.js).
var fs = require('fs'), path = require('path')
var { wp } = require('./lib/wpmac')
var C = require('./lib/chequeo-contenido')
var CFG = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/ia-acciones-2026-12-02.json'), 'utf8'))
var MODO = process.env.MODO || 'prueba'
var RESP = path.join(__dirname, '../respaldos/2026-12-02'); fs.mkdirSync(RESP, { recursive: true })
var KEY = '434d50eeb044c41d60e514bf9243b624'
function plano(h) { return h.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim() }
function tag(raw, re, def) { var m = raw.match(re); return m ? m[0] : def }
;(async function () {
  var urls = []
  for (var it of CFG.posts) {
    var g = await wp('/wp-json/wp/v2/posts/' + it.id + '?context=edit&_fields=id,link,content,status')
    if (g.s !== 200) { console.log('❌', it.id, g.s); continue }
    var raw = g.j.content.raw, link = g.j.link; urls.push(link)
    if (MODO === 'verificar' || MODO === 'indexnow') continue
    if (raw.indexOf(it.h2) >= 0) { console.log('= ya estaba', it.id, link); continue }
    var H2 = tag(raw, /<h2[^>]*>/, '<h2>'), H3 = tag(raw, /<h3[^>]*>/, '<h3>'), P = tag(raw, /<p[^>]*>/, '<p>')
    var sec = '\n' + H2 + it.h2 + '</h2>\n' + it.qa.map(function (q) { return H3 + q[0] + '</h3>\n' + P + q[1] + '</p>' }).join('\n') + '\n'
    var duro = C.revisarDuro(sec); if (duro.length) { console.log('❌ chequeo', it.id, duro); continue }
    var m = raw.search(/<h2[^>]*>\s*(<[^>]+>)*\s*Conclusi/i)
    if (m < 0) m = raw.search(/<h2[^>]*>\s*(<[^>]+>)*\s*Preguntas frecuentes/i)
    if (m < 0) { console.log('❌ sin punto de inserción', it.id); continue }
    var nuevo = raw.slice(0, m) + sec + '\n' + raw.slice(m)
    // FAQPage JSON-LD
    var faqOk = false
    nuevo = nuevo.replace(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g, function (all, js) {
      try { var o = JSON.parse(js) } catch (e) { return all }
      if (o['@type'] !== 'FAQPage' || !Array.isArray(o.mainEntity)) return all
      var ya = o.mainEntity.map(function (q) { return q.name })
      it.qa.forEach(function (q) { if (ya.indexOf(q[0]) < 0) o.mainEntity.push({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: plano(q[1]) } }) })
      faqOk = true
      return '<script type="application/ld+json">' + JSON.stringify(o) + '</script>'
    })
    console.log((MODO === 'aplicar' ? '→ ' : '(prueba) ') + it.id + ' ' + link + ' +' + (nuevo.length - raw.length) + ' car. · FAQPage ' + (faqOk ? 'ampliado' : 'NO ENCONTRADO'))
    if (MODO !== 'aplicar') continue
    var rf = path.join(RESP, 'ia-acciones-post-' + it.id + '.json')
    if (!fs.existsSync(rf)) fs.writeFileSync(rf, JSON.stringify({ id: it.id, raw: raw }))
    var w = await wp('/wp-json/wp/v2/posts/' + it.id, { content: nuevo })
    console.log('   guardado', w.s, w.j && w.j.modified)
  }
  if (MODO === 'verificar' || MODO === 'aplicar') {
    for (var it2 of CFG.posts) {
      var u = urls[CFG.posts.indexOf(it2)]
      var r = await fetch(u + '?nc=' + Date.now(), { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh) Chrome/130' } }); var t = await r.text()
      var vis = it2.qa.every(function (q) { return t.indexOf(q[0]) >= 0 }), h2 = t.indexOf(it2.h2.replace(/:/, ':')) >= 0
      var lds = (t.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g) || []).join(' ')
      var sch = it2.qa.every(function (q) { return lds.indexOf(JSON.stringify(q[0]).slice(1, -1)) >= 0 || lds.indexOf(q[0]) >= 0 })
      console.log('VERIF', it2.id, r.status, 'h2', h2, 'visibles', vis, 'schema', sch, 'h1', (t.match(/<h1/g) || []).length, u)
    }
  }
  if (MODO === 'indexnow' || MODO === 'aplicar') {
    var r2 = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: 'www.lablab.cl', key: KEY, keyLocation: 'https://www.lablab.cl/' + KEY + '.txt', urlList: urls }) })
    console.log('IndexNow', r2.status, urls.length, 'URL')
  }
})()
