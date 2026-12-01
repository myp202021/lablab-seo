// 1 dic 2026 (agente SEO/GEO M&P). Canibalización: 6 artículos responden «qué es el outplacement» y se reparten la búsqueda
// «outplacement» en Google (Search Console 1 sep–29 nov: «outplacement» 819 impresiones en posición 11,7 repartidas en varias URL).
// Se deja como principal 9222 (/outplacement-necesidad-2026/, la que más aparece: 796 impresiones, posición 9,4) y las otras 5 pasan a
// BORRADOR «<slug>-consolidado» con 301 a la principal (mismo método autorizado 18, 26 y 27 nov: la principal toma el slug de la copia
// y vuelve al suyo → _wp_old_slug → 301). El agente de blog cuenta borradores al deduplicar, así que no las vuelve a escribir.
// Revertir una: republicar la copia con su slug original (respaldo en respaldos/2026-12-01/consolidar-outplacement.json).
// Uso: node scripts/consolidar-outplacement-2026-12-01.js (ver) | MODO=aplicar node scripts/consolidar-outplacement-2026-12-01.js
var fs = require('fs'), { wp } = require('./lib/wpmac')
var PRINCIPAL = 9222, COPIAS = [9549, 9570, 9224, 9543, 9211]
;(async function () {
  var f = __dirname + '/../respaldos/2026-12-01/consolidar-outplacement.json'
  var pr = (await wp('/wp-json/wp/v2/posts/' + PRINCIPAL + '?context=edit')).j, cs = []
  for (var id of COPIAS) cs.push((await wp('/wp-json/wp/v2/posts/' + id + '?context=edit')).j)
  if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify([pr].concat(cs)))
  console.log('principal', pr.id, pr.slug, pr.status); cs.forEach(function (c) { console.log('copia', c.id, c.slug, c.status) })
  if (process.env.MODO !== 'aplicar') return
  var sp = pr.slug
  for (var co of cs) {
    if (co.status !== 'publish') { console.log('salto', co.id, co.status); continue }
    var sc = co.slug
    var a = await wp('/wp-json/wp/v2/posts/' + co.id, { status: 'draft', slug: sc + '-consolidado' })
    if (a.s !== 200) { console.log('✗ paso 1', co.id, a.s); process.exit(1) }
    var b = await wp('/wp-json/wp/v2/posts/' + PRINCIPAL, { slug: sc })
    if (b.s !== 200 || b.j.slug !== sc) { console.log('✗ paso 2 → restaurando', co.id, b.s, b.j.slug); await wp('/wp-json/wp/v2/posts/' + PRINCIPAL, { slug: sp }); await wp('/wp-json/wp/v2/posts/' + co.id, { status: 'publish', slug: sc }); process.exit(1) }
    var c = await wp('/wp-json/wp/v2/posts/' + PRINCIPAL, { slug: sp })
    console.log(c.s === 200 && c.j.slug === sp ? '✓ ' + sc + ' → /' + sp + '/' : '✗ paso 3 ' + c.s + ' ' + (c.j && c.j.slug))
  }
})()
