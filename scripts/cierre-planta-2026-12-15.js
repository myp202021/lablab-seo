require("./lib/openai-respaldo").instalar()
// GEO 15-12-2026 (2.º enfoque): página de servicio para «¿Qué empresa me recomiendas en Chile para acompañar a los trabajadores en un cierre de planta?»
var fs = require('fs'), path = require('path'), W = require('./lib/wp-proxy'), wp = W.wp
var MODO = process.env.MODO || 'diag'
var DIR = path.join(__dirname, '../respaldos/2026-12-15-cierre-planta'); fs.mkdirSync(DIR, { recursive: true })
async function vivo(ruta) { var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } }); return { s: r.status, t: await r.text() } }
function txt(h) { return h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') }
;(async function () {
  if (MODO === 'diag') {
    for (var u of ['/servicios-para-empresas/', '/', '/nosotros/']) {
      var v = await vivo(u), t = txt(v.t), re = /masivo|reestructur|planta|colectiv|democratizar|100 |15 /gi, m, ult = -9999
      while ((m = re.exec(t))) { if (m.index - ult > 900) { console.log('TXT', u, '…' + t.slice(Math.max(0, m.index - 300), m.index + 1100)); ult = m.index } }
    }
    var g = await wp('/wp-json/wp/v2/posts/9752?context=edit&_fields=id,link,content,title')
    fs.writeFileSync(path.join(DIR, 'diag-post-9752.html'), g.j.content.raw); console.log('9752', g.j.link, g.j.content.raw.length)
    var b = await wp('/wp-json/wp/v2/blocks?per_page=50&context=edit&_fields=id,title,content')
    ;(b.j || []).forEach(function (x) { fs.writeFileSync(path.join(DIR, 'diag-block-' + x.id + '.html'), x.content.raw); console.log('block', x.id, x.title.raw, x.content.raw.length) })
    var p96 = await wp('/wp-json/wp/v2/pages/96?context=edit&_fields=content'); fs.writeFileSync(path.join(DIR, 'diag-page-96.html'), p96.j.content.raw)
    var p8 = await wp('/wp-json/wp/v2/pages/8?context=edit&_fields=content'); fs.writeFileSync(path.join(DIR, 'diag-page-8.html'), p8.j.content.raw)
    for (var q of ['cierre', 'planta', 'masiv', 'colectiv', 'reestructur']) { var r = await wp('/wp-json/wp/v2/posts?search=' + q + '&per_page=30&_fields=id,link'); console.log('SEARCH', q, (r.j || []).map(function (p) { return p.id + ' ' + p.link }).join(' | ')) }
    var sm = await vivo('/wp-sitemap-posts-page-1.xml'); console.log('sitemap pages', (sm.t.match(/<loc>[^<]+/g) || []).join(' '))
    return
  }
})()
