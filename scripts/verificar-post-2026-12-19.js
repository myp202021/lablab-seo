// Verificación de solo lectura de un post de LabLab vía el proxy (19-12-2026). Uso: node verificar-post-2026-12-19.js <id> <slug> <busqueda...>
var W = require('./lib/wp-proxy'), fs = require('fs')
async function vivo(ruta) { var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } }); return { s: r.status, t: await r.text() } }
;(async function () {
  var id = process.argv[2], slug = process.argv[3], busq = process.argv.slice(4)
  var p = await W.wp('/wp-json/wp/v2/posts/' + id + '?context=edit')
  var j = p.j
  console.log('REST', p.s, 'status', j.status, 'date', j.date, 'featured_media', j.featured_media, 'slug', j.slug)
  console.log('TITULO', j.title && j.title.raw)
  if (j.featured_media) { var m = await W.wp('/wp-json/wp/v2/media/' + j.featured_media + '?_fields=source_url,alt_text'); console.log('MEDIA', m.s, JSON.stringify(m.j)) }
  var v = await vivo('/' + slug + '/?nc=' + Date.now())
  console.log('VIVO', v.s, (v.t.match(/<meta[^>]*robots[^>]*>/gi) || []).join(' | '))
  console.log('OGIMG', (v.t.match(/<meta property="og:image" content="[^"]*"/i) || [''])[0])
  console.log('DATEPUB', (v.t.match(/"datePublished":"[^"]*"/) || [''])[0])
  var texto = (j.content && j.content.raw || '').replace(/<script[\s\S]*?<\/script>/g, '').replace(/<[^>]+>/g, '\n').replace(/\n\s*\n+/g, '\n')
  fs.mkdirSync('salida', { recursive: true }); fs.writeFileSync('salida/post-' + id + '.txt', texto); fs.writeFileSync('salida/post-' + id + '.json', JSON.stringify({ id: j.id, title: j.title, content: j.content && j.content.raw }, null, 1))
  fs.writeFileSync('salida/vivo-' + id + '.html', v.t) // 24-12-2026: HTML público, para abrir también páginas de estudios (el sitio da 403 fuera del proxy)
  // 2-1-2027: guarda también la imagen destacada, para mirar si es pertinente
  if (m && m.j && m.j.source_url) { var im = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': new URL(m.j.source_url).pathname } }); fs.writeFileSync('salida/imagen-' + id + '.jpg', Buffer.from(await im.arrayBuffer())); console.log('IMAGEN', im.status) }
  for (var q of busq) {
    var r = await W.wp('/wp-json/wp/v2/posts?search=' + encodeURIComponent(q) + '&per_page=30&_fields=id,date,slug,status')
    console.log('BUSQ', q, (Array.isArray(r.j) ? r.j : []).map(function (x) { return x.id + ' ' + x.date.slice(0, 10) + ' ' + x.slug }).join('\n  '))
  }
  var ult = await W.wp('/wp-json/wp/v2/posts?after=2026-12-17T00:00:00&per_page=10&_fields=id,date,slug,featured_media')
  console.log('RECIENTES', JSON.stringify(ult.j))
})()
