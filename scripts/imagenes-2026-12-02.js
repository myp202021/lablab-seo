// 2-12-2026 (BRIEF barrido-contenido): todo post publicado con imagen destacada; fotos CC0 reales (foto-cc0), nunca IA.
// También reemplaza las destacadas generadas por IA (PNG 1024x1024 del agente de rankings) por fotos CC0; los medios viejos NO se borran.
// Uso: node scripts/imagenes-2026-12-02.js (ver) | MODO=aplicar … | IDS=… para rehacer posts concretos (descarta la foto actual).
var fs = require('fs'), wpmac = require('./lib/wpmac'), F = require('./lib/foto-cc0'), T = require('./lib/temas-foto')
var cp = require('child_process')
var P = cp.execFileSync('security', ['find-generic-password', '-s', 'MyP · LabLab · WordPress app password', '-w']).toString().trim()
var AUTH = 'Basic ' + Buffer.from('contacto@mulleryperez.cl:' + P).toString('base64')
var LOG = __dirname + '/../respaldos/2026-12-02-imagenes.json'
;(async function () {
  var log = fs.existsSync(LOG) ? JSON.parse(fs.readFileSync(LOG, 'utf8')) : {}
  var IDS = process.env.IDS ? process.env.IDS.split(',').map(Number) : null
  var lista = []
  for (var p = 1; p < 10; p++) { var r = await wpmac.wp('/wp-json/wp/v2/posts?status=publish&per_page=20&page=' + p + '&_fields=id,slug,title,featured_media'); if (!Array.isArray(r.j) || !r.j.length) break; lista = lista.concat(r.j); if (r.j.length < 20) break }
  for (var x of lista) {
    var motivo = null
    if (IDS) { if (IDS.indexOf(x.id) >= 0) motivo = 'rehacer' } else if (!x.featured_media) motivo = 'sin imagen'
    else { var m = (await wpmac.wp('/wp-json/wp/v2/media/' + x.featured_media + '?_fields=source_url,media_details')).j; if (m && /\/2026\/\d\d\/[^/]*-\d{13}\.png$/.test(m.source_url || '') && m.media_details && m.media_details.width === 1024 && m.media_details.height === 1024) motivo = 'imagen IA ' + x.featured_media }
    if (!motivo) continue
    var titulo = x.title.rendered.replace(/&#8211;/g, '–').replace(/&#8217;/g, '’').replace(/&#[0-9]+;|&\w+;/g, '')
    console.log(x.id, x.slug, '·', motivo)
    if (process.env.MODO !== 'aplicar') continue
    var id = await F.fotoCC0({ fetch: fetch, sitio: 'https://www.lablab.cl', auth: AUTH, prefijo: 'lablab', consultas: F.consultasPara(titulo, T.TEMAS, T.BASE), alt: titulo })
    if (!id) { console.log('  ✗ sin foto'); continue }
    var u = await wpmac.wp('/wp-json/wp/v2/posts/' + x.id, { featured_media: id })
    log[x.id] = { slug: x.slug, antes: x.featured_media, ahora: id, motivo: motivo }
    fs.writeFileSync(LOG, JSON.stringify(log, null, 1))
    console.log('  ', u.s === 200 ? '✓ destacada ' + id : '✗ ' + u.s)
  }
})()
