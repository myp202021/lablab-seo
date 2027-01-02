// Correcciones puntuales 19-12-2026 (gerente SEO/GEO): reemplazos literales en posts publicados, con respaldo y verificación.
// MODO=prueba (muestra conteos, no guarda) | aplicar. Config: data/reemplazos-2026-12-19.json {wp, posts:[{id, titulo?, alt_media?, extracto?, reemplazos:[[viejo, nuevo]], verificar:[texto que ya no debe estar]}]}
var fs = require('fs')
var FECHA = process.env.FECHA || '2026-12-19'
var CFG = JSON.parse(fs.readFileSync(__dirname + '/../data/reemplazos-' + FECHA + '.json', 'utf8'))
var MODO = process.env.MODO || 'prueba'
var AUTH = 'Basic ' + Buffer.from(process.env.WPU + ':' + process.env.WPP).toString('base64')
var RESP = 'respaldos/' + FECHA + '-correcciones'
fs.mkdirSync(RESP, { recursive: true })
async function wp(path, body, method, sinAuth) {
  var h = { 'User-Agent': 'Mozilla/5.0 (compatible; MyP-Agente/1.0)' }
  if (!sinAuth) h.Authorization = AUTH
  if (body) h['Content-Type'] = 'application/json'
  var opts = { method: method || (body ? 'POST' : 'GET'), headers: h, body: body ? JSON.stringify(body) : undefined }, r
  if (process.env.PROXY_URL) { h['X-Proxy-Secret'] = process.env.PROXY_SECRET; h['X-WP-Path'] = path; r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', opts) }
  else r = await fetch(CFG.wp + path, opts)
  var t = await r.text(); try { return { s: r.status, j: JSON.parse(t) } } catch (e) { return { s: r.status, j: t } }
}
;(async function () {
  console.log('MODO', MODO)
  var me = await wp('/wp-json/wp/v2/users/me?_fields=id'); console.log('users/me', me.s); if (me.s !== 200) throw new Error('sin acceso WP')
  for (var p of CFG.posts) {
    var r = await wp('/wp-json/wp/v2/' + (p.tipo || 'posts') + '/' + p.id + '?context=edit')
    if (r.s !== 200) throw new Error('post ' + p.id + ' ' + r.s)
    var c = r.j.content.raw, n = c, cambios = {}
    for (var par of p.reemplazos || []) { var k = n.split(par[0]).length - 1; console.log('  ' + p.id + ' x' + k + ' «' + par[0].slice(0, 70) + '»'); if (!k) throw new Error('no se encontró: ' + par[0].slice(0, 80)); n = n.split(par[0]).join(par[1]) }
    if (n !== c) cambios.content = n
    if (p.titulo && p.titulo !== r.j.title.raw) { cambios.title = p.titulo; console.log('  título: «' + r.j.title.raw + '» → «' + p.titulo + '»') }
    if (p.extracto && p.extracto !== r.j.excerpt.raw) { cambios.excerpt = p.extracto; console.log('  extracto: ' + p.extracto.length + ' caracteres') }
    if (MODO !== 'aplicar') continue
    // 2-1-2027: foto_stocksnap cambia la imagen destacada por una foto CC0 elegida a mano (la anterior queda en la biblioteca)
    if (p.foto_stocksnap) {
      var nom = 'lablab-cc0-' + p.foto_stocksnap.toLowerCase().slice(0, 8), img = await fetch('https://cdn.stocksnap.io/img-thumbs/960w/' + p.foto_stocksnap + '.jpg', { headers: { 'User-Agent': 'myp-agente/1.0' } })
      if (!img.ok) throw new Error('foto ' + img.status)
      var sub = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { method: 'POST', headers: { Authorization: AUTH, 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': '/wp-json/wp/v2/media', 'Content-Type': 'image/jpeg', 'Content-Disposition': 'attachment; filename="' + nom + '.jpg"' }, body: Buffer.from(await img.arrayBuffer()) })
      var med = await sub.json(); if (!med.id) throw new Error('subida rechazada ' + sub.status)
      await wp('/wp-json/wp/v2/media/' + med.id, { alt_text: p.foto_alt, caption: 'CC0 · StockSnap · https://stocksnap.io/photo/' + p.foto_stocksnap })
      cambios.featured_media = med.id; console.log('  imagen', r.j.featured_media, '→', med.id)
    }
    fs.writeFileSync(RESP + '/' + p.id + '.json', JSON.stringify({ id: p.id, featured_media: r.j.featured_media, title: r.j.title.raw, excerpt: r.j.excerpt.raw, content: c }, null, 1))
    var u = await wp('/wp-json/wp/v2/' + (p.tipo || 'posts') + '/' + p.id + '?_fields=id,status,modified,link', cambios)
    console.log('  actualizado', u.s, JSON.stringify(u.j).slice(0, 200))
    if (p.alt_media && r.j.featured_media) { var m = await wp('/wp-json/wp/v2/media/' + r.j.featured_media + '?_fields=id,alt_text', { alt_text: p.alt_media }); console.log('  alt imagen', m.s) }
    var v = await wp('/' + r.j.slug + '/?nc=' + Date.now(), null, 'GET', true), html = typeof v.j === 'string' ? v.j : ''
    console.log('  vivo', v.s, 'robots:', (html.match(/<meta[^>]*robots[^>]*>/i) || [''])[0], '| <title>', (html.match(/<title>([^<]*)/) || ['', ''])[1])
    for (var t of p.verificar || []) console.log('  sigue «' + t.slice(0, 60) + '»: ' + (html.indexOf(t) >= 0 ? 'SÍ (revisar)' : 'no'))
    for (var par2 of p.reemplazos || []) console.log('  nuevo presente «' + par2[1].slice(0, 50) + '»: ' + (html.indexOf(par2[1].slice(0, 50)) >= 0 ? 'sí' : 'NO (caché?)'))
  }
})().catch(function (e) { console.error(e.message); process.exitCode = 1 })
