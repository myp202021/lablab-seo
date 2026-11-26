// 26 nov 2026: 9745 (/mejores-practicas-desvincular-empleados-2/, 24 nov) repite 9735 (/mejores-practicas-desvincular-empleados/, 20 nov).
// Mismo mecanismo que duplicados-2026-11-18.js (autorizado 18 nov): copia → BORRADOR "<slug>-consolidado"; la principal toma el
// slug de la copia y vuelve al suyo → _wp_old_slug → 301. Revertir: republicar 9745 con slug mejores-practicas-desvincular-empleados-2.
// Uso: node scripts/duplicados-2026-11-26.js (ver) | MODO=aplicar node scripts/duplicados-2026-11-26.js
var fs = require('fs'), cp = require('child_process')
var P = cp.execFileSync('security', ['find-generic-password', '-s', 'MyP · LabLab · WordPress app password', '-w']).toString().trim()
var A = 'Basic ' + Buffer.from('contacto@mulleryperez.cl:' + P).toString('base64')
async function wp(path, body) {
  var r = await fetch('https://www.lablab.cl' + path, { method: body ? 'POST' : 'GET', headers: { Authorization: A, 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 (Macintosh) Chrome/130' }, body: body ? JSON.stringify(body) : undefined })
  var t = await r.text(); try { return { s: r.status, j: JSON.parse(t) } } catch (e) { return { s: r.status, j: t.slice(0, 300) } }
}
var PRINCIPAL = 9735, COPIA = 9745
;(async function () {
  var dir = __dirname + '/../respaldos/2026-11-26/'
  var pr = (await wp('/wp-json/wp/v2/posts/' + PRINCIPAL + '?context=edit')).j, co = (await wp('/wp-json/wp/v2/posts/' + COPIA + '?context=edit')).j
  if (!fs.existsSync(dir + 'dup-posts.json')) fs.writeFileSync(dir + 'dup-posts.json', JSON.stringify([pr, co], null, 1))
  console.log('principal', pr.id, pr.slug, pr.status, '| copia', co.id, co.slug, co.status)
  var buscar = await wp('/wp-json/wp/v2/search?search=' + encodeURIComponent(co.slug) + '&per_page=50')
  console.log('links internos a la copia (búsqueda):', Array.isArray(buscar.j) ? buscar.j.map(function (x) { return x.id + ' ' + x.url }).join(' | ') : buscar.s)
  if (process.env.MODO !== 'aplicar') return
  var sc = co.slug, sp = pr.slug
  var a = await wp('/wp-json/wp/v2/posts/' + COPIA, { status: 'draft', slug: sc + '-consolidado' })
  if (a.s !== 200) { console.log('✗ paso 1', a.s); process.exit(1) }
  var b = await wp('/wp-json/wp/v2/posts/' + PRINCIPAL, { slug: sc })
  if (b.s !== 200 || b.j.slug !== sc) { console.log('✗ paso 2 → restaurando', b.s, b.j.slug); await wp('/wp-json/wp/v2/posts/' + PRINCIPAL, { slug: sp }); await wp('/wp-json/wp/v2/posts/' + COPIA, { status: 'publish', slug: sc }); process.exit(1) }
  var c = await wp('/wp-json/wp/v2/posts/' + PRINCIPAL, { slug: sp })
  console.log(c.s === 200 && c.j.slug === sp ? '✓ copia en borrador, principal en /' + sp + '/' : '✗ paso 3 ' + c.s + ' ' + (c.j && c.j.slug))
})()
