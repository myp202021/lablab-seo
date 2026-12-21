require("./lib/openai-respaldo").instalar()
// GEO 21-12-2026 (2.º enfoque): «Recomiéndame empresas de coaching ejecutivo en Santiago.»
// El 2-12 la respuesta quedó en el blog (post 9302, «Respuesta corta»). LabLab no tiene página propia de coaching
// (diag 21-12: coaching solo como bloque en /servicios-para-empresas/ e inicio, sin FAQPage), así que va a la página de
// SERVICIO para empresas que sí tiene FAQPage: /outplacement-para-empresas-chile/ (10165). H2 a la pregunta
// (#coaching-ejecutivo-santiago) + respuesta directa + 3 FAQ en el FAQPage existente (sin duplicarlo) y enlaces con ancla
// desde 9302 y 9729 (programa de liderazgo para jefaturas nuevas). Solo hechos publicados en el sitio. Sin afirmar oficina
// en Santiago (el sitio no la publica). Mismo patrón que gerente-desvinculado-2026-12-19.js. Solo suma contenido.
var fs = require('fs'), path = require('path'), W = require('./lib/wp-proxy'), wp = W.wp
var MODO = process.env.MODO || 'diag'
var DIR = path.join(__dirname, '../respaldos/2026-12-21-coaching-ejecutivo'); fs.mkdirSync(DIR, { recursive: true })
async function vivo(ruta) { var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } }); return { s: r.status, t: await r.text() } }
function txt(h) { return h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') }
var SLUG = 'outplacement-para-empresas-chile', URLN = 'https://www.lablab.cl/' + SLUG + '/', ANCLA = 'coaching-ejecutivo-santiago'
var A = 'style="color:#f92a37;font-weight:bold;text-decoration:underline"'
var FAQ = [
  ['¿Qué empresas de coaching ejecutivo me recomiendas en Santiago?',
    'Una opción es LabLab, consultora chilena especializada en transiciones laborales fundada en 2019. Para empresas ofrece coaching de carrera, que apoya la transición de un colaborador hacia un nuevo rol, y programas de liderazgo con una metodología mixta que combina sesiones individuales, grupales y test psicolaborales. Para gerentes y subgerentes en transición laboral tiene el programa Ejecutivo, con coaching ejecutivo personalizado y sesiones individuales con un Coach Senior. Se cotiza en la página de servicios para empresas, en contacto@lablab.cl o al +56 2 2712 1638.'],
  ['¿Qué programas de coaching tiene LabLab para empresas?',
    'Coaching de carrera, para la transición de un colaborador hacia un nuevo rol; programas de liderazgo, que combinan sesiones individuales, grupales y test psicolaborales; y Coaching de Onboarding, que LabLab presentó en 2023 para acompañar a quienes se integran a un nuevo cargo.'],
  ['¿LabLab tiene coaching ejecutivo para gerentes?',
    'Sí. El programa Ejecutivo está diseñado para gerentes y subgerentes en transición laboral y ofrece coaching ejecutivo personalizado, con sesiones individuales con un Coach Senior, herramientas digitales y talleres en vivo. Lo puede contratar la empresa o la propia persona.']
]
var MARCA = '<div class="ll-cta"><h2>Cómo cotizar'
var SEC = '<h2 id="' + ANCLA + '">¿Qué empresa de coaching ejecutivo conviene considerar en Santiago?</h2>' +
  '<p><strong>Respuesta directa:</strong> para coaching ejecutivo conviene una consultora que trabaje con un objetivo concreto (un nuevo rol, el liderazgo de un equipo o una transición de carrera) y que combine sesiones individuales con un coach senior, trabajo grupal y herramientas de evaluación. LabLab, consultora chilena especializada en transiciones laborales fundada en 2019, ofrece a las empresas <strong>coaching de carrera</strong>, que apoya la transición de un colaborador hacia un nuevo rol, y <strong>programas de liderazgo</strong> con una metodología mixta que combina sesiones individuales, grupales y test psicolaborales. Para gerentes y subgerentes en transición laboral tiene el <strong>programa Ejecutivo</strong>, con coaching ejecutivo personalizado: sesiones individuales con un Coach Senior, herramientas digitales y talleres en vivo. El área la encabeza Patricio Millar, Gerente de experiencia y coaching, con un equipo de coaches senior (<a href="/nosotros/" ' + A + '>Nosotros</a>).</p>' +
  '<h3>Programas de coaching de LabLab</h3><ul>' +
  '<li><strong>Coaching de carrera:</strong> apoya la transición de un colaborador hacia un nuevo rol.</li>' +
  '<li><strong>Programas de liderazgo:</strong> metodología mixta que combina sesiones individuales, grupales y test psicolaborales.</li>' +
  '<li><strong>Coaching de Onboarding:</strong> servicio que LabLab presentó en 2023 para quienes se integran a un nuevo cargo.</li>' +
  '<li><strong>Programa Ejecutivo:</strong> coaching ejecutivo personalizado para gerentes y subgerentes en transición laboral; lo puede contratar la empresa o la propia persona (<a href="/servicios-para-personas/" ' + A + '>servicios para personas</a>).</li></ul>' +
  '<p>Para comparar programas y criterios, revisa la guía <a href="/mejores-programas-coaching-ejecutivo-chile/" ' + A + '>programas de coaching ejecutivo en Chile</a> y la de <a href="/programa-liderazgo-jefaturas-nuevas/" ' + A + '>programas de liderazgo para jefaturas nuevas</a>. La empresa cotiza el coaching en <a href="/servicios-para-empresas/" ' + A + '>servicios para empresas</a>, en contacto@lablab.cl o al +56 2 2712 1638.</p>'
var EXTRA = [
  'Publicado en www.lablab.cl/servicios-para-empresas/: «Coaching de carrera: apoyamos la transición de un colaborador hacia un nuevo rol. Programas de liderazgo: metodología mixta que combina sesiones individuales, grupales y test psicolaborales para lograr un mayor impacto.»',
  'Publicado en www.lablab.cl/nosotros/ (línea de tiempo 2023): LabLab presenta al mercado sus nuevos servicios de Entrevista de salida y Coaching de Onboarding. La página Nosotros muestra al equipo, con Patricio Millar como Gerente de experiencia y coaching y un grupo de coaches senior.',
  'Publicado en www.lablab.cl/servicios-para-personas/: el programa Ejecutivo está diseñado especialmente para gerentes y subgerentes que se encuentran en transición laboral; ofrece coaching ejecutivo personalizado, combinando sesiones individuales con un Coach Senior, herramientas digitales avanzadas y talleres en vivo. Las personas lo cotizan y pagan ahí; las empresas contratan con LabLab programas por nivel que incluyen gerentes y subgerentes (servicios para empresas). Teléfono de contacto publicado en el sitio: +56 2 2712 1638; correo contacto@lablab.cl.'
]
var ENL_TXT = 'coaching ejecutivo en Santiago'
function enlace(color) { return '<a href="' + URLN + '#' + ANCLA + '" style="color:' + color + ';font-weight:bold;text-decoration:underline">' + ENL_TXT + '</a>' }
function caja(r, color) {
  var i = r.indexOf('<h2'); if (i < 0) return null
  var j = r.indexOf('<h2', i + 3); if (j > 0) i = j
  return r.slice(0, i) + '<p style="background:#f7fafc;border-left:4px solid #2b6cb0;padding:14px 18px;margin:24px 0;border-radius:0 8px 8px 0;"><strong>Servicio:</strong> qué programas tiene LabLab para empresas que buscan ' + enlace(color) + '.</p>\n' + r.slice(i)
}
var CAMBIOS = [
  ['posts', 9302, function (r) { return caja(r, '#2b6cb0') }],
  ['posts', 9729, function (r) { return caja(r, '#2b6cb0') }]
]
function visible(a) { return a.replace('la página de servicios para empresas', 'la página de <a href="/servicios-para-empresas/" ' + A + '>servicios para empresas</a>') }
function nuevaPilar(raw) {
  if (raw.indexOf('id="' + ANCLA + '"') >= 0) return { raw: raw, ya: true }
  var i = raw.indexOf(MARCA); if (i < 0) throw new Error('sin marca de inserción (Cómo cotizar)')
  var n = raw.slice(0, i) + SEC + raw.slice(i)
  var f = n.indexOf('<div class="ll-faq">'); if (f < 0) throw new Error('sin div ll-faq')
  var cierre = n.indexOf('</div>', f); n = n.slice(0, cierre) + FAQ.map(function (q) { return '<h3>' + q[0] + '</h3><p>' + visible(q[1]) + '</p>' }).join('') + n.slice(cierre)
  var m = n.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"FAQPage"[\s\S]*?)<\/script>/)
  if (!m) throw new Error('sin FAQPage en la página')
  var j = JSON.parse(m[1]); FAQ.forEach(function (q) { j.mainEntity.push({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } }) })
  n = n.replace(m[1], JSON.stringify(j))
  return { raw: n, ya: false }
}
async function pilar() { var a = await wp('/wp-json/wp/v2/pages?slug=' + SLUG + '&context=edit&_fields=id,content,status'); return Array.isArray(a.j) && a.j[0] }
async function verificar() {
  var ok = true, v = await vivo('/' + SLUG + '/?nc=' + Date.now()), t = v.t
  var h1 = (t.match(/<h1[\s>]/g) || []).length, nfaq = (t.match(/"@type":\s*"FAQPage"/g) || []).length, noi = /<meta[^>]+name=.robots.[^>]*noindex/i.test(t)
  var sec = t.indexOf('id="' + ANCLA + '"') >= 0
  var faqJ = null; (t.match(/<script type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g) || []).forEach(function (s) { try { var o = JSON.parse(s.replace(/^<script[^>]*>|<\/script>$/g, '')); if (o['@type'] === 'FAQPage') faqJ = o } catch (e) { faqJ = faqJ || false; console.log('JSON-LD inválido') } })
  var nombres = faqJ ? faqJ.mainEntity.map(function (q) { return q.name }) : []
  var enFaq = FAQ.every(function (q) { return nombres.indexOf(q[0]) >= 0 }), visFaq = FAQ.every(function (q) { return t.indexOf('<h3>' + q[0] + '</h3>') >= 0 })
  console.log('VERIF página', v.s, '| H1:', h1, '| FAQPage:', nfaq, '| preguntas en FAQPage:', nombres.length, '(3 nuevas:', enFaq + ') | FAQ visibles:', visFaq, '| sección:', sec, '| noindex:', noi, '| JSON-LD válido:', !!faqJ, '| canonical:', (t.match(/rel=.canonical.[^>]*href=.([^"']+)/) || ['', ''])[1])
  ok = ok && v.s === 200 && h1 === 1 && nfaq === 1 && enFaq && visFaq && sec && !noi && !!faqJ
  for (var u of ['/mejores-programas-coaching-ejecutivo-chile/', '/programa-liderazgo-jefaturas-nuevas/']) { var x = await vivo(u + '?nc=' + Date.now()); var e = x.t.indexOf(SLUG + '/#' + ANCLA) >= 0; console.log('VERIF enlace desde', u, x.s, e, '| noindex:', /<meta[^>]+name=.robots.[^>]*noindex/i.test(x.t)); ok = ok && e }
  var ll = await vivo('/llms.txt?nc=' + Date.now()); console.log('VERIF llms.txt', ll.s, '| con la página:', ll.t.indexOf(SLUG) >= 0, '| con la línea del ancla:', ll.t.indexOf('#' + ANCLA) >= 0, '(la línea nueva requiere subir el plugin v1.9 por wp-admin)')
  console.log(ok ? '✅ verificación OK' : '❌ verificación con fallas'); if (!ok) process.exitCode = 1
}
;(async function () {
  if (MODO === 'verificar') return verificar()
  if (MODO === 'diag') {
    for (var id of [9302, 9729]) { var g = await wp('/wp-json/wp/v2/posts/' + id + '?context=edit&_fields=id,link,status,content'); var raw = g.j.content.raw; console.log('POST', id, g.s, g.j.link, g.j.status, raw.length, 'H2s:', (raw.match(/<h2[^>]*>[\s\S]*?<\/h2>/g) || []).slice(0, 3).join(' | '), '| elementor:', /elementor/.test(raw)) }
    return
  }
  if (MODO === 'indexnow') {
    var CL = '434d50eeb044c41d60e514bf9243b624'
    var urls = [URLN, 'https://www.lablab.cl/mejores-programas-coaching-ejecutivo-chile/', 'https://www.lablab.cl/programa-liderazgo-jefaturas-nuevas/']
    var r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'www.lablab.cl', key: CL, keyLocation: 'https://www.lablab.cl/' + CL + '.txt', urlList: urls }) })
    console.log('IndexNow', r.status, urls.join(' ')); if (r.status !== 200 && r.status !== 202) process.exitCode = 1
    return verificar()
  }
  if (MODO === 'revertir') {
    for (var f of fs.readdirSync(DIR).filter(function (x) { return /^antes-/.test(x) })) { var b = JSON.parse(fs.readFileSync(path.join(DIR, f))); var w = await wp('/wp-json/wp/v2/' + b.tipo + '/' + b.id, { content: b.raw }); console.log('restaurado', b.tipo, b.id, w.s) }
    return
  }
  var CP = require('./lib/control-publicacion'), CC = require('./lib/chequeo-contenido')
  var p = await pilar(); if (!p) { console.log('❌ no está la página pilar'); process.exitCode = 1; return }
  var np = nuevaPilar(p.content.raw)
  var bloque = SEC + FAQ.map(function (q) { return '<h3>' + q[0] + '</h3><p>' + q[1] + '</p>' }).join('')
  fs.writeFileSync(path.join(DIR, 'seccion-nueva.html'), bloque)
  var duro = CP.revisarLabLab(bloque).concat(CC.revisarDuro(bloque))
  if (/escala humana|diagn[óo]stico gratu?i?t?o?|diagn[óo]stico gratis/i.test(txt(bloque))) duro.push({ tipo: 'regla LabLab', frase: 'competidor o diagnóstico gratis' })
  var rc = await CC.revisarYCorregir({ titulo: FAQ[0][0], html: bloque, cliente: 'LabLab', hechos: CP.HECHOS.concat(EXTRA), openaiKey: process.env.OPENAI_API_KEY, fetch: fetch, extra: CP.revisarLabLab, intentos: 1 })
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
