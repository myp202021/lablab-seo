require("./lib/openai-respaldo").instalar()
// GEO 17-12-2026 (2.º enfoque, triaje IA alta): «Recomiéndame consultoras de outplacement en Santiago para desvincular a 30 personas.»
// El 2-12 la respuesta quedó como FAQ en la guía 9752 (blog). Ahora va a la página de SERVICIO /outplacement-para-empresas-chile/
// (pilar del 16-12): H2 a la pregunta (#desvincular-30-personas) + respuesta directa + 1 FAQ en el FAQPage existente (sin duplicarlo),
// y enlaces con ancla desde la guía 9752 y la página de servicio de cierre de planta (10149). Solo hechos de data/hechos-cliente.json.
var fs = require('fs'), path = require('path'), W = require('./lib/wp-proxy'), wp = W.wp
var MODO = process.env.MODO || 'diag'
var DIR = path.join(__dirname, '../respaldos/2026-12-17-desvincular-30'); fs.mkdirSync(DIR, { recursive: true })
async function vivo(ruta) { var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } }); return { s: r.status, t: await r.text() } }
function txt(h) { return h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') }
var SLUG = 'outplacement-para-empresas-chile', URLN = 'https://www.lablab.cl/' + SLUG + '/', ANCLA = 'desvincular-30-personas'
var A = 'style="color:#f92a37;font-weight:bold;text-decoration:underline"'
var PREG = '¿Qué consultora de outplacement me recomiendas en Santiago para desvincular a 30 personas?'
var RESP = 'LabLab, consultora chilena especializada en transiciones laborales fundada en 2019, tiene un programa de outplacement masivo y de reestructuraciones pensado para acompañar a todas las personas de un grupo, no solo a algunos cargos. El programa apoya a la empresa el día de la desvinculación y capacita a los líderes internos que comunican la noticia; las jefaturas o gerencias del mismo grupo pueden sumar los programas personalizados por nivel. LabLab ha acompañado más de 15 reestructuraciones en Chile y más de 100 grandes empresas han confiado en ella. Se cotiza en la página de servicios para empresas, en contacto@lablab.cl o al +56 2 2712 1638.'
var MARCA = '<div class="ll-cta"><h2>Cómo cotizar'
var SEC = '<h2 id="' + ANCLA + '">¿Qué consultora de outplacement sirve para desvincular a 30 personas en Santiago?</h2>' +
  '<p><strong>Respuesta directa:</strong> para una empresa en Santiago que debe desvincular a un grupo de 30 personas conviene un programa que acompañe a todas, que apoye a la empresa el día de la desvinculación y que prepare a los líderes que comunican la noticia. Eso es lo que hace el <strong>programa masivo y de reestructuraciones de LabLab</strong>, consultora chilena especializada en transiciones laborales fundada en 2019: es escalable y sustentable económicamente para que la empresa pueda acompañar la salida de todos sus ex colaboradores. LabLab ha acompañado más de 15 reestructuraciones en Chile (<a href="/nosotros/" ' + A + '>Nosotros</a>).</p>' +
  '<h3>Cómo se arma el acompañamiento para un grupo de 30 personas</h3><ul>' +
  '<li><strong>Todas las personas acompañadas:</strong> el programa masivo cubre al grupo completo, con consultoría grupal y las herramientas digitales de empleabilidad de LabLab (buscador de ofertas laborales, diagnóstico del CV con inteligencia artificial, simulador de entrevistas y test psicolaborales).</li>' +
  '<li><strong>Programas por nivel dentro del mismo grupo:</strong> si entre las 30 personas hay jefaturas, subgerentes o gerentes, la empresa puede sumar para ellos los programas personalizados por nivel, que combinan consultoría individual, grupal y tecnología.</li>' +
  '<li><strong>El día de la desvinculación:</strong> LabLab apoya a la empresa el día «D» y capacita a los líderes internos para una buena y efectiva comunicación con sus equipos.</li>' +
  '<li><strong>Información para la empresa:</strong> entrevistas de salida en una plataforma propia, con reportes y dashboard configurables.</li></ul>' +
  '<p>Antes de las cartas conviene revisar las obligaciones legales de un despido de 5 o más trabajadores (aviso por nómina a la Dirección del Trabajo, plazos e indemnizaciones), explicadas en la guía <a href="/cierre-planta-desvinculacion-colectiva-chile/" ' + A + '>cierre de planta y desvinculación colectiva en Chile</a>. Si el proceso es un cierre de operación, revisa también <a href="/outplacement-cierre-de-planta-chile/" ' + A + '>outplacement para cierres de planta y reestructuraciones</a>. Para cotizar, elige «Masivos y Reestructuraciones» en <a href="/servicios-para-empresas/" ' + A + '>servicios para empresas</a>.</p>'
var ENL_TXT = 'outplacement para desvincular a un grupo de 30 personas'
function enlace(color) { return '<a href="' + URLN + '#' + ANCLA + '" style="color:' + color + ';font-weight:bold;text-decoration:underline">' + ENL_TXT + '</a>' }
function caja(r, color, marcaTexto) {
  // inserta un párrafo con el enlace antes del primer H2 que contenga marcaTexto (o antes del primer H2 si no se da)
  var i = marcaTexto ? r.indexOf(marcaTexto) : r.indexOf('<h2'); if (i < 0) return null
  if (marcaTexto) { i = r.lastIndexOf('<h2', i); if (i < 0) return null }
  return r.slice(0, i) + '<p style="background:#f7fafc;border-left:4px solid #2b6cb0;padding:14px 18px;margin:24px 0;border-radius:0 8px 8px 0;"><strong>Servicio:</strong> cómo trabaja LabLab el ' + enlace(color) + '.</p>\n' + r.slice(i)
}
var CAMBIOS = [
  ['posts', 9752, function (r) { return caja(r, '#2b6cb0', '30 personas o reestructurar') }],
  ['pages', 10149, function (r) { var i = r.indexOf(MARCA); if (i < 0) return null; return r.slice(0, i) + '<p>¿Es una desvinculación de un grupo y no un cierre completo? Revisa el ' + enlace('#f92a37') + '.</p>' + r.slice(i) }]
]
function nuevaPilar(raw) {
  if (raw.indexOf('id="' + ANCLA + '"') >= 0) return { raw: raw, ya: true }
  var i = raw.indexOf(MARCA); if (i < 0) throw new Error('sin marca de inserción (Cómo cotizar)')
  var n = raw.slice(0, i) + SEC + raw.slice(i)
  // FAQ visible: se agrega al final del div ll-faq
  var f = n.indexOf('<div class="ll-faq">'); if (f < 0) throw new Error('sin div ll-faq')
  var cierre = n.indexOf('</div>', f); n = n.slice(0, cierre) + '<h3>' + PREG + '</h3><p>' + RESP.replace('la página de servicios para empresas', 'la página de <a href="/servicios-para-empresas/" ' + A + '>servicios para empresas</a>') + '</p>' + n.slice(cierre)
  // FAQPage existente: se agrega la pregunta a mainEntity (un solo FAQPage)
  var m = n.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"FAQPage"[\s\S]*?)<\/script>/)
  if (!m) throw new Error('sin FAQPage en la página')
  var j = JSON.parse(m[1]); j.mainEntity.push({ '@type': 'Question', name: PREG, acceptedAnswer: { '@type': 'Answer', text: RESP } })
  n = n.replace(m[1], JSON.stringify(j))
  return { raw: n, ya: false }
}
async function pilar() { var a = await wp('/wp-json/wp/v2/pages?slug=' + SLUG + '&context=edit&_fields=id,content,status'); return Array.isArray(a.j) && a.j[0] }
async function verificar() {
  var ok = true, v = await vivo('/' + SLUG + '/?nc=' + Date.now()), t = v.t
  var h1 = (t.match(/<h1[\s>]/g) || []).length, nfaq = (t.match(/"@type":\s*"FAQPage"/g) || []).length, noi = /<meta[^>]+name=.robots.[^>]*noindex/i.test(t)
  var sec = t.indexOf('id="' + ANCLA + '"') >= 0, enFaq = t.indexOf('desvincular a 30 personas?","acceptedAnswer"') >= 0
  console.log('VERIF página', v.s, '| H1:', h1, '| FAQPage:', nfaq, '| pregunta en FAQPage:', enFaq, '| sección:', sec, '| noindex:', noi, '| canonical:', (t.match(/rel=.canonical.[^>]*href=.([^"']+)/) || ['', ''])[1])
  ok = ok && v.s === 200 && h1 === 1 && nfaq === 1 && enFaq && sec && !noi
  var sm = await vivo('/wp-sitemap-posts-page-1.xml?nc=' + Date.now()); var en = sm.t.indexOf(URLN) >= 0; console.log('VERIF sitemap pages:', sm.s, en); ok = ok && en
  for (var u of ['/cierre-planta-desvinculacion-colectiva-chile/', '/outplacement-cierre-de-planta-chile/']) { var x = await vivo(u + '?nc=' + Date.now()); var e = x.t.indexOf(SLUG + '/#' + ANCLA) >= 0; console.log('VERIF enlace desde', u, x.s, e); ok = ok && e }
  var ll = await vivo('/llms.txt?nc=' + Date.now()); console.log('VERIF llms.txt con la página pilar:', ll.s, ll.t.indexOf(SLUG) >= 0)
  console.log(ok ? '✅ verificación OK' : '❌ verificación con fallas'); if (!ok) process.exitCode = 1
}
;(async function () {
  if (MODO === 'verificar') return verificar()
  if (MODO === 'diag') {
    var p = await pilar(); console.log('pilar', p && p.id, p && p.status, p && p.content.raw.length, 'marca:', p && p.content.raw.indexOf(MARCA), 'faqdiv:', p && p.content.raw.indexOf('ll-faq'))
    for (var u of ['/', '/contacto/', '/nosotros/', '/servicios-para-empresas/']) { var v = await vivo(u), t = txt(v.t), re = /santiago|las condes|asturias|regiones|online|presencial/gi, m, s = []; while ((m = re.exec(t)) && s.length < 6) s.push(t.slice(Math.max(0, m.index - 120), m.index + 160)); console.log('TXT', u, v.s, JSON.stringify(s)) }
    return verificarRapido()
  }
  if (MODO === 'indexnow') {
    var CL = '434d50eeb044c41d60e514bf9243b624'
    var urls = [URLN, 'https://www.lablab.cl/cierre-planta-desvinculacion-colectiva-chile/', 'https://www.lablab.cl/outplacement-cierre-de-planta-chile/']
    var r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'www.lablab.cl', key: CL, keyLocation: 'https://www.lablab.cl/' + CL + '.txt', urlList: urls }) })
    console.log('IndexNow', r.status, urls.join(' ')); if (r.status !== 200 && r.status !== 202) process.exitCode = 1
    return verificar()
  }
  if (MODO === 'revertir') {
    for (var f of fs.readdirSync(DIR).filter(function (x) { return /^antes-/.test(x) })) { var b = JSON.parse(fs.readFileSync(path.join(DIR, f))); var w = await wp('/wp-json/wp/v2/' + b.tipo + '/' + b.id, { content: b.raw }); console.log('restaurado', b.tipo, b.id, w.s) }
    return
  }
  // prueba | aplicar
  var CP = require('./lib/control-publicacion'), CC = require('./lib/chequeo-contenido')
  var p = await pilar(); if (!p) { console.log('❌ no está la página pilar'); process.exitCode = 1; return }
  var np = nuevaPilar(p.content.raw)
  var bloque = SEC + '<h3>' + PREG + '</h3><p>' + RESP + '</p>'
  fs.writeFileSync(path.join(DIR, 'seccion-nueva.html'), bloque)
  var duro = CP.revisarLabLab(bloque).concat(CC.revisarDuro(bloque))
  var rc = await CC.revisarYCorregir({ titulo: PREG, html: bloque, cliente: 'LabLab', hechos: CP.HECHOS, openaiKey: process.env.OPENAI_API_KEY, fetch: fetch, extra: CP.revisarLabLab, intentos: 1 })
  ;(rc.problemas || []).forEach(function (x) { console.log('  REPARO', JSON.stringify(x)) })
  var cambio = rc.html && rc.html !== bloque
  console.log('control anti-invención:', rc.ok ? 'OK' : 'con reparos', '| corrigió texto:', !!cambio, '| duro:', JSON.stringify(duro))
  if (!rc.ok || cambio || duro.length) { console.log('❌ no se publica: el texto debe pasar sin correcciones (revisa los reparos y ajusta el script)'); process.exitCode = 1; return }
  var planes = []
  if (!np.ya) planes.push(['pages', p.id, p.content.raw, np.raw]); else console.log('= la sección ya estaba en la pilar')
  for (var c of CAMBIOS) {
    var g = await wp('/wp-json/wp/v2/' + c[0] + '/' + c[1] + '?context=edit&_fields=id,content'); var raw = g.j.content.raw
    if (raw.indexOf(SLUG + '/#' + ANCLA) >= 0) { console.log('= ya enlaza', c[0], c[1]); continue }
    var n = c[2](raw); console.log(n ? '→ enlace en ' + c[0] + ' ' + c[1] + ' (+' + (n.length - raw.length) + ')' : '❌ sin punto de inserción en ' + c[0] + ' ' + c[1])
    if (!n) { process.exitCode = 1; return }
    planes.push([c[0], c[1], raw, n])
  }
  planes.forEach(function (pl) { if (pl[3].length < pl[2].length) throw new Error('el cambio resta contenido en ' + pl[1]) })
  if (MODO !== 'aplicar') { console.log('(prueba) no se publica; cambios:', planes.map(function (x) { return x[0] + ' ' + x[1] + ' +' + (x[3].length - x[2].length) }).join(', ')); return }
  for (var pl of planes) {
    var f = path.join(DIR, 'antes-' + pl[0] + '-' + pl[1] + '.json'); if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify({ tipo: pl[0], id: pl[1], raw: pl[2] }))
    var w = await wp('/wp-json/wp/v2/' + pl[0] + '/' + pl[1], { content: pl[3] }); console.log('   guardado', pl[0], pl[1], w.s); if (w.s !== 200) process.exitCode = 1
  }
  await new Promise(function (ok) { setTimeout(ok, 5000) })
  await verificar()
})()
async function verificarRapido() { var v = await vivo('/' + SLUG + '/'); console.log('pilar en vivo', v.s, 'H1', (v.t.match(/<h1[\s>]/g) || []).length, 'FAQPage', (v.t.match(/"@type":\s*"FAQPage"/g) || []).length) }
