// 1 dic 2026: /que-es-un-servicio-de-outplacement-y-que-ofrece-2/ daba 301 a ?p=9570 (borrador consolidado → 404), porque el
// _wp_old_slug «...-ofrece-2» quedó en 9570. WordPress borra un _wp_old_slug cuando el mismo post vuelve a usar ese slug estando
// publicado. Pasos: 9570 publicado con slug -2 → vuelve a borrador con su slug consolidado; luego 9222 toma -2 y vuelve al suyo.
var { wp } = require('./lib/wpmac')
var S = 'que-es-un-servicio-de-outplacement-y-que-ofrece-2'
;(async function () {
  var c = (await wp('/wp-json/wp/v2/posts/9570?context=edit')).j, p = (await wp('/wp-json/wp/v2/posts/9222?context=edit')).j
  console.log('antes', c.id, c.slug, c.status, '|', p.id, p.slug, p.status)
  var a = await wp('/wp-json/wp/v2/posts/9570', { status: 'publish', slug: S }); console.log('1', a.s, a.j.slug, a.j.status)
  var b = await wp('/wp-json/wp/v2/posts/9570', { status: 'draft', slug: c.slug }); console.log('2', b.s, b.j.slug, b.j.status)
  var d = await wp('/wp-json/wp/v2/posts/9222', { slug: S }); console.log('3', d.s, d.j.slug)
  var e = await wp('/wp-json/wp/v2/posts/9222', { slug: p.slug }); console.log('4', e.s, e.j.slug, e.j.status)
})()
