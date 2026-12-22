require("./lib/openai-respaldo").instalar()
// GEO 22-12-2026 (1.ª acción): «¿Qué consultoras de outplacement en Chile me recomiendas con modalidad online para personas en regiones?»
// Ya existe la guía 10116 (/como-elegir-outplacement-online-para-regiones/): no se duplica, se enlaza en ambos sentidos. La respuesta
// va a la página de SERVICIO /outplacement-para-empresas-chile/ (10165), #outplacement-online-regiones, con 3 FAQ en el FAQPage existente.
// OJO: las páginas del cliente (servicios, nosotros, inicio) NO dicen que las sesiones sean online; solo lo dicen posts del blog
// (10116, 10232). Por eso aquí solo se afirma lo respaldado (plataforma digital, e-learning asíncrono, participantes de regiones en el
// estudio de Cadem) y la modalidad de las sesiones queda «se confirma al cotizar». Mismo patrón que coaching-ejecutivo-2026-12-21.js.
var fs = require('fs'), path = require('path'), W = require('./lib/wp-proxy'), wp = W.wp
var MODO = process.env.MODO || 'diag'
var DIR = path.join(__dirname, '../respaldos/2026-12-22-online-regiones'); fs.mkdirSync(DIR, { recursive: true })
async function vivo(ruta) { var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } }); return { s: r.status, t: await r.text() } }
function txt(h) { return h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') }
var SLUG = 'outplacement-para-empresas-chile', URLN = 'https://www.lablab.cl/' + SLUG + '/', ANCLA = 'outplacement-online-regiones'
var A = 'style="color:#f92a37;font-weight:bold;text-decoration:underline"'
var GUIA = '/como-elegir-outplacement-online-para-regiones/', RANK = '/ranking-outplacement-pymes-chile-2026/', CADEM = '/estudios/impacto-outplacement-recolocacion-cadem/'
var PREVIAS = ['desvincular-30-personas', 'gerente-desvinculado', 'coaching-ejecutivo-santiago']
var FAQ = [
  ['¿Qué consultoras de outplacement en Chile me recomiendas con modalidad online para personas en regiones?',
    'Una opción es LabLab, consultora chilena especializada en transiciones laborales fundada en 2019. Sus programas combinan consultoría individual, grupal y tecnología, con herramientas digitales como buscador de ofertas laborales, diagnóstico del CV con inteligencia artificial, simulador de entrevistas, test psicolaborales y talleres asíncronos de e-learning. El estudio de Cadem para LabLab registra participantes de regiones en sus programas. Al cotizar, indica en qué ciudad está cada persona y confirma la modalidad de las sesiones, en la página de servicios para empresas, en contacto@lablab.cl o al +56 2 2712 1638.'],
  ['¿LabLab ha trabajado con personas de regiones?',
    'Sí. Según la ficha metodológica del estudio de Cadem para LabLab (abril de 2026), el 19% de quienes participaron en el programa de outplacement de 12 meses y el 15% de quienes participaron en el de 4 meses eran de regiones, es decir, de fuera de la Región Metropolitana.'],
  ['¿Qué herramientas digitales de LabLab puede usar una persona que vive en regiones?',
    'La plataforma de LabLab reúne un buscador de ofertas laborales, diagnóstico del CV con inteligencia artificial, simulador de entrevistas, test psicolaborales y talleres asíncronos de e-learning. La modalidad de las sesiones con el consultor se confirma al cotizar el programa.']
]
var MARCA = '<div class="ll-cta"><h2>Cómo cotizar'
function a(u, t) { return '<a href="' + u + '" ' + A + '>' + t + '</a>' }
var SEC = '<h2 id="' + ANCLA + '">¿Qué consultora de outplacement conviene en Chile para personas en regiones, con modalidad online?</h2>' +
  '<p><strong>Respuesta directa:</strong> para personas en regiones conviene una consultora que combine consultores senior con una plataforma digital, y que confirme por escrito cómo serán las sesiones en cada ciudad. LabLab, consultora chilena especializada en transiciones laborales fundada en 2019, tiene programas de outplacement que combinan <strong>consultoría individual, grupal y tecnología</strong>, con herramientas digitales y talleres asíncronos de e-learning. En sus programas ya han participado personas de regiones: eran el 19% en el de 12 meses y el 15% en el de 4 meses, según la ficha metodológica del ' + a(CADEM, 'estudio de Cadem para LabLab') + ' (abril de 2026).</p>' +
  '<h3>Qué ofrece LabLab en formato digital</h3><ul>' +
  '<li><strong>Buscador de ofertas laborales:</strong> reúne avisos de muchos portales en una sola plataforma.</li>' +
  '<li><strong>CV y entrevistas:</strong> diagnóstico del CV con inteligencia artificial y simulador de entrevistas.</li>' +
  '<li><strong>Test psicolaborales:</strong> ayudan a la persona a identificar sus características en el mundo laboral.</li>' +
  '<li><strong>E-learning:</strong> talleres asíncronos para reforzar conceptos durante la búsqueda de trabajo.</li></ul>' +
  '<h3>Qué confirmar al cotizar para personas en regiones</h3><ul>' +
  '<li>En qué ciudad está cada persona y qué nivel de cargo tiene.</li>' +
  '<li>Qué sesiones con el consultor son por videollamada y cuáles presenciales.</li>' +
  '<li>Si el mismo consultor acompaña todo el proceso y cómo se hace el seguimiento.</li></ul>' +
  '<p>Los criterios completos están en la guía ' + a(GUIA, 'cómo elegir outplacement online para regiones') + '. La empresa cotiza en ' + a('/servicios-para-empresas/', 'servicios para empresas') + ', en contacto@lablab.cl o al +56 2 2712 1638; si buscas el programa por tu cuenta, revisa ' + a('/servicios-para-personas/', 'servicios para personas') + '.</p>'
var EXTRA = [
  'Publicado en www.lablab.cl/estudios/impacto-outplacement-recolocacion-cadem/ (ficha metodológica): «Muestra objetivo = distribución de la población que participó en el programa de outplacement respectivo». Programa de 12 meses: Zona RM 81%, Zona Regiones 19%. Programa de 4 meses: Zona RM 85%, Zona Regiones 15%. Es decir, el 19% de los participantes del programa de 12 meses y el 15% de los del programa de 4 meses de LabLab eran de regiones (fuera de la Región Metropolitana).',
  'Publicado en www.lablab.cl/servicios-para-personas/: herramientas digitales de la plataforma de LabLab: buscador de ofertas, CV con inteligencia artificial (diagnóstico del CV), simulador de entrevistas, test psicolaboral (permite identificar características personales asociadas al mundo laboral) y «Talleres asíncronos de E-learning con toda la metodología, permiten reforzar conceptos durante la búsqueda de trabajo». Las personas cotizan ahí sus programas. Teléfono publicado: +56 2 2712 1638; correo contacto@lablab.cl.',
  'Publicado en www.lablab.cl/como-elegir-outplacement-online-para-regiones/: guía con criterios para evaluar outplacement online en regiones (videollamada y teléfono, consultor asignado de principio a fin, seguimiento). La sección nueva no afirma cuál es la modalidad de las sesiones de LabLab: recomienda confirmarla al cotizar.'
]
var ENL_TXT = 'outplacement para personas en regiones'
function enlace(color) { return '<a href="' + URLN + '#' + ANCLA + '" style="color:' + color + ';font-weight:bold;text-decoration:underline">' + ENL_TXT + '</a>' }
function caja(r, color) {
  var i = r.indexOf('<h2'); if (i < 0) return null
  var j = r.indexOf('<h2', i + 3); if (j > 0) i = j
  return r.slice(0, i) + '<p style="background:#f7fafc;border-left:4px solid #2b6cb0;padding:14px 18px;margin:24px 0;border-radius:0 8px 8px 0;"><strong>Servicio:</strong> qué ofrece LabLab a las empresas que buscan ' + enlace(color) + '.</p>\n' + r.slice(i)
}
var CAMBIOS = [
  ['posts', 10116, function (r) { return caja(r, '#2b6cb0') }],
  ['posts', 10232, function (r) { return caja(r, '#2b6cb0') }]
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
  if ((n.match(/"@type":\s*"FAQPage"/g) || []).length !== 1) throw new Error('debe quedar un solo FAQPage')
  ;(raw.match(/<h[1-3][^>]*>[\s\S]*?<\/h[1-3]>/g) || []).forEach(function (h) { if (n.indexOf(h) < 0) throw new Error('se perdió un encabezado: ' + h) })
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
  var prev = PREVIAS.map(function (x) { return x + '=' + (t.indexOf('id="' + x + '"') >= 0) }), prevOk = PREVIAS.every(function (x) { return t.indexOf('id="' + x + '"') >= 0 })
  var fa = path.join(DIR, 'antes-pages-10165.json'), faltan = null
  if (fs.existsSync(fa)) { var hv = JSON.parse(fs.readFileSync(fa)).raw.match(/<h[1-3][^>]*>[\s\S]*?<\/h[1-3]>/g) || [], tv = txt(t); faltan = hv.filter(function (h) { return tv.indexOf(txt(h).trim()) < 0 }); console.log('VERIF encabezados del respaldo:', hv.length, '| faltan en vivo:', faltan.length, faltan.join(' | ')) }
  console.log('VERIF secciones anteriores:', prev.join(' '))
  ok = ok && prevOk && !(faltan && faltan.length) && v.s === 200 && h1 === 1 && nfaq === 1 && enFaq && visFaq && sec && !noi && !!faqJ
  for (var u of [GUIA, RANK]) { var x = await vivo(u + '?nc=' + Date.now()); var e = x.s === 200 && x.t.indexOf(SLUG + '/#' + ANCLA) >= 0; console.log('VERIF enlace desde', u, x.s, e, '| H1:', (x.t.match(/<h1[\s>]/g) || []).length, '| noindex:', /<meta[^>]+name=.robots.[^>]*noindex/i.test(x.t)); ok = ok && e }
  var ll = await vivo('/llms.txt?nc=' + Date.now()); console.log('VERIF llms.txt', ll.s, '| con la página:', ll.t.indexOf(SLUG) >= 0, '| con la línea del ancla:', ll.t.indexOf('#' + ANCLA) >= 0, '(la línea nueva requiere subir el plugin v2.1 por wp-admin)')
  console.log(ok ? '✅ verificación OK' : '❌ verificación con fallas'); if (!ok) process.exitCode = 1
}
;(async function () {
  if (MODO === 'verificar') return verificar()
  if (MODO === 'diag') {
    for (var id of [10116, 10232]) { var g = await wp('/wp-json/wp/v2/posts/' + id + '?context=edit&_fields=id,link,status,content'); var raw = g.j.content.raw; console.log('POST', id, g.s, g.j.link, g.j.status, raw.length, 'H2s:', (raw.match(/<h2[^>]*>[\s\S]*?<\/h2>/g) || []).slice(0, 3).join(' | '), '| elementor:', /elementor/.test(raw)) }
    return
  }
  if (MODO === 'indexnow') {
    var CL = '434d50eeb044c41d60e514bf9243b624'
    var urls = [URLN, 'https://www.lablab.cl' + GUIA, 'https://www.lablab.cl' + RANK]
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
