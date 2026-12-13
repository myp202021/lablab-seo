// GEO 13-12-2026 (2.º enfoque): URL propia para «programas de preparación para la jubilación para empresas en Chile».
// MODO=diag (solo lectura) | prueba | aplicar | verificar. Vía proxy de Vercel (el WAF bloquea las IP de Actions).
var fs = require('fs'), path = require('path'), W = require('./lib/wp-proxy'), wp = W.wp
var MODO = process.env.MODO || 'diag'
var DIR = path.join(__dirname, '../respaldos/2026-12-13-jubilacion'); fs.mkdirSync(DIR, { recursive: true })
async function vivo(ruta) {
  var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } })
  return { s: r.status, t: await r.text() }
}
function hs(raw) { return (raw.match(/<h[1-3][^>]*>[\s\S]*?<\/h[1-3]>/g) || []).map(function (h) { return h.replace(/<(?!\/?h\d)[^>]+>/g, '').trim() }) }
;(async function () {
  if (MODO === 'diag3') {
    for (var u of ['/servicios-para-empresas/', '/', '/servicios-para-personas/', '/nosotros/']) {
      var v = await vivo(u), t = v.t.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
      var re = /retiro|jubil|prejubil|pensi/gi, m, ult = -9999
      while ((m = re.exec(t))) { if (m.index - ult > 700) { console.log('TXT', u, '…' + t.slice(Math.max(0, m.index - 300), m.index + 900)); ult = m.index } }
    }
    var b = await wp('/wp-json/wp/v2/blocks/92?context=edit'); console.log('block92', b.s, JSON.stringify(b.j).slice(0, 300))
    var tipos = await wp('/wp-json/wp/v2/types?_fields=slug,rest_base'); console.log('types', JSON.stringify(tipos.j).slice(0, 800))
    return
  }
  if (MODO === 'diag2') {
    for (var id of [96, 8, 9503]) { var g = await wp('/wp-json/wp/v2/pages/' + id + '?context=edit&_fields=id,link,content,featured_media,template,parent,meta'); fs.writeFileSync(path.join(DIR, 'diag-page-' + id + '.html'), g.j.content.raw); console.log('page', id, g.j.featured_media, g.j.template, JSON.stringify(g.j.meta).slice(0, 300)) }
    for (var u of ['/estudios/impacto-outplacement-recolocacion-cadem/', '/servicios-para-empresas/', '/retiro-activo-programa-20260904/']) {
      var v = await vivo(u); var h1 = (v.t.match(/<h1[\s\S]*?<\/h1>/g) || [])
      console.log('VIVO', u, v.s, 'h1:', h1.length, h1.map(function (x) { return x.replace(/<[^>]+>/g, '').trim() }).join(' || '), '| ld:', (v.t.match(/"@type":"[A-Za-z]+"/g) || []).join(','), '| robots:', (v.t.match(/<meta name=.robots.[^>]*>/) || [''])[0])
      if (u.indexOf('estudios') > 0) fs.writeFileSync(path.join(DIR, 'vivo-estudio.html'), v.t)
    }
    var sm = await vivo('/wp-sitemap-posts-page-1.xml'); console.log('sitemap pages', sm.t.match(/<loc>[^<]+/g).join(' '))
    return
  }
  if (MODO === 'diag') {
    var pages = await W.todos('/wp-json/wp/v2/pages?status=publish&context=edit&_fields=id,slug,link,title,template,parent,content,meta', 20)
    pages.forEach(function (p) { var el = p.meta && p.meta._elementor_data; console.log('PAGE', p.id, p.link, '|', p.title.raw, '| tpl', p.template, '| raw', (p.content.raw || '').length, '| elementor', el ? String(JSON.stringify(el)).length : 0) })
    var rel = []
    for (var q of ['jubil', 'retiro', 'pension', 'prejubil']) {
      var r = await wp('/wp-json/wp/v2/posts?search=' + q + '&per_page=50&status=publish&_fields=id,link,title,date')
      ;(r.j || []).forEach(function (p) { if (!rel.find(function (x) { return x.id === p.id })) rel.push(p) })
    }
    rel.forEach(function (p) { console.log('POST', p.id, p.date, p.link, '|', p.title.rendered) })
    for (var id of [9265].concat(rel.filter(function (p) { return /retiro|jubil/i.test(p.link) }).map(function (p) { return p.id }))) {
      var g = await wp('/wp-json/wp/v2/posts/' + id + '?context=edit&_fields=id,link,content,categories,featured_media,meta')
      if (g.s !== 200) continue
      var raw = g.j.content.raw
      console.log('\n=== ', id, g.j.link, raw.length, 'chars | ld+json', (raw.match(/application\/ld\+json/g) || []).length, '| cat', g.j.categories, '| img', g.j.featured_media)
      console.log(hs(raw).join('\n'))
      fs.writeFileSync(path.join(DIR, 'diag-post-' + id + '.html'), raw)
    }
    var se = pages.find(function (p) { return p.slug === 'servicios-para-empresas' })
    if (se) { var t = JSON.stringify(se.meta && se.meta._elementor_data || '') ; var i = t.search(/retiro/i); console.log('\nservicios-para-empresas retiro en elementor:', i, t.slice(Math.max(0, i - 600), i + 1500)) }
    var cs = await wp('/wp-json/code-snippets/v1/snippets?per_page=100')
    console.log('\ncode-snippets', cs.s, Array.isArray(cs.j) ? cs.j.map(function (x) { return x.id + ':' + x.name + ':' + x.active }).join(' | ') : JSON.stringify(cs.j).slice(0, 200))
    var pl = await wp('/wp-json/wp/v2/plugins?_fields=plugin,status,version')
    console.log('plugins', pl.s, Array.isArray(pl.j) ? pl.j.map(function (x) { return x.plugin + ':' + x.status }).join(' | ') : JSON.stringify(pl.j).slice(0, 200))
    var ll = await vivo('/llms.txt'); console.log('llms.txt', ll.s, ll.t.length, /retiro-activo-programa/.test(ll.t))
    var home = await vivo('/'); var hi = home.t.search(/retiro/i); console.log('home', home.s, 'retiro en portada:', hi, home.t.slice(Math.max(0, hi - 300), hi + 400).replace(/\s+/g, ' '))
    var hrefs = (home.t.match(/href="https:\/\/www\.lablab\.cl\/[^"]*"/g) || []).filter(function (v, i, a) { return a.indexOf(v) === i }); console.log('enlaces portada:', hrefs.join(' '))
    var sm = await vivo('/wp-sitemap.xml'); console.log('sitemap', sm.s, sm.t.slice(0, 600))
    return
  }
})()
