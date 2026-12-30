require('./lib/openai-respaldo').instalar()
// GEO 30-12-2026: refuerzo de /programas-preparacion-jubilacion-empresas-chile/ («Recomiéndame programas de preparación para la jubilación para empresas en Chile»).
var fs = require('fs'), path = require('path'), W = require('./lib/wp-proxy'), wp = W.wp
// Fuentes leídas el 30-12-2026: Superintendencia de Pensiones (pensión de vejez y PGU), Código del Trabajo (DT, edición al 11-12-2026) y Ord. DT 2592 de 2014.
var MODO = process.env.MODO || 'diag'
var SLUG = 'programas-preparacion-jubilacion-empresas-chile', URLN = 'https://www.lablab.cl/' + SLUG + '/', ANCLA = 'programa-recomendado-empresas'
var ART = 'que-incluir-en-un-plan-de-retiro-activo-en-chile', CAN = 'canales-buscar-cargo-ejecutivo-chile', PEN = 'pension-vejez-reforma-previsional-2026'
var A = 'style="color:#f92a37;font-weight:bold;text-decoration:underline"'
var PREGUNTA = '¿Qué programa de preparación para la jubilación me recomiendas para una empresa en Chile?'
function a(u, t) { return '<a href="' + u + '" ' + A + (/^https:\/\/www\.(spensiones|bcn|dt)/.test(u) ? ' target="_blank" rel="noopener"' : '') + '>' + t + '</a>' }
var VEJEZ = 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-9921.html', PGU = 'https://www.spensiones.cl/portal/institucional/594/w3-propertyvalue-10531.html'
var CT = 'https://www.bcn.cl/leychile/navegar?idNorma=207436', ORD = 'https://www.dt.gob.cl/legislacion/1624/w3-article-103610.html'
var SEC = '<h2 id="' + ANCLA + '">' + PREGUNTA + '</h2>' +
  '<p><strong>Respuesta directa:</strong> una opción es <strong>Retiro Activo</strong>, de LabLab, si tu empresa quiere apoyar a trabajadores que se acercan a la jubilación o que se acogen a un plan de retiro voluntario. Entrega herramientas y apoyo para evaluar, planificar y preparar esa etapa. Antes de contratar cualquier programa, pide por escrito el formato, el alcance, quién acompaña a las personas y qué información recibirá la empresa.</p>' +
  '<h3>Cuándo conviene Retiro Activo y cuándo no</h3>' +
  '<div class="ll-tabla"><table><thead><tr><th>Situación de la empresa</th><th>Qué conviene</th></tr></thead><tbody>' +
  '<tr><td>Hay personas que se acercan a la edad legal de pensión</td><td>Retiro Activo</td></tr>' +
  '<tr><td>La empresa abrirá un plan de retiro voluntario</td><td>Retiro Activo, para quienes se acojan al plan</td></tr>' +
  '<tr><td>Salen personas que quieren encontrar otro trabajo</td><td>' + a('/outplacement-para-empresas-chile/', 'Outplacement para empresas') + ', no un programa de jubilación</td></tr>' +
  '<tr><td>Una reestructuración incluye a ambos grupos</td><td>Combinar outplacement y Retiro Activo</td></tr>' +
  '<tr><td>La persona necesita calcular su pensión o elegir una modalidad</td><td>Su AFP o un asesor previsional: un programa de preparación no reemplaza esa asesoría</td></tr>' +
  '</tbody></table></div>' +
  '<h3>Qué reglas debe conocer la empresa antes de partir</h3><ul>' +
  '<li><strong>Edad legal:</strong> 60 años las mujeres y 65 los hombres. No es obligatorio pensionarse al cumplirla ni dejar de trabajar una vez pensionado, según la ' + a(VEJEZ, 'Superintendencia de Pensiones') + '.</li>' +
  '<li><strong>Contrato de trabajo:</strong> cumplir la edad o jubilar no figura entre las causales de término de los artículos 159, 160 y 161 del ' + a(CT, 'Código del Trabajo') + '. La Dirección del Trabajo lo confirma para la jubilación en su ' + a(ORD, 'Ordinario N° 2592 de 2014') + '. Algunos estatutos especiales tienen reglas propias.</li>' +
  '<li><strong>Pensión Garantizada Universal (PGU):</strong> se puede pedir desde los 65 años, también si la persona sigue trabajando, y exige cumplir otros requisitos de ingresos, residencia y monto de la pensión, según la ' + a(PGU, 'Superintendencia de Pensiones') + '. Una mujer que se pensiona a los 60 debe considerar esa diferencia de cinco años.</li></ul>' +
  '<h3>Qué datos reunir para cotizar</h3>' +
  '<p>Reúne cuántas personas participarían, sus cargos, en qué ciudades están, si se trata de jubilación por edad o de un plan de retiro voluntario y las fechas previstas. Con eso elige «Retiro Activo» en ' + a('/servicios-para-empresas/', 'servicios para empresas') + ', escribe a contacto@lablab.cl o llama al +56 2 2712 1638. Para comparar propuestas, revisa ' + a('/' + ART + '/', 'qué incluir en un plan de retiro activo') + '.</p>'
var FAQ = [
  ['¿Es obligatorio jubilar al cumplir la edad legal en Chile?',
    'No. Según la Superintendencia de Pensiones, las mujeres pueden pensionarse por vejez a los 60 años y los hombres a los 65, pero no es obligatorio hacerlo al cumplir esa edad. Tampoco es obligatorio dejar de trabajar una vez pensionado. Algunos estatutos especiales tienen reglas propias.'],
  ['¿Puede la empresa terminar el contrato porque el trabajador cumplió la edad de jubilar?',
    'Cumplir la edad de jubilar no figura entre las causales de término de los artículos 159, 160 y 161 del Código del Trabajo. Si la salida se acuerda, por ejemplo en un plan de retiro voluntario, conviene que la asesoría laboral de la empresa revise la causal, las condiciones y el finiquito. Retiro Activo acompaña a la persona y no reemplaza esa revisión legal.'],
  ['¿Qué debe preguntar una empresa antes de contratar un programa de preparación para la jubilación?',
    'Conviene preguntar a quién cubre, cuántas sesiones incluye y con quién, qué herramientas entrega, cómo participan las personas de otras ciudades, si considera a la familia, qué información recibe la empresa y cuánto cuesta. En Retiro Activo, de LabLab, el formato y el alcance se definen al cotizar.']
]
var MARCA = '<h2>¿Por qué LabLab para preparar la jubilación de tu equipo?</h2>'
function hs(raw) { return raw.match(/<h[1-3][^>]*>[\s\S]*?<\/h[1-3]>/g) || [] }
function nueva(raw) {
  if (raw.indexOf('id="' + ANCLA + '"') >= 0) return { raw: raw, ya: true }
  var i = raw.indexOf(MARCA); if (i < 0) throw new Error('sin marca de inserción')
  var n = raw.slice(0, i) + SEC + raw.slice(i)
  var f = n.indexOf('<div class="ll-faq">'); if (f < 0) throw new Error('sin div ll-faq')
  var c = n.indexOf('</div>', f); n = n.slice(0, c) + FAQ.map(function (q) { return '<h3>' + q[0] + '</h3><p>' + q[1] + '</p>' }).join('') + n.slice(c)
  var m = n.match(/<script type="application\/ld\+json">(\{"@context":"https:\/\/schema.org","@type":"FAQPage"[\s\S]*?)<\/script>/); if (!m) throw new Error('sin FAQPage')
  var j = JSON.parse(m[1]); FAQ.forEach(function (q) { j.mainEntity.push({ '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } }) })
  n = n.replace(m[1], function () { return JSON.stringify(j) })
  if ((n.match(/"@type":\s*"FAQPage"/g) || []).length !== 1) throw new Error('debe quedar un solo FAQPage')
  hs(raw).forEach(function (h) { if (n.indexOf(h) < 0) throw new Error('se perdió un encabezado: ' + h) })
  return { raw: n, ya: false }
}
function caja(r) {
  var i = r.indexOf('<h2'); if (i < 0) return null
  var j = r.indexOf('<h2', i + 3); if (j > 0) i = j
  return r.slice(0, i) + '<p style="background:#f7fafc;border-left:4px solid #2b6cb0;padding:14px 18px;margin:24px 0;border-radius:0 8px 8px 0;"><strong>Para empresas:</strong> revisa ' + a(URLN + '#' + ANCLA, 'qué programa de preparación para la jubilación conviene a una empresa en Chile') + '.</p>\n' + r.slice(i)
}
var DIR = path.join(__dirname, '../respaldos/2026-12-30-jubilacion'); fs.mkdirSync(DIR, { recursive: true })
async function vivo(ruta) { var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } }); return { s: r.status, t: await r.text() } }
var QS = '?context=edit&status=publish&_fields=id,content,link,excerpt,title,date,modified'
async function porSlug(slug) { for (var t of ['pages', 'posts']) { var r = await wp('/wp-json/wp/v2/' + t + QS + '&slug=' + slug); if (Array.isArray(r.j) && r.j[0]) return { tipo: t, id: r.j[0].id, raw: r.j[0].content.raw, j: r.j[0] } } throw new Error('no encontrado: ' + slug) }
function noindex(t) { return /<meta[^>]+name=.robots.[^>]*noindex/i.test(t) }
async function verificar() {
  var ok = true
  for (var u of [SLUG, ART, CAN, PEN]) {
    var v = await vivo('/' + u + '/?nc=' + Date.now()), t = v.t, faqs = [], malo = 0; fs.writeFileSync(path.join(DIR, 'diag-vivo-' + u + '.html'), t)
    ;(t.match(/<script type="application\/ld\+json"[^>]*>[\s\S]*?<\/script>/g) || []).forEach(function (s) { try { var o = JSON.parse(s.replace(/^<script[^>]*>|<\/script>$/g, '')); if (o['@type'] === 'FAQPage') faqs.push(o) } catch (e) { malo++ } })
    var h1 = (t.match(/<h1[\s>]/g) || []).length, bien = v.s === 200 && h1 === 1 && faqs.length === 1 && !malo && !noindex(t)
    console.log('VERIF', u, v.s, '| H1:', h1, '| FAQPage:', faqs.length, '| preguntas:', faqs[0] && faqs[0].mainEntity.length, '| JSON-LD inválidos:', malo, '| noindex:', noindex(t), '| enlaza al ancla:', t.indexOf('#' + ANCLA) >= 0)
    if (u === SLUG) { var nom = faqs[0] ? faqs[0].mainEntity.map(function (q) { return q.name }) : []; var e = FAQ.every(function (q) { return nom.indexOf(q[0]) >= 0 && t.indexOf('<h3>' + q[0] + '</h3>') >= 0 }), sec = t.indexOf('id="' + ANCLA + '"') >= 0; console.log('  sección:', sec, '| 3 FAQ visibles y en schema:', e); bien = bien && e && sec }
    ok = ok && bien
  }
  var sp = await vivo('/wp-sitemap-posts-page-1.xml?nc=' + Date.now()), so = await vivo('/wp-sitemap-posts-post-1.xml?nc=' + Date.now())
  var en = sp.t.indexOf(URLN) >= 0, en2 = [ART, CAN, PEN].every(function (s) { return so.t.indexOf('/' + s + '/') >= 0 }); console.log('VERIF sitemap: página', en, '| posts', en2); ok = ok && en && en2
  var ll = await vivo('/llms.txt?nc=' + Date.now()); console.log('VERIF llms.txt', ll.s, '| página:', ll.t.indexOf(SLUG) >= 0, '| ancla:', ll.t.indexOf('#' + ANCLA) >= 0)
  console.log(ok ? '✅ verificación OK' : '❌ verificación con fallas'); if (!ok) process.exitCode = 1
}
;(async function () {
  if (MODO === 'diag') {
    for (var u of (process.env.RUTAS || '').split(' ').filter(Boolean)) {
      if (u[0] === '/') { var v = await vivo(u); console.log(v.s, u, v.t.length); fs.writeFileSync(path.join(DIR, 'diag-' + u.replace(/[^a-z0-9]+/gi, '_') + '.html'), v.t); continue }
      var p = await porSlug(u); console.log(p.tipo, p.id, u, p.raw.length, p.j.date); fs.writeFileSync(path.join(DIR, 'diag-raw-' + u + '.json'), JSON.stringify(p.j))
    }
    return
  }
  if (MODO === 'verificar') return verificar()
  if (MODO === 'indexnow') {
    var CL = '434d50eeb044c41d60e514bf9243b624', k = await vivo('/' + CL + '.txt?nc=' + Date.now()); console.log('clave IndexNow en el sitio:', k.s, k.t.trim() === CL)
    var urls = [SLUG, ART, CAN, PEN].map(function (o) { return 'https://www.lablab.cl/' + o + '/' })
    var r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'www.lablab.cl', key: CL, keyLocation: 'https://www.lablab.cl/' + CL + '.txt', urlList: urls }) })
    console.log('IndexNow', r.status, urls.join(' ')); if (r.status !== 200 && r.status !== 202) process.exitCode = 1
    return
  }
  if (MODO === 'revertir') {
    for (var f of fs.readdirSync(DIR).filter(function (x) { return /^antes-/.test(x) })) { var b = JSON.parse(fs.readFileSync(path.join(DIR, f))); var w = await wp('/wp-json/wp/v2/' + b.tipo + '/' + b.id, { content: b.raw }); console.log('restaurado', b.tipo, b.id, w.s) }
    return
  }
  if (MODO !== 'prueba' && MODO !== 'aplicar') throw new Error('modo no disponible: ' + MODO)
  var p = await porSlug(SLUG), o = await porSlug(PEN)
  var CP = require('./lib/control-publicacion'), CC = require('./lib/chequeo-contenido')
  var bloque = SEC + FAQ.map(function (q) { return '<h3>' + q[0] + '</h3><p>' + q[1] + '</p>' }).join('')
  fs.writeFileSync(path.join(DIR, 'seccion-nueva.html'), bloque)
  var duro = CP.revisarLabLab(bloque).concat(CC.revisarDuro(bloque)); if (/diagn[óo]stico grat|transformacci/i.test(bloque)) duro.push({ tipo: 'regla LabLab', frase: 'competidor o diagnóstico gratis' })
  // Revisión sin reescritura: los reparos se leen a mano y, si corresponden, se corrige aquí
  var rs = await CC.revisar({ titulo: PREGUNTA, html: bloque, cliente: 'LabLab', hechos: CP.HECHOS, openaiKey: process.env.OPENAI_API_KEY, fetch: fetch })
  console.log('sección, duro:', JSON.stringify(duro), '| reparos:', rs.length); rs.forEach(function (x) { console.log('  REPARO', JSON.stringify(x)) })
  if (MODO === 'prueba') for (var J of require('../data/reemplazos-2026-12-30.json').posts) {
    var art = (await wp('/wp-json/wp/v2/posts/' + J.id + '?context=edit&_fields=content')).j.content.raw; J.reemplazos.forEach(function (x) { art = art.split(x[0]).join(x[1]) })
    var ra = (await CC.revisar({ titulo: String(J.id), html: art, cliente: 'LabLab', hechos: CP.HECHOS, openaiKey: process.env.OPENAI_API_KEY, fetch: fetch })).concat(CP.revisarLabLab(art))
    console.log('artículo', J.id, 'corregido, reparos:', ra.length); ra.forEach(function (x) { console.log('  ARTÍCULO', JSON.stringify(x)) })
  }
  if (duro.length) throw new Error('no se publica: regla dura')
  var planes = [], np = nueva(p.raw)
  if (!np.ya) planes.push([p, np.raw]); else console.log('= la sección ya estaba')
  if (o.raw.indexOf('#' + ANCLA) < 0) { var n = caja(o.raw); if (!n) throw new Error('sin punto de inserción'); planes.push([o, n]) } else console.log('= ya enlaza', o.id)
  planes.forEach(function (x) { if (x[1].length < x[0].raw.length) throw new Error('el cambio resta contenido') })
  console.log('cambios:', planes.map(function (x) { return x[0].tipo + ' ' + x[0].id + ' +' + (x[1].length - x[0].raw.length) }).join(', '))
  if (MODO !== 'aplicar') return console.log('(prueba) no se publica')
  if (rs.length && process.env.RUTAS !== 'reparos-leidos') throw new Error('hay reparos: léelos y repite con rutas=reparos-leidos')
  for (var x of planes) {
    var f2 = path.join(DIR, 'antes-' + x[0].tipo + '-' + x[0].id + '.json'); if (!fs.existsSync(f2)) fs.writeFileSync(f2, JSON.stringify({ tipo: x[0].tipo, id: x[0].id, raw: x[0].raw }))
    var w2 = await wp('/wp-json/wp/v2/' + x[0].tipo + '/' + x[0].id, { content: x[1] }); console.log('guardado', x[0].tipo, x[0].id, w2.s); if (w2.s !== 200) process.exitCode = 1
  }
  await new Promise(function (ok) { setTimeout(ok, 5000) })
  await verificar()
})().catch(function (e) { console.log('❌', e.message); process.exitCode = 1 })
