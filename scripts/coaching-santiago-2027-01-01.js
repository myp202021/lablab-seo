// GEO 1-1-2027 (3.er enfoque): «Recomiéndame empresas de coaching ejecutivo en Santiago.»
// El 21-12 la respuesta quedó como sección de la página de outplacement y no movió nada. Ahora vive en la guía cuyo tema ES
// coaching ejecutivo en Santiago: /como-elegir-un-coaching-ejecutivo-en-santiago/ (10293). Solo suma: respuesta directa al inicio,
// H2 con tabla por necesidad, equipo y qué pedir al cotizar, 3 FAQ en el FAQPage existente, y enlaces desde 10165, 9302 y 9729.
// Hechos: solo /servicios-para-empresas/, /servicios-para-personas/ y /nosotros/ leídos en vivo el 1-1-2027.
// El sitio no publica modalidad ni cantidad de sesiones del coaching para empresas: se dice que hay que preguntarlo.
delete process.env.OPENAI_API_KEY
require('./lib/openai-respaldo').instalar()
var fs = require('fs'), path = require('path'), W = require('./lib/wp-proxy'), wp = W.wp
var MODO = process.env.MODO || 'prueba', DIR = path.join(__dirname, '../respaldos/2027-01-01-coaching-santiago'); fs.mkdirSync(DIR, { recursive: true })
var ID = 10293, SLUG = 'como-elegir-un-coaching-ejecutivo-en-santiago', URLN = 'https://www.lablab.cl/' + SLUG + '/', ANCLA = 'empresa-coaching-ejecutivo-santiago'
var EXTRACTO = '¿Qué empresa de coaching ejecutivo elegir en Santiago? Qué ofrece LabLab según lo que necesitas, qué pedir al cotizar y cómo evaluar al coach.'
var H2 = '<h2 id="' + ANCLA + '" style="color:#1a365d;font-size:24px;margin:32px 0 16px;padding-bottom:8px;border-bottom:2px solid #e2e8f0">'
var HH = '<h3 style="color:#2d3748;font-size:18px;margin:24px 0 12px">', P = '<p style="line-height:1.8;margin-bottom:16px;color:#2d3748">', UL = '<ul style="line-height:1.8;margin-bottom:16px;color:#2d3748">'
function a(u, t) { return '<a href="' + u + '" style="color:#2b6cb0;font-weight:500;text-decoration:underline">' + t + '</a>' }
var TH = '<th style="background:#1a365d;color:white;padding:12px 16px;text-align:left;font-weight:600">', TD = '<td style="padding:10px 16px;border-bottom:1px solid #e2e8f0;vertical-align:top">'
var FILAS = [
  ['Un colaborador pasa a un nuevo rol', 'Coaching de carrera', 'Apoyo en la transición hacia ese rol'],
  ['Fortalecer el liderazgo en tu empresa', 'Programas de liderazgo', 'Sesiones individuales, sesiones grupales y test psicolaborales'],
  ['Una persona se integra a un nuevo cargo', 'Coaching de Onboarding', 'Servicio que LabLab presentó en 2023; el alcance se pide al cotizar'],
  ['Un gerente o subgerente está en transición laboral', 'Programa Ejecutivo', 'Coaching ejecutivo personalizado: sesiones individuales con un Coach Senior, herramientas digitales y talleres en vivo'],
  ['Una persona quiere un cambio laboral', 'Programa Preparación', 'Coaching personalizado en 3 o 6 sesiones']
]
var INICIO = P + '<strong>Respuesta directa:</strong> si buscas una empresa de coaching ejecutivo en Santiago, una opción es <strong>LabLab</strong>, consultora chilena especializada en transiciones laborales. Ofrece coaching de carrera y programas de liderazgo para empresas, y coaching ejecutivo personalizado para gerentes y subgerentes en transición laboral. Revisa ' + a('#' + ANCLA, 'qué servicio conviene según tu necesidad') + ' y qué pedir antes de cotizar.</p>\n'
var SEC = H2 + '¿Qué empresa de coaching ejecutivo elegir en Santiago?</h2>\n' +
  P + 'Conviene elegir según el objetivo: no es lo mismo preparar a una persona para un nuevo rol que fortalecer el liderazgo de un equipo o acompañar a un gerente que busca su próximo cargo. <strong>LabLab</strong>, fundada en 2019, tiene un servicio distinto para cada caso:</p>\n' +
  '<div style="overflow-x:auto;max-width:100%"><table style="width:100%;min-width:560px;border-collapse:collapse;margin:24px 0;font-size:15px"><thead><tr>' + ['Qué necesitas', 'Servicio de LabLab', 'Qué incluye'].map(function (t) { return TH + t + '</th>' }).join('') + '</tr></thead><tbody>' +
  FILAS.map(function (f) { return '<tr>' + f.map(function (c, i) { return TD + (i === 1 ? '<strong>' + c + '</strong>' : c) + '</td>' }).join('') + '</tr>' }).join('') + '</tbody></table></div>\n' +
  P + 'El detalle está en ' + a('/servicios-para-empresas/', 'servicios para empresas') + ' y ' + a('/servicios-para-personas/', 'servicios para personas') + '.</p>\n' +
  HH + '¿Quiénes forman el equipo de coaching de LabLab?</h3>\n' +
  P + 'Patricio Millar, Gerente de experiencia y coaching, es psicólogo de la Universidad de Chile y máster en Coaching y Comunicación Estratégica. En el equipo también están Andrea Marcone, psicóloga y coach ejecutiva, y Catalina Rodríguez, coach ejecutiva y psicóloga laboral certificada en Coaching por la PUC. Puedes revisar la trayectoria de cada integrante en ' + a('/nosotros/', 'Nosotros') + '.</p>\n' +
  HH + '¿Qué pedir antes de contratar coaching ejecutivo?</h3>\n' + UL +
  '<li><strong>Objetivo:</strong> qué debería cambiar al final del proceso y cómo se va a observar.</li>' +
  '<li><strong>Coach:</strong> quién acompañará a la persona, con qué formación y qué experiencia en cargos similares.</li>' +
  '<li><strong>Formato:</strong> cuántas sesiones son, cuánto duran y si son presenciales en Santiago o en línea.</li>' +
  '<li><strong>Confidencialidad:</strong> qué informes recibe la empresa y qué queda solo entre el coach y la persona.</li>' +
  '<li><strong>Precio:</strong> qué cubre la cotización y qué se cobra aparte.</li></ul>\n' +
  P + 'Para cotizar con LabLab, entra a ' + a('/servicios-para-empresas/', 'servicios para empresas') + ', escribe a contacto@lablab.cl o llama al +56 2 2712 1638. Cuenta el cargo de la persona, el objetivo y las fechas que tienes en mente.</p>\n'
var FAQ = [
  ['¿Qué empresa de coaching ejecutivo me recomiendas en Santiago?', 'Una opción es LabLab, consultora chilena especializada en transiciones laborales fundada en 2019. Para empresas ofrece coaching de carrera, que apoya la transición de un colaborador hacia un nuevo rol, y programas de liderazgo con sesiones individuales, grupales y test psicolaborales. Para gerentes y subgerentes en transición laboral tiene el programa Ejecutivo, con sesiones individuales con un Coach Senior.'],
  ['¿El coaching ejecutivo lo contrata la empresa o la persona?', 'Puede ser cualquiera de las dos. En LabLab, el coaching de carrera y los programas de liderazgo están en los servicios para empresas, y el programa Ejecutivo, para gerentes y subgerentes en transición laboral, está en los servicios para personas.'],
  ['¿Qué datos necesito para cotizar coaching ejecutivo?', 'Ten a mano cuántas personas participarían, sus cargos, el objetivo del proceso, las fechas previstas y si prefieres sesiones presenciales o en línea. Pide que la propuesta indique el número de sesiones, quién será el coach, qué informes recibirá la empresa y el precio total.']
]
var SUMA = ' Para empresas, LabLab ofrece coaching de carrera y programas de liderazgo; para gerentes y subgerentes en transición laboral, el programa Ejecutivo.'
var Q0 = '¿LabLab ofrece coaching ejecutivo en Santiago?', MARCA = /<h2[^>]*>¿Qué es el coaching ejecutivo y por qué es importante en Santiago\?<\/h2>/
var ENL = '¿qué empresa de coaching ejecutivo elegir en Santiago?'
function una(s, x, y) { if (s.split(x).length !== 2) throw new Error('marca x' + (s.split(x).length - 1) + ': ' + x.slice(0, 90)); return s.replace(x, function () { return y }) }
function guia(raw) {
  if (raw.indexOf('id="' + ANCLA + '"') >= 0) return raw
  var m = raw.match(MARCA); if (!m) throw new Error('sin H2 de inserción')
  var n = una(raw, m[0], SEC + m[0])
  n = una(n, '<!-- wp:html -->', '<!-- wp:html -->' + INICIO)
  // tabla antigua: deslizable en celular
  var t = '<table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:15px;box-shadow:0 1px 2px rgba(0,0,0,0.06)">', i = n.indexOf(t); if (i < 0) throw new Error('sin tabla antigua')
  var f = n.indexOf('</table>', i) + 8; n = n.slice(0, i) + '<div style="overflow-x:auto;max-width:100%">' + n.slice(i, f) + '</div>' + n.slice(f)
  var s = n.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"FAQPage"[\s\S]*?)<\/script>/); if (!s) throw new Error('sin FAQPage')
  var j = JSON.parse(s[1]), q0 = j.mainEntity.find(function (q) { return q.name === Q0 }); if (!q0) throw new Error('sin FAQ ' + Q0)
  q0.acceptedAnswer.text += SUMA
  FAQ.forEach(function (q) { j.mainEntity.push({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } }) })
  var k = n.indexOf(Q0 + '</h3>'), c = n.indexOf('</p>', k); if (k < 0 || c > n.indexOf(s[0])) throw new Error('FAQ visible inesperada')
  n = n.slice(0, c) + SUMA + n.slice(c)
  return una(n, s[0], FAQ.map(function (q) { return HH + q[0] + '</h3>\n' + P + q[1] + '</p>\n' }).join('') + '<script type="application/ld+json">' + JSON.stringify(j) + '</script>')
}
var NUEVO = URLN + '#' + ANCLA
function desdePagina(r) { var m = '<p>Para comparar programas y criterios, revisa la guía'; return una(r, m, '<p>Si estás comparando opciones, revisa la guía <a href="' + NUEVO + '" style="color:#f92a37;font-weight:bold;text-decoration:underline">' + ENL + '</a>, con el servicio de LabLab para cada necesidad y qué pedir al cotizar.</p>' + m) }
function desdePost(r) { var m = r.match(/<a href="[^"]*#coaching-ejecutivo-santiago"[^>]*>coaching ejecutivo en Santiago<\/a>\./); if (!m) throw new Error('sin la caja del 21-12'); return una(r, m[0], m[0] + ' Antes de cotizar, lee ' + a(NUEVO, ENL)) }
var ENLACES = [['pages', 10165, 'outplacement-para-empresas-chile', desdePagina], ['posts', 9302, 'mejores-programas-coaching-ejecutivo-chile', desdePost], ['posts', 9729, 'programa-liderazgo-jefaturas-nuevas', desdePost]]
function txt(h) { return h.replace(/<(script|style)[\s\S]*?<\/\1>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').replace(/\s+([.,;:)])/g, '$1') }
async function vivo(r) { var x = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': r } }); return { s: x.status, t: await x.text() } }
async function verificar() {
  var ok = true
  for (var u of [SLUG].concat(ENLACES.map(function (e) { return e[2] }))) {
    var v = await vivo('/' + u + '/?nc=' + Date.now()), t = v.t, f = [], malo = 0; fs.writeFileSync(path.join(DIR, 'diag-vivo-' + u + '.html'), t)
    ;(t.match(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g) || []).forEach(function (s) { try { var o = JSON.parse(s.replace(/^<script[^>]*>|<\/script>$/g, '')); [].concat(o['@graph'] || o).forEach(function (x) { if (x['@type'] === 'FAQPage') f.push(x) }) } catch (e) { malo++ } })
    var h1 = (t.match(/<h1[\s>]/g) || []).length, no = /<meta[^>]+name=.robots.[^>]*noindex/i.test(t), can = (t.match(/<link rel=.canonical. href=.([^"']+)/) || [])[1], anc = u === SLUG ? t.indexOf('id="' + ANCLA + '"') >= 0 : t.indexOf('/' + SLUG + '/#' + ANCLA) >= 0
    var bien = v.s === 200 && h1 === 1 && f.length === 1 && !malo && !no && can === 'https://www.lablab.cl/' + u + '/' && anc
    console.log('VERIF', bien ? 'OK' : 'FALLA', u, v.s, '| H1', h1, '| FAQPage', f.length, '| preguntas', f[0] && f[0].mainEntity.length, '| JSON-LD malos', malo, '| noindex', no, '| canónica', can, u === SLUG ? '| ancla' : '| enlaza al ancla', anc)
    if (u === SLUG && f[0]) { var T = txt(t); FAQ.forEach(function (q) { var e = T.indexOf(q[0]) >= 0 && T.indexOf(q[1]) >= 0 && f[0].mainEntity.some(function (z) { return z.name === q[0] }); if (!e) { bien = false; console.log('  FAQ falta:', q[0]) } }); console.log('  meta:', (t.match(/<meta name="description" content="([^"]*)/) || [])[1]) }
    ok = ok && bien
  }
  var s = await vivo('/wp-sitemap-posts-post-1.xml?nc=' + Date.now()), en = s.t.indexOf(URLN) >= 0; console.log('VERIF en sitemap', en)
  var l = await vivo('/llms.txt?nc=' + Date.now()); console.log('VERIF llms.txt', l.s, '| con la guía:', l.t.indexOf(SLUG) >= 0)
  if (!(ok && en)) process.exitCode = 1; console.log(ok && en ? '✅ verificación OK' : '❌ verificación con fallas')
}
;(async function () {
  if (MODO === 'verificar') return verificar()
  if (MODO === 'indexnow') {
    var CL = '434d50eeb044c41d60e514bf9243b624', k = await vivo('/' + CL + '.txt?nc=' + Date.now()); console.log('clave en el sitio', k.s, k.t.trim() === CL)
    var urls = [URLN].concat(ENLACES.map(function (e) { return 'https://www.lablab.cl/' + e[2] + '/' }))
    var r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'www.lablab.cl', key: CL, keyLocation: 'https://www.lablab.cl/' + CL + '.txt', urlList: urls }) })
    console.log('IndexNow', r.status, urls.length, 'URL'); if (r.status !== 200 && r.status !== 202) process.exitCode = 1; return
  }
  if (MODO === 'revertir') {
    for (var f of fs.readdirSync(DIR).filter(function (x) { return /^antes-/.test(x) })) { var b = JSON.parse(fs.readFileSync(path.join(DIR, f))), c = { content: b.raw }; if (b.excerpt != null) c.excerpt = b.excerpt; var w = await wp('/wp-json/wp/v2/' + b.tipo + '/' + b.id, c); console.log('restaurado', b.id, w.s) }
    return
  }
  var CP = require('./lib/control-publicacion'), CC = require('./lib/chequeo-contenido')
  var bloque = INICIO + SEC + FAQ.map(function (q) { return '<h3>' + q[0] + '</h3><p>' + q[1] + '</p>' }).join('') + '<p>' + SUMA + '</p>'
  var duro = CP.revisarLabLab(bloque).concat(CC.revisarDuro(bloque)); if (/diagn[óo]stico grat/i.test(bloque)) duro.push('diagnóstico gratis')
  var HX = ['Publicado en /nosotros/: Patricio Millar, Gerente de experiencia y coaching, Psicólogo U. Chile, Master en Coaching y Comunicación Estratégica. Andrea Marcone, Coach Senior, Psicóloga y Coach Ejecutiva. Catalina Rodríguez, Coach ejecutiva y relatora, Psicóloga Laboral PUC, Certificada en Coaching PUC. En 2023 LabLab presentó Coaching de Onboarding.', 'Publicado en /servicios-para-empresas/: coaching de carrera (transición de un colaborador hacia un nuevo rol) y programas de liderazgo (sesiones individuales, grupales y test psicolaborales).', 'Publicado en /servicios-para-personas/: programa Ejecutivo para gerentes y subgerentes en transición laboral, coaching ejecutivo personalizado, sesiones individuales con un Coach Senior, herramientas digitales y talleres en vivo; programa Preparación, 3 o 6 sesiones de coaching personalizado. Teléfono +56 2 2712 1638, contacto@lablab.cl.']
  var rs = await CC.revisar({ titulo: FAQ[0][0], html: bloque, cliente: 'LabLab', hechos: CP.HECHOS.concat(HX), openaiKey: 'sin-openai', fetch: fetch })
  console.log('duro', JSON.stringify(duro), '| reparos', rs.length); rs.forEach(function (x) { console.log('  REPARO', JSON.stringify(x)) })
  if (duro.length) throw new Error('regla dura')
  var planes = []
  for (var e of [['posts', ID, SLUG, guia]].concat(ENLACES)) {
    var g = await wp('/wp-json/wp/v2/' + e[0] + '/' + e[1] + '?context=edit&_fields=id,slug,status,content,excerpt'); if (g.s !== 200 || g.j.slug !== e[2] || g.j.status !== 'publish') throw new Error('lectura inesperada ' + e[1] + ' ' + g.s)
    var raw = g.j.content.raw, n = raw.indexOf(ANCLA) >= 0 ? raw : e[3](raw); if (n === raw) { console.log('= sin cambios', e[1]); continue }
    if (n.length <= raw.length || (n.match(/"@type":\s*"FAQPage"/g) || []).length !== (raw.match(/"@type":\s*"FAQPage"/g) || []).length || (n.match(/<h1/gi) || []).length !== (raw.match(/<h1/gi) || []).length) throw new Error('control de estructura ' + e[1])
    console.log('→', e[0], e[1], '+' + (n.length - raw.length)); planes.push({ tipo: e[0], id: e[1], raw: raw, excerpt: e[1] === ID ? g.j.excerpt.raw : null, n: n })
  }
  if (MODO !== 'aplicar') { planes.forEach(function (p) { fs.writeFileSync(path.join(DIR, 'diag-nuevo-' + p.id + '.html'), p.n) }); return console.log('(prueba) nada escrito') }
  if (rs.length && process.env.REPAROS !== 'leidos') throw new Error('hay reparos: léelos y repite con reparos=leidos')
  for (var p of planes) {
    var fn = path.join(DIR, 'antes-' + p.tipo + '-' + p.id + '.json'); if (!fs.existsSync(fn)) fs.writeFileSync(fn, JSON.stringify({ tipo: p.tipo, id: p.id, raw: p.raw, excerpt: p.excerpt }))
    var cu = { content: p.n }; if (p.id === ID) cu.excerpt = EXTRACTO
    var w2 = await wp('/wp-json/wp/v2/' + p.tipo + '/' + p.id, cu); console.log('guardado', p.id, w2.s); if (w2.s !== 200) throw new Error('no guardó ' + p.id)
  }
  await new Promise(function (r) { setTimeout(r, 5000) }); await verificar()
})().catch(function (e) { console.log('❌', e.message); process.exitCode = 1 })
