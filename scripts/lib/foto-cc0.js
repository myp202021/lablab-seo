// foto-cc0.js — imagen destacada OBLIGATORIA y única para cada artículo (M&P, 2-12-2026).
// Mismo método que Wiseplan (19-11-2026): fotos CC0 de StockSnap/Nappy vía la API de Openverse, subidas a la biblioteca de
// medios del WordPress del cliente con alt en español y leyenda «CC0 · fuente · URL». Nunca se repite una foto en el sitio
// (busca en la biblioteca el código de la foto antes de subirla). Sin imagen no se publica.
// Copia canónica: ~/myp-gerente/barrido-contenido/lib/foto-cc0.js
//
//   var F = require('./lib/foto-cc0')
//   var mediaId = await F.fotoCC0({ fetch, sitio: WP_URL, auth: AUTH, prefijo: 'lablab', consultas: F.consultasPara(titulo, TEMAS_FOTO), alt: titulo })
//   if (!mediaId) { console.log('❌ Sin imagen destacada: no se publica'); process.exitCode = 1; return }
//   postBody.featured_media = mediaId
//
// wp (opcional): function(path, opts) → Response, para sitios que pasan por proxy (LabLab).

var UA = 'myp-agente/1.0 (+https://www.mulleryperez.cl)'
var EVITAR = /handshake|shaking hands|apple|iphone|macbook|logo|hospital|nude|bikini|gun|weapon|beer|wine|cigarette|smoking|halloween|christmas|dog|cat\b|shell|beach|flower/i

function normal(s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '') }

// temas: [[/regex sobre el título/, ['consulta en inglés', ...]], ...]; base: consultas de respaldo del rubro
function consultasPara(titulo, temas, base) {
  var t = normal(titulo), out = []
  ;(temas || []).forEach(function (x) { if (x[0].test(t)) out = out.concat(x[1]) })
  return out.concat(base || ['office', 'business meeting', 'laptop work', 'team work'])
}

// Respaldo directo a StockSnap (CC0), 23-12-2026: Openverse responde 429 a las IP compartidas de GitHub Actions y el artículo se quedaba sin foto.
var openverseCaido = false
async function buscarStockSnap(fetchFn, q, pagina) {
  try {
    var r
    for (var i = 0; i < 3; i++) { // el primer pedido a veces da 403: se reintenta
      r = await fetchFn('https://stocksnap.io/api/search-photos/' + encodeURIComponent(q) + '/relevance/desc/' + (pagina || 1), { headers: { 'User-Agent': UA } })
      if (r.ok) break
      await new Promise(function (ok) { setTimeout(ok, 3000) })
    }
    if (!r.ok) { console.log('  ⚠️ foto-cc0: StockSnap ' + r.status); return [] }
    return ((await r.json()).results || []).filter(function (x) { return /^[A-Z0-9]{10}$/.test(x.img_id) && x.img_width >= 1200 && x.img_width >= x.img_height * 1.2 && !EVITAR.test(String(x.tags || '')) }).map(function (x) {
      return { id: x.img_id.toLowerCase(), stocksnap: x.img_id, source: 'stocksnap', title: '', tags: String(x.tags || '').split(',').map(function (t) { return { name: t.trim() } }), url: 'https://cdn.stocksnap.io/img-thumbs/960w/' + x.img_id + '.jpg', foreign_landing_url: 'https://stocksnap.io/photo/' + x.img_id }
    })
  } catch (e) { console.log('  ⚠️ foto-cc0: StockSnap ' + e.message); return [] }
}
async function buscar(fetchFn, q, pagina) {
  if (openverseCaido) return buscarStockSnap(fetchFn, q, pagina)
  var u = 'https://api.openverse.org/v1/images/?q=' + encodeURIComponent(q) + '&license=cc0&source=stocksnap,nappy&page_size=20&page=' + (pagina || 1)
  try { var r = await fetchFn(u, { headers: { 'User-Agent': UA } }); if (!r.ok) { openverseCaido = true; console.log('  ⚠️ foto-cc0: Openverse ' + r.status + ', sigo con StockSnap'); return buscarStockSnap(fetchFn, q, pagina) } var j = await r.json(); return (j.results || []).filter(function (x) { return (x.width || 0) >= 1200 && (x.width || 0) >= (x.height || 0) * 1.2 && !EVITAR.test((x.title || '') + ' ' + (x.tags || []).map(function (t) { return t.name }).join(' ')) }) } catch (e) { return [] }
}

async function fotoCC0(o) {
  var fetchFn = o.fetch || fetch, pref = o.prefijo || 'blog'
  var wp = o.wp || function (path, opts) { opts = opts || {}; opts.headers = Object.assign({ Authorization: o.auth, 'User-Agent': 'Mozilla/5.0' }, opts.headers || {}); return fetchFn(o.sitio + path, opts) }
  var consultas = o.consultas && o.consultas.length ? o.consultas : ['office']
  for (var qi = 0; qi < consultas.length; qi++) {
    for (var pag = 1; pag <= 3; pag++) {
      var res = await buscar(fetchFn, consultas[qi], pag)
      for (var k = 0; k < res.length; k++) {
        var f = res[k], cod = pref + '-cc0-' + String(f.id).slice(0, 8)
        try {
          var ya = await (await wp('/wp-json/wp/v2/media?search=' + encodeURIComponent(f.stocksnap || cod) + '&_fields=id,slug')).json()
          if (Array.isArray(ya) && ya.length) continue // ya usada en este sitio
          var img = await fetchFn(f.url, { headers: { 'User-Agent': UA } }); if (!img.ok) continue
          var buf = Buffer.from(await img.arrayBuffer()); if (buf.length < 30000) continue
          var up = await wp('/wp-json/wp/v2/media', { method: 'POST', headers: { 'Content-Type': 'image/jpeg', 'Content-Disposition': 'attachment; filename="' + cod + '.jpg"' }, body: buf })
          var m = await up.json(); if (!m || !m.id) { console.log('  ⚠️ foto-cc0: subida rechazada ' + JSON.stringify(m).slice(0, 200)); continue }
          await wp('/wp-json/wp/v2/media/' + m.id, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ alt_text: String(o.alt || '').slice(0, 120), caption: 'CC0 · ' + (f.source || 'stocksnap') + ' · ' + (f.foreign_landing_url || f.url), title: String(o.alt || cod).slice(0, 90), description: cod }) })
          console.log('  🖼️ foto-cc0: ' + m.id + ' (' + consultas[qi] + ' · ' + (f.foreign_landing_url || f.url) + ')')
          return m.id
        } catch (e) { console.log('  ⚠️ foto-cc0: ' + e.message) }
      }
    }
  }
  if (!openverseCaido) { openverseCaido = true; console.log('  ⚠️ foto-cc0: sin fotos nuevas en Openverse, sigo con StockSnap'); return fotoCC0(o) }
  return 0
}

module.exports = { fotoCC0: fotoCC0, consultasPara: consultasPara }
