// CTR 6 dic 2026: título SEO (título del post; el tema agrega « – LabLab») y meta descripción (extracto; la usa el plugin M&P)
// de 3 artículos con muchas impresiones y CTR bajo en Search Console (28 días). No toca el contenido ni la URL.
// Solo aplica si el propio artículo trata lo que promete la descripción (términos de control); si no, lo salta.
// MODO=diag (solo lectura) | aplicar. Luego verifica la página en vivo por el proxy (200, <title>, index, canónica).
var fs = require('fs')
var L = require('./lib/wp-proxy')
var CAMBIOS = [
 { slug: 'cobrar-seguro-cesantia-afc', titulo: 'Seguro de Cesantía AFC: Cómo Cobrarlo en Chile',
   extracto: 'Qué es la AFC, qué requisitos pide, qué causales de despido permiten cobrar el seguro de cesantía y cómo hacer el trámite paso a paso.',
   control: ['afc', 'requisit', 'causal', 'cobrar'] },
 { slug: 'articulo-161-necesidades-empresa-2026', titulo: 'Artículo 161: Despido por Necesidades de la Empresa',
   extracto: 'Qué dice el artículo 161 del Código del Trabajo, cuándo una empresa puede usar la causal necesidades de la empresa y qué indemnizaciones corresponden.',
   control: ['codigo del trabajo', 'necesidades de la empresa', 'indemnizacion'] },
 { slug: 'indemnizacion-despido-chile-2026', titulo: 'Indemnización por Años de Servicio 2026 en Chile',
   extracto: 'Cómo se calcula la indemnización por años de servicio en Chile en 2026, qué topes fija la ley y en qué casos de despido corresponde pagarla.',
   control: ['anos de servicio', 'tope', 'calcul', 'despido'] }
]
function norm(s) { return String(s || '').replace(/<[^>]+>/g, ' ').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase() }
;(async function () {
  var MODO = process.env.MODO || 'diag', respaldo = []
  for (var c of CAMBIOS) {
    if (c.titulo.length > 51 || c.extracto.length > 155) { console.log('✗ largo', c.slug, c.titulo.length, c.extracto.length); continue }
    var r = await L.wp('/wp-json/wp/v2/posts?slug=' + c.slug + '&context=edit&_fields=id,slug,status,title,excerpt,content,link')
    var p = Array.isArray(r.j) && r.j[0]
    if (!p) { console.log('✗ no se pudo leer', c.slug, r.s, JSON.stringify(r.j).slice(0, 200)); continue }
    var txt = norm(p.content.raw)
    var falta = c.control.filter(function (k) { return txt.indexOf(k) < 0 })
    var h = (p.content.raw.match(/<h[23][^>]*>.*?<\/h[23]>/gi) || []).map(function (x) { return x.replace(/<[^>]+>/g, '') })
    console.log('\n== ' + p.id + ' ' + p.slug + ' (' + p.status + ')\n  título antes: «' + p.title.raw + '»\n  extracto antes: «' + p.excerpt.raw + '»\n  título nuevo: «' + c.titulo + '» (' + c.titulo.length + ')\n  extracto nuevo: «' + c.extracto + '» (' + c.extracto.length + ')\n  encabezados: ' + h.join(' | ').slice(0, 900) + '\n  control faltante: ' + (falta.join(', ') || 'ninguno'))
    respaldo.push({ id: p.id, slug: p.slug, title: p.title.raw, excerpt: p.excerpt.raw, largoContenido: p.content.raw.length })
    if (MODO !== 'aplicar' || p.status !== 'publish' || falta.length) { console.log('  → no se aplica'); continue }
    var u = await L.wp('/wp-json/wp/v2/posts/' + p.id, { title: c.titulo, excerpt: c.extracto })
    var ok = u.s === 200
    console.log('  guardado', u.s, u.j && u.j.slug === p.slug ? 'slug igual' : 'SLUG CAMBIÓ?')
    c.aplicado = ok; c.link = p.link
  }
  fs.mkdirSync('respaldos/2026-12-06', { recursive: true })
  fs.writeFileSync('respaldos/2026-12-06/ctr-antes.json', JSON.stringify(respaldo, null, 1))
  console.log('\n== Verificación en vivo (por el proxy)')
  for (var c2 of CAMBIOS) {
    var raw = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': '/' + c2.slug + '/?nc=' + Date.now() } })
    var html = await raw.text()
    var t = (html.match(/<title>([^<]*)<\/title>/i) || [])[1]
    var rob = (html.match(/<meta name=['"]robots['"] content=['"]([^'"]*)/i) || [])[1]
    var can = (html.match(/<link rel=['"]canonical['"] href=['"]([^'"]*)/i) || [])[1]
    var des = (html.match(/<meta name="description" content="([^"]*)/i) || [])[1]
    console.log(c2.slug, '| HTTP', raw.status, '| title:', t, '| robots:', rob, '| canonical:', can, '| desc:', des)
  }
})()
