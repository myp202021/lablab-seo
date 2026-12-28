// 28-12-2026: 10296 (/reinvencion-laboral-50-anos-7-pasos/) tenía la misma intención que /buscar-trabajo-50-chile/.
// 1) respalda, 2) suma los 7 pasos y la tabla a la que queda, 3) verifica en vivo, 4) solo si pasa: papelera (sin force) + 301 por
// _wp_old_slug y enlaces internos, 5) enlaza entre sí 10293 y /mejores-programas-coaching-ejecutivo-chile/.
// MODO=prueba (no guarda nada en WordPress) | aplicar. Se puede repetir sin duplicar cambios.
var fs = require('fs'), W = require('./lib/wp-proxy'), wp = W.wp
var MODO = process.env.MODO || 'prueba', APLICAR = MODO === 'aplicar'
var DIR = __dirname + '/../respaldos/2026-12-28-reinvencion-50/'
fs.mkdirSync(DIR, { recursive: true })
var VA = 10296, SV = 'reinvencion-laboral-50-anos-7-pasos', SQ = 'buscar-trabajo-50-chile'
var COACH = 10293, SCOACH = 'como-elegir-un-coaching-ejecutivo-en-santiago', SRANK = 'mejores-programas-coaching-ejecutivo-chile'
var ANCLA = 'reinventarse-7-pasos'
var A = 'style="color:#2b6cb0;font-weight:500;text-decoration:underline"'
var P = function (t) { return '<p style="line-height:1.8;margin-bottom:16px;color:#2d3748">' + t + '</p>\n' }
var H3 = function (t) { return '<h3 style="color:#2d3748;font-size:18px;margin:24px 0 12px">' + t + '</h3>\n' }
function seccion(tabla) {
  return '<h2 id="' + ANCLA + '" style="color:#1a365d;font-size:24px;margin:32px 0 16px;padding-bottom:8px;border-bottom:2px solid #e2e8f0">¿Cómo reinventarse laboralmente a los 50? 7 pasos en orden</h2>\n' +
    P('Reinventarse a los 50 resulta más simple si sigues una secuencia: primero sabes dónde estás, luego ajustas tus herramientas, después exploras opciones y al final sumas redes y apoyo. Cada paso incluye una prueba breve para saber si ya puedes avanzar al siguiente.') +
    H3('1. Haz un diagnóstico honesto de tu empleabilidad') +
    P('Revisa cuatro cosas: qué habilidades usas de verdad, cómo manejas las herramientas digitales de tu rubro, qué contactos siguen activos y qué cargo quieres ahora. <strong>Prueba:</strong> nombra tres fortalezas, tres brechas y el tipo de cargo, industria y renta que buscas. Si te cuesta, parte por aquí antes de tocar el CV.') +
    H3('2. Reposiciona tu CV y tu perfil digital') +
    P('Traduce tu trayectoria al lenguaje de los avisos que te interesan y usa en LinkedIn un titular que diga qué aportas, no solo tu último cargo. <strong>Prueba:</strong> pide a alguien con experiencia en selección que lea tu CV y te diga en una frase cuál es tu aporte. Más abajo ves cómo adaptarlo.') +
    H3('3. Identifica sectores y roles con demanda para tu perfil') +
    P('Lee avisos reales y anota qué cargos piden tu experiencia, qué certificaciones se repiten y qué renta ofrecen. Suma roles donde pesa la trayectoria, como la gerencia interina, la mentoría o la asesoría a directorios. <strong>Prueba:</strong> menciona tres industrias o roles donde calzas, cada uno con un aviso que lo confirme.') +
    H3('4. Cierra solo las brechas que te piden') +
    P('No necesitas aprender todo lo nuevo. Compara los requisitos de varios avisos del mismo rol, marca los que no cumples y elige formación para esos puntos. <strong>Prueba:</strong> cada curso que tomes responde a un requisito que viste en un aviso.') +
    H3('5. Cuéntale a tu red qué estás buscando') +
    P('Retoma el contacto con excolegas, exalumnos de tus programas y personas de tu gremio, y explica qué oportunidad buscas. <strong>Prueba:</strong> haz una lista de contactos relevantes y cuenta cuántos saben que estás en transición. Si la mayoría no lo sabe, todavía tienes red por activar.') +
    H3('6. Evalúa rutas distintas al empleo dependiente') +
    P('Además de la consultoría y el emprendimiento, considera la docencia o los directorios de empresas pequeñas. Antes de decidir, revisa tu situación financiera, tu tolerancia al riesgo y si tu reputación te ayuda a conseguir los primeros contratos. <strong>Prueba:</strong> si descartaste esta vía, que sea por una decisión informada.') +
    H3('7. Suma acompañamiento si no logras avanzar') +
    P('Un proceso de outplacement o de coaching de carrera aporta una mirada externa, práctica de entrevistas y apoyo al negociar una oferta. En Chile la ley no obliga a la empresa a ofrecerlo, así que puedes negociarlo al momento de tu salida o contratarlo por tu cuenta en <a href="/servicios-para-personas/" ' + A + '>servicios para personas</a>. <strong>Prueba:</strong> si pasan las semanas sin entrevistas ni un objetivo claro, es momento de pedir apoyo.') +
    H3('Resumen de los 7 pasos') + tabla + '\n'
}
var limpio = function (s) { return s.replace(/<(script|style)[\s\S]*?<\/\1>/gi, '').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ') }
async function porSlug(s) { var r = await wp('/wp-json/wp/v2/posts?slug=' + s + '&context=edit&status=publish'); if (r.s !== 200 || !r.j.length) throw new Error('no encontré /' + s + '/ ' + r.s); return r.j[0] }
async function vivo(ruta) { var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } }); return { s: r.status, t: await r.text() } }
function respaldar(p) { var f = DIR + p.id + '.json'; if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify(p, null, 1)); console.log('respaldo', p.id, p.slug, p.content.raw.length) }
function insertar(raw, marca, nuevo, antes) {
  if (raw.split(marca).length !== 2) throw new Error('marca x' + (raw.split(marca).length - 1) + ': ' + marca.slice(0, 80))
  return raw.replace(marca, function () { return antes ? nuevo + marca : marca + nuevo })
}
function revisar(html, nombre, slug, exige) {
  var h1 = (html.match(/<h1[\s>]/gi) || []).length, robots = (html.match(/<meta[^>]*name=.robots.[^>]*>/gi) || []).join(' ')
  var can = (html.match(/<link rel="canonical" href="([^"]+)/) || ['', ''])[1], txt = limpio(html), faqs = []
  ;(html.match(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g) || []).forEach(function (s) {
    try { var j = JSON.parse(s.replace(/^<[^>]+>|<\/script>$/g, '')); [].concat(j['@graph'] || j).forEach(function (o) { if (o['@type'] === 'FAQPage') faqs.push(o) }) } catch (e) { console.log('  JSON-LD inválido', e.message) }
  })
  var n = function (s) { return limpio(s).replace(/\s+([.,;:])/g, '$1').trim() }, T = n(html), malas = 0
  faqs.forEach(function (f) { f.mainEntity.forEach(function (q) { if (T.indexOf(n(q.name)) < 0 || T.indexOf(n(q.acceptedAnswer.text)) < 0) { malas++; console.log('  FAQ no calza con lo visible:', q.name) } }) })
  var faltan = exige.filter(function (e) { return html.indexOf(e) < 0 })
  var ok = h1 === 1 && !/noindex/i.test(robots) && can === 'https://www.lablab.cl/' + slug + '/' && faqs.length <= 1 && !malas && !faltan.length
  console.log('REVISIÓN', nombre, ok ? 'OK' : 'FALLA', '| h1', h1, '| robots', robots, '| canonical', can, '| FAQPage', faqs.length, 'sin calzar', malas, '| faltan', JSON.stringify(faltan))
  return ok
}
async function guardar(id, raw) { var u = await wp('/wp-json/wp/v2/posts/' + id + '?_fields=id,slug,status', { content: raw }); if (u.s !== 200) throw new Error('guardar ' + id + ' ' + u.s); console.log('guardado', JSON.stringify(u.j)) }
;(async function () {
  console.log('MODO', MODO)
  var va = (await wp('/wp-json/wp/v2/posts/' + VA + '?context=edit')).j, queda = await porSlug(SQ), coach = (await wp('/wp-json/wp/v2/posts/' + COACH + '?context=edit')).j, rank = await porSlug(SRANK)
  if (!va.content || !coach.content || coach.slug !== SCOACH) throw new Error('lectura inesperada')
  ;[va, queda, coach, rank].forEach(respaldar)
  // 1) contenido
  var tabla = (va.content.raw.match(/<table[\s\S]*?<\/table>/g) || []).filter(function (t) { return /Diagnóstico de empleabilidad/.test(t) })
  if (tabla.length !== 1) throw new Error('tablas ' + tabla.length)
  var H2 = /<h2[^>]*>\s*Actualización de habilidades y competencias\s*<\/h2>/, m = queda.content.raw.match(H2)
  if (!m) throw new Error('sin H2 de inserción')
  var nq = queda.content.raw.indexOf('id="' + ANCLA + '"') >= 0 ? queda.content.raw : insertar(queda.content.raw, m[0], seccion(tabla[0]), true)
  // 3) enlaces entre sí
  var mc = '<p style="line-height:1.8;margin-bottom:16px;color:#2d3748">Finalmente, es recomendable que el coaching incluya'
  var nc = coach.content.raw.indexOf('/' + SRANK + '/') >= 0 ? coach.content.raw : insertar(coach.content.raw, mc, P('Si ya tienes claros estos criterios y quieres revisar alternativas, compara los <a href="/' + SRANK + '/" ' + A + '>programas de coaching ejecutivo en Chile</a> según su enfoque y a quién se dirigen.'), true)
  var mr = 'referencias de éxito en el área específica que deseas mejorar.</p>'
  var nr = rank.content.raw.indexOf('/' + SCOACH + '/') >= 0 ? rank.content.raw : insertar(rank.content.raw, mr, '\n' + P('Si buscas en la capital, esta guía explica <a href="/' + SCOACH + '/" ' + A + '>cómo elegir un coaching ejecutivo en Santiago</a>, con qué preguntar sobre la formación y el método del coach.'), false)
  console.log('largos', SQ, queda.content.raw.length, '→', nq.length, '|', SCOACH, coach.content.raw.length, '→', nc.length, '|', SRANK, rank.content.raw.length, '→', nr.length)
  // enlaces internos a la vieja (posts y páginas)
  var re = new RegExp('(https?://(www\\.)?lablab\\.cl)?/' + SV + '/?(?=["\'#?\\s<])', 'g'), enl = []
  for (var tipo of ['posts', 'pages']) {
    var items = await W.todos('/wp-json/wp/v2/' + tipo + '?status=publish&context=edit&_fields=id,slug,content,meta')
    console.log(tipo, 'recorridos', items.length)
    items.forEach(function (it) {
      if (it.id === VA) return
      if (it.meta && JSON.stringify(it.meta).indexOf(SV) >= 0) console.log('  ⚠️ enlace en Elementor/meta', it.id)
      if (it.content.raw.replace(re, '') !== it.content.raw) { enl.push({ tipo: tipo, it: it }); console.log('  enlace a la vieja en', tipo, it.id, it.slug) }
    })
  }
  console.log('enlaces internos a la vieja:', enl.length)
  if (!APLICAR) {
    fs.mkdirSync('salida', { recursive: true }); fs.writeFileSync('salida/seccion.html', seccion(tabla[0]))
    console.log('PRUEBA: nada guardado en WordPress'); return
  }
  var pausa = function () { return new Promise(function (r) { setTimeout(r, 5000) }) }
  if (nq !== queda.content.raw) await guardar(queda.id, nq)
  await pausa()
  var v = await vivo('/' + SQ + '/?nc=' + Date.now())
  if (v.s !== 200 || !revisar(v.t, SQ, SQ, ['id="' + ANCLA + '"', '7. Suma acompañamiento', 'Activación de red'])) throw new Error('la página no pasó la verificación (' + v.s + '): NO se hace el 301')
  // 2) 301
  if (va.status === 'publish') {
    var d = await wp('/wp-json/wp/v2/posts/' + VA, null, 'DELETE'); if (d.s !== 200) throw new Error('papelera ' + d.s)
    console.log('papelera', VA)
    var b = await wp('/wp-json/wp/v2/posts/' + queda.id, { slug: SV }); console.log('toma de slug', b.s, b.j && b.j.slug)
    var c; for (var i = 0; i < 4; i++) { c = await wp('/wp-json/wp/v2/posts/' + queda.id, { slug: SQ }); if (c.s === 200 && c.j.slug === SQ) break; await pausa() }
    if (c.s !== 200 || c.j.slug !== SQ) throw new Error('GRAVE: vuelta de slug ' + c.s + ' ' + (c.j && c.j.slug))
    console.log('slug de vuelta', c.j.slug)
  } else console.log('10296 ya estaba en', va.status)
  for (var e of enl) { respaldar(e.it); var r2 = await wp('/wp-json/wp/v2/' + e.tipo + '/' + e.it.id, { content: e.it.content.raw.replace(re, 'https://www.lablab.cl/' + SQ + '/') }); console.log('enlace corregido', e.it.id, r2.s) }
  if (nc !== coach.content.raw) await guardar(COACH, nc)
  if (nr !== rank.content.raw) await guardar(rank.id, nr)
  await pausa()
  var ok = true, q = '?nc=' + Date.now()
  var x = await vivo('/' + SV + '/'), can = (x.t.match(/<link rel="canonical" href="([^"]+)/) || ['', ''])[1]
  console.log('VIEJA vía proxy (sigue redirecciones) →', x.s, '| canonical final', can); if (x.s !== 200 || can !== 'https://www.lablab.cl/' + SQ + '/') ok = false
  var dir = await W.enVivo('https://www.lablab.cl/' + SV + '/'); console.log('VIEJA directo →', dir.status, dir.headers.get('location') || '(sin location)')
  var est = await wp('/wp-json/wp/v2/posts/' + VA + '?context=edit&_fields=id,status,slug'); console.log('estado 10296', JSON.stringify(est.j)); if (est.j.status !== 'trash') ok = false
  for (var z of [[SQ, ['id="' + ANCLA + '"']], [SCOACH, ['/' + SRANK + '/"']], [SRANK, ['/' + SCOACH + '/"']]]) { var y = await vivo('/' + z[0] + '/' + q); console.log('vivo', z[0], y.s); if (y.s !== 200 || !revisar(y.t, z[0], z[0], z[1])) ok = false }
  console.log(ok ? 'TODO OK' : 'HAY FALLAS'); if (!ok) process.exitCode = 1
})().catch(function (e) { console.error('ERROR', e.message); process.exit(1) })
