require('./lib/openai-respaldo').instalar()
// GEO 30-12-2026: refuerzo de /programas-preparacion-jubilacion-empresas-chile/ («Recomiéndame programas de preparación para la jubilación para empresas en Chile»).
var fs = require('fs'), path = require('path'), W = require('./lib/wp-proxy'), wp = W.wp
var MODO = process.env.MODO || 'diag'
var DIR = path.join(__dirname, '../respaldos/2026-12-30-jubilacion'); fs.mkdirSync(DIR, { recursive: true })
async function vivo(ruta) { var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } }); return { s: r.status, t: await r.text() } }
var QS = '?context=edit&status=publish&_fields=id,content,link,excerpt,title,date,modified'
async function porSlug(slug) { for (var t of ['pages', 'posts']) { var r = await wp('/wp-json/wp/v2/' + t + QS + '&slug=' + slug); if (Array.isArray(r.j) && r.j[0]) return { tipo: t, id: r.j[0].id, raw: r.j[0].content.raw, j: r.j[0] } } throw new Error('no encontrado: ' + slug) }
;(async function () {
  if (MODO === 'diag') {
    for (var u of (process.env.RUTAS || '').split(' ').filter(Boolean)) {
      if (u[0] === '/') { var v = await vivo(u); console.log(v.s, u, v.t.length); fs.writeFileSync(path.join(DIR, 'diag-' + u.replace(/[^a-z0-9]+/gi, '_') + '.html'), v.t); continue }
      var p = await porSlug(u); console.log(p.tipo, p.id, u, p.raw.length, p.j.date); fs.writeFileSync(path.join(DIR, 'diag-raw-' + u + '.json'), JSON.stringify(p.j))
    }
    return
  }
  throw new Error('modo no disponible: ' + MODO)
})().catch(function (e) { console.log('❌', e.message); process.exitCode = 1 })
