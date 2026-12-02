// 2-12-2026 (orden de Christopher, BRIEF barrido-contenido): duplicados por intención → se queda el de más clics/impresiones en GSC (sep–nov),
// el otro va a la PAPELERA (sin force) y su slug queda en _wp_old_slug del bueno → 301. Luego se corrigen los enlaces internos.
// Revertir: restaurar el post de la papelera (respaldo JSON en respaldos/2026-12-02-duplicados/) y devolverle su slug.
// Uso: node scripts/duplicados-2026-12-02.js (ver) | MODO=aplicar node scripts/duplicados-2026-12-02.js
var fs = require('fs'), wp = require('./lib/wpmac').wp
var PARES = [ // [se va, se queda]  (GSC 1-9 a 30-11)
  [9920, 9201], // /liderazgo-crisis-chile-2026-2/ 0 impr. («Líder A/B» inventados) → /liderazgo-crisis-chile-2026/ 1 clic 22 impr.
  [9592, 9265], // /como-implementar-un-programa-de-retiro-activo/ 7 impr. → /retiro-activo-programa-20260904/ 41 impr.
  [9707, 9588], // /que-es-la-recolocacion-laboral-y-como-se-gestiona/ 0 impr. → /como-se-realiza-la-recolocacion-laboral-en-chile/ 11 impr.
  [9716, 9262], // /como-planificar-un-retiro-activo-exitoso/ 0 impr. → /retiro-activo-jubilacion-2026/ 1 clic 80 impr.
  [9709, 9208], // /como-preparar-una-entrevista-de-trabajo-exitosa/ 0 impr. → /preparacion-entrevista-trabajo-20260817/ 1 clic 96 impr.
]
var DIR = __dirname + '/../respaldos/2026-12-02-duplicados/'
async function todos(tipo) {
  var out = []
  for (var p = 1; p < 15; p++) { var r = await wp('/wp-json/wp/v2/' + tipo + '?status=publish&context=edit&per_page=20&page=' + p + '&_fields=id,slug,content,meta'); if (!Array.isArray(r.j) || !r.j.length) break; out = out.concat(r.j); if (r.j.length < 20) break }
  return out
}
;(async function () {
  var aplicar = process.env.MODO === 'aplicar', mapa = {}
  for (var i = 0; i < PARES.length; i++) {
    var va = (await wp('/wp-json/wp/v2/posts/' + PARES[i][0] + '?context=edit')).j, queda = (await wp('/wp-json/wp/v2/posts/' + PARES[i][1] + '?context=edit')).j
    var sv = String(va.slug).replace(/__trashed$/, ''), sq = queda.slug
    mapa[sv] = sq
    console.log(va.id, va.status, '/' + sv + '/ →', queda.id, queda.status, '/' + sq + '/')
    if (!aplicar || va.status === 'trash') continue
    if (!fs.existsSync(DIR + va.id + '.json')) fs.writeFileSync(DIR + va.id + '.json', JSON.stringify(va, null, 1))
    var d = await wp('/wp-json/wp/v2/posts/' + va.id, null, 'DELETE')
    if (d.s !== 200) { console.log('✗ papelera', d.s, JSON.stringify(d.j).slice(0, 200)); process.exit(1) }
    var b = await wp('/wp-json/wp/v2/posts/' + queda.id, { slug: sv })
    if (b.s !== 200 || b.j.slug !== sv) console.log('✗ toma de slug', b.s, b.j && b.j.slug)
    var c = await wp('/wp-json/wp/v2/posts/' + queda.id, { slug: sq })
    console.log(c.s === 200 && c.j.slug === sq ? '  ✓ en papelera; ' + queda.id + ' vuelve a /' + sq + '/' : '  ✗ vuelta de slug ' + c.s + ' ' + (c.j && c.j.slug))
  }
  // Enlaces internos: recorre TODO lo publicado y busca los slugs viejos en content.raw (y avisa si están en _elementor_data)
  var n = 0
  for (var tipo of ['posts', 'pages']) {
    var items = await todos(tipo)
    for (var it of items) {
      var raw = it.content.raw, nuevo = raw
      Object.keys(mapa).forEach(function (sv) {
        var re = new RegExp('(https?://(www\\.)?lablab\\.cl)?/' + sv + '/?(?=["\'#?\\s<])', 'g')
        nuevo = nuevo.replace(re, 'https://www.lablab.cl/' + mapa[sv] + '/')
      })
      var el = it.meta && it.meta._elementor_data ? JSON.stringify(it.meta._elementor_data) : ''
      Object.keys(mapa).forEach(function (sv) { if (el.indexOf(sv) >= 0) console.log('  ⚠️ enlace en Elementor', tipo, it.id, sv) })
      if (nuevo !== raw) {
        var cuantos = Object.keys(mapa).reduce(function (a, sv) { return a + (raw.split('/' + sv).length - 1) }, 0)
        n += cuantos
        console.log('  enlace(s) a corregir en', tipo, it.id, it.slug, cuantos)
        if (aplicar) {
          if (!fs.existsSync(DIR + 'enlaces-' + it.id + '.json')) fs.writeFileSync(DIR + 'enlaces-' + it.id + '.json', JSON.stringify({ id: it.id, raw: raw }))
          var u = await wp('/wp-json/wp/v2/' + tipo + '/' + it.id, { content: nuevo }); console.log('   ', u.s === 200 ? '✓' : '✗ ' + u.s)
        }
      }
    }
  }
  console.log('enlaces internos a slugs viejos:', n)
})()
