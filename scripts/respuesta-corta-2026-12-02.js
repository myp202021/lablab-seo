// Respuesta corta al inicio de los 5 artículos de las acciones IA del 2-12-2026 (solo hechos del sitio, sin competidores).
// Antepone un párrafo «Respuesta corta:»; no quita nada. MODO=prueba (default) | aplicar | verificar. Corre desde el Mac (WAF).
var fs = require('fs'), path = require('path')
var { wp } = require('./lib/wpmac')
var C = require('./lib/chequeo-contenido')
var CFG = JSON.parse(fs.readFileSync(path.join(__dirname, '../data/respuesta-corta-2026-12-02.json'), 'utf8'))
var MODO = process.env.MODO || 'prueba'
var RESP = path.join(__dirname, '../respaldos/2026-12-02'); fs.mkdirSync(RESP, { recursive: true })
var MARCA = 'Respuesta corta:</strong>'
var KEY = '434d50eeb044c41d60e514bf9243b624'
;(async function () {
  var urls = []
  for (var it of CFG.posts) {
    var g = await wp('/wp-json/wp/v2/posts/' + it.id + '?context=edit&_fields=id,link,content')
    if (g.s !== 200) { console.log('❌', it.id, g.s); continue }
    var raw = g.j.content.raw, link = g.j.link; urls.push(link)
    if (MODO === 'verificar') continue
    if (raw.indexOf(MARCA) >= 0) { console.log('= ya estaba', it.id); continue }
    var bloque = '<p style="line-height:1.8;margin-bottom:16px;color:#2d3748;background:#f0f5fa;border-left:4px solid #2b6cb0;padding:12px 16px"><strong>Respuesta corta:</strong> ' + it.txt + '</p>\n\n'
    var duro = C.revisarDuro(bloque); if (duro.length) { console.log('❌ chequeo', it.id, duro); continue }
    var i = raw.search(/<p[\s>]/); if (i < 0) { console.log('❌ sin <p>', it.id); continue }
    var nuevo = raw.slice(0, i) + bloque + raw.slice(i)
    console.log((MODO === 'aplicar' ? '→ ' : '(prueba) ') + it.id + ' ' + link + ' +' + (nuevo.length - raw.length))
    if (MODO !== 'aplicar') continue
    var rf = path.join(RESP, 'respuesta-corta-post-' + it.id + '.json'); if (!fs.existsSync(rf)) fs.writeFileSync(rf, JSON.stringify({ id: it.id, raw: raw }))
    var w = await wp('/wp-json/wp/v2/posts/' + it.id, { content: nuevo }); console.log('   guardado', w.s, w.j && w.j.modified)
  }
  if (MODO === 'prueba') return
  for (var u of urls) { var r = await fetch(u + '?nc=' + Date.now(), { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh) Chrome/130' } }); var t = await r.text()
    var a = t.indexOf('Respuesta corta:'), h1 = t.indexOf('</h1>'); console.log('VERIF', r.status, 'respuesta corta', a > 0, 'tras H1', a > h1 && h1 > 0, u) }
  if (MODO === 'aplicar') { var r2 = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({ host: 'www.lablab.cl', key: KEY, keyLocation: 'https://www.lablab.cl/' + KEY + '.txt', urlList: urls }) }); console.log('IndexNow', r2.status, urls.length) }
})()
