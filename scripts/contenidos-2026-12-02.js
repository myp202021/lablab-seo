// Revisión de contenidos 2-12-2026 (gerente SEO/GEO, pedido de Christopher «qué pasa con los contenidos»).
// MODO=diag (solo lectura: borradores/pendientes/programados desde el 25-11) | prueba (muestra los cambios sin guardar) | aplicar | revertir
// Cambios: solo la frase con cifra sin fuente (se conserva todo lo demás) y un bloque «Lee también» con enlaces internos.
// Respaldos en respaldos/2026-12-02/contenidos-respaldo.json (contenido raw original).
var fs = require('fs')
var fetch = require('node-fetch')
var CFG = JSON.parse(fs.readFileSync(__dirname + '/../data/contenidos-2026-12-02.json', 'utf8'))
var WP_URL = CFG.wp
var MODO = process.env.MODO || 'diag'
var AUTH = 'Basic ' + Buffer.from(process.env.WPU + ':' + process.env.WPP).toString('base64')
var RESP = 'respaldos/2026-12-02'
fs.mkdirSync(RESP, { recursive: true })
async function wp(path, body, method) {
  var h = { Authorization: AUTH, 'User-Agent': 'Mozilla/5.0 (compatible; MyP-Agente/1.0)' }
  if (body) h['Content-Type'] = 'application/json'
  var opts = { method: method || (body ? 'POST' : 'GET'), headers: h, body: body ? JSON.stringify(body) : undefined }, r
  if (process.env.PROXY_URL) { h['X-Proxy-Secret'] = process.env.PROXY_SECRET; h['X-WP-Path'] = path; r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', opts) }
  else r = await fetch(WP_URL + path, opts)
  var t = await r.text(); try { return { s: r.status, j: JSON.parse(t) } } catch (e) { return { s: r.status, j: t.slice(0, 300) } }
}
function bloque(links) {
  return '\n<p style="background:#f7fafc;border-left:4px solid #2b6cb0;padding:14px 18px;margin:24px 0;border-radius:0 8px 8px 0;"><strong>Lee también:</strong> ' +
    links.map(function (l) { return '<a href="' + l[0] + '" style="color:#2b6cb0;font-weight:500;text-decoration:underline">' + l[1] + '</a>' }).join(' · ') + '</p>\n'
}
;(async function () {
  console.log('MODO', MODO, WP_URL)
  var me = await wp('/wp-json/wp/v2/users/me?_fields=id'); console.log('users/me', me.s); if (me.s !== 200) throw new Error('sin acceso WP')
  if (MODO === 'diag') {
    for (var st of ['draft', 'pending', 'future', 'private']) {
      var r = await wp('/wp-json/wp/v2/posts?status=' + st + '&per_page=100&orderby=modified&_fields=id,date,modified,status,slug,title')
      var l = Array.isArray(r.j) ? r.j : []
      var rec = l.filter(function (p) { return (p.modified || p.date) >= '2026-11-25' })
      console.log('ESTADO ' + st + ': ' + l.length + ' en total, ' + rec.length + ' modificados desde 25-11')
      rec.forEach(function (p) { console.log('   ' + p.id + ' ' + p.date.slice(0, 10) + ' mod ' + p.modified.slice(0, 10) + ' ' + p.slug + ' | ' + (p.title.rendered || p.title.raw || '')) })
    }
    return
  }
  var RF = RESP + '/contenidos-respaldo.json'
  var resp = fs.existsSync(RF) ? JSON.parse(fs.readFileSync(RF, 'utf8')) : {}
  if (MODO === 'revertir') {
    for (var id of Object.keys(resp)) { var w = await wp('/wp-json/wp/v2/posts/' + id, { content: resp[id] }); console.log('restaurado', id, w.s) }
    return
  }
  for (var it of CFG.posts) {
    var g = await wp('/wp-json/wp/v2/posts/' + it.id + '?context=edit&_fields=id,link,content')
    if (g.s !== 200) { console.log('❌', it.id, g.s); continue }
    var raw = g.j.content.raw, nuevo = raw, log = []
    ;(it.reemplazos || []).forEach(function (rp) {
      var re = new RegExp(rp.de, 'g'), n = (nuevo.match(re) || []).length
      nuevo = nuevo.replace(re, rp.a); log.push('reemplazo «' + rp.de.slice(0, 50) + '» x' + n)
    })
    if (it.enlaces && it.enlaces.length) {
      var faltan = it.enlaces.filter(function (l) { return nuevo.indexOf('href="' + l[0] + '"') < 0 })
      if (faltan.length && nuevo.indexOf('Lee también:') < 0) {
        var m = nuevo.search(/<h2[^>]*>\s*(<[^>]+>)*\s*Conclusi/i)
        if (m < 0) m = nuevo.search(/<h2[^>]*>\s*(<[^>]+>)*\s*Preguntas frecuentes/i)
        nuevo = m < 0 ? nuevo + bloque(faltan) : nuevo.slice(0, m) + bloque(faltan) + nuevo.slice(m)
        log.push('enlaces +' + faltan.length + (m < 0 ? ' (al final)' : ' (antes de Conclusión/FAQ)'))
      }
    }
    console.log(it.id, g.j.link, log.join(' · '), nuevo === raw ? 'SIN CAMBIO' : 'CAMBIA')
    if (MODO === 'aplicar' && nuevo !== raw) {
      if (!resp[it.id]) resp[it.id] = raw
      fs.writeFileSync(RF, JSON.stringify(resp, null, 2))
      var u = await wp('/wp-json/wp/v2/posts/' + it.id, { content: nuevo }); console.log('   guardado', u.s)
    }
  }
  if (MODO === 'aplicar') { var pg = await wp('/wp-json/wp-super-cache/v1/cache', { all: true }); console.log('purga caché', pg.s) }
})().catch(function (e) { console.error(e); process.exit(1) })
