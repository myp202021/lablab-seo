// 12-12-2026: el cron atrasado de GitHub + la corrida manual publicaron dos rankings con la misma intención
// (recolocación laboral = outplacement). Se queda el más antiguo; el nuevo va a la papelera (sin force) y su slug
// queda en _wp_old_slug del bueno → 301. Luego se corrigen enlaces internos al slug viejo.
// MODO=diag (lista posts desde el 10-12) | MODO=aplicar VA=<id que se va> QUEDA=<id que se queda> | MODO=ver URL=<url> (curl vía runner)
var fs = require('fs'), W = require('./lib/wp-proxy'), wp = W.wp
var DIR = __dirname + '/../respaldos/2026-12-12-duplicados/'
fs.mkdirSync(DIR, { recursive: true })
async function todos(tipo) {
  var out = []
  for (var p = 1; p < 30; p++) { var r = await wp('/wp-json/wp/v2/' + tipo + '?status=publish&context=edit&per_page=20&page=' + p + '&_fields=id,slug,content,meta'); if (!Array.isArray(r.j) || !r.j.length) break; out = out.concat(r.j); if (r.j.length < 20) break }
  return out
}
;(async function () {
  var modo = process.env.MODO || 'diag'
  if (modo === 'diag') {
    var r = await wp('/wp-json/wp/v2/posts?status=publish,draft,pending,future,trash&after=2026-12-09T00:00:00&per_page=50&context=edit&_fields=id,date,date_gmt,status,slug,link,title,categories,featured_media,content')
    if (!Array.isArray(r.j)) { console.log('✗', r.s, JSON.stringify(r.j).slice(0, 300)); process.exit(1) }
    r.j.forEach(function (p) { console.log(p.id, p.date_gmt, p.status, '/' + p.slug + '/', '|', p.title.raw, '| cat', p.categories.join(','), '| img', p.featured_media, '|', (p.content.raw || '').length, 'chars', '|', p.link) })
    var h2 = {}
    r.j.forEach(function (p) { h2[p.id] = ((p.content.raw || '').match(/<h2[^>]*>([\s\S]*?)<\/h2>/g) || []).map(function (h) { return h.replace(/<[^>]+>/g, '').trim() }) })
    console.log(JSON.stringify(h2, null, 1))
    return
  }
  if (modo === 'ver') {
    var u = process.env.URL, x = await W.enVivo(u)
    console.log('curl directo', u, '→', x.status, x.headers.get('location') || '')
    // Vía proxy (IP de Vercel, sigue redirecciones): si el post viejo está en la papelera y la página responde con el canonical del
    // bueno, WordPress redirigió por _wp_old_slug (sin redirección sería 404).
    var ruta = u.replace(/^https?:\/\/[^/]+/, '')
    var pr = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } })
    var h = await pr.text(), can = (h.match(/<link[^>]+rel=["']canonical["'][^>]*>/i) || [''])[0], tit = (h.match(/<title>([^<]*)<\/title>/i) || ['', ''])[1]
    console.log('vía proxy', ruta, '→', pr.status, '| canonical:', (can.match(/href=["']([^"']+)/) || ['', ''])[1], '| title:', tit)
    var api = await wp('/wp-json/wp/v2/posts?slug=' + ruta.replace(/\//g, '') + '&_fields=id,status')
    console.log('REST posts con ese slug publicados:', JSON.stringify(api.j))
    return
  }
  var VA = +process.env.VA, QUEDA = +process.env.QUEDA
  if (!VA || !QUEDA) { console.log('falta VA/QUEDA'); process.exit(1) }
  var va = (await wp('/wp-json/wp/v2/posts/' + VA + '?context=edit')).j, queda = (await wp('/wp-json/wp/v2/posts/' + QUEDA + '?context=edit')).j
  var sv = String(va.slug).replace(/__trashed$/, ''), sq = queda.slug, mapa = {}
  mapa[sv] = sq
  console.log(va.id, va.status, '/' + sv + '/ →', queda.id, queda.status, '/' + sq + '/')
  if (va.status !== 'trash') {
    if (!fs.existsSync(DIR + va.id + '.json')) fs.writeFileSync(DIR + va.id + '.json', JSON.stringify(va, null, 1))
    var d = await wp('/wp-json/wp/v2/posts/' + va.id, null, 'DELETE')
    if (d.s !== 200) { console.log('✗ papelera', d.s, JSON.stringify(d.j).slice(0, 200)); process.exit(1) }
    var b = await wp('/wp-json/wp/v2/posts/' + queda.id, { slug: sv })
    if (b.s !== 200 || b.j.slug !== sv) console.log('✗ toma de slug', b.s, b.j && b.j.slug)
    var c = await wp('/wp-json/wp/v2/posts/' + queda.id, { slug: sq })
    console.log(c.s === 200 && c.j.slug === sq ? '  ✓ en papelera; ' + queda.id + ' vuelve a /' + sq + '/' : '  ✗ vuelta de slug ' + c.s + ' ' + (c.j && c.j.slug))
  }
  var n = 0
  for (var tipo of ['posts', 'pages']) {
    var items = await todos(tipo)
    for (var it of items) {
      var raw = it.content.raw, nuevo = raw
      Object.keys(mapa).forEach(function (s) {
        var re = new RegExp('(https?://(www\\.)?lablab\\.cl)?/' + s + '/?(?=["\'#?\\s<])', 'g')
        nuevo = nuevo.replace(re, 'https://www.lablab.cl/' + mapa[s] + '/')
      })
      var el = it.meta && it.meta._elementor_data ? JSON.stringify(it.meta._elementor_data) : ''
      Object.keys(mapa).forEach(function (s) { if (el.indexOf(s) >= 0) console.log('  ⚠️ enlace en Elementor', tipo, it.id, s) })
      if (nuevo !== raw) {
        n++
        console.log('  enlace(s) corregidos en', tipo, it.id, it.slug)
        if (!fs.existsSync(DIR + 'enlaces-' + it.id + '.json')) fs.writeFileSync(DIR + 'enlaces-' + it.id + '.json', JSON.stringify({ id: it.id, raw: raw }))
        var u2 = await wp('/wp-json/wp/v2/' + tipo + '/' + it.id, { content: nuevo }); console.log('   ', u2.s === 200 ? '✓' : '✗ ' + u2.s)
      }
    }
  }
  console.log('items con enlaces al slug viejo:', n)
  var v = await W.enVivo('https://www.lablab.cl/' + sv + '/')
  console.log('curl /' + sv + '/ →', v.status, v.headers.get('location') || '')
})()
