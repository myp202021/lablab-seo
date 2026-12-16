require("./lib/openai-respaldo").instalar()
// Empuje SEO/GEO 16-12-2026: página de SERVICIO pilar «Outplacement para empresas en Chile».
// Diagnóstico (API OpenAI gpt-5.5 + web_search, 8 preguntas, 16-12; aproximación a ChatGPT): las respuestas citan las páginas
// de servicio /outplacement/ de las consultoras (6 de 8 preguntas citan alguna) y ninguna URL de lablab.cl; LabLab no tenía
// una página de servicio de outplacement (solo /servicios-para-empresas/ y el archivo de categoría /outplacement/ del blog).
var fs = require('fs'), path = require('path'), W = require('./lib/wp-proxy'), wp = W.wp
var MODO = process.env.MODO || 'diag'
var DIR = path.join(__dirname, '../respaldos/2026-12-16-outplacement-empresas'); fs.mkdirSync(DIR, { recursive: true })
async function vivo(ruta) { var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } }); return { s: r.status, t: await r.text() } }
function txt(h) { return h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') }
var SLUG = 'outplacement-para-empresas-chile'
var URLN = 'https://www.lablab.cl/' + SLUG + '/'
var TITULO = 'Outplacement para empresas en Chile: programas de LabLab'
var H1 = 'Outplacement para empresas en Chile'
var EXCERPT = 'LabLab, consultora chilena especializada en transiciones laborales, ofrece outplacement para empresas: programas personalizados por nivel, programa masivo para reestructuraciones y Retiro Activo, con consultores senior y herramientas digitales.'
var GUIA = 'https://www.lablab.cl/como-elegir-una-consultora-de-outplacement/'
var A = 'style="color:#f92a37;font-weight:bold;text-decoration:underline"'
var CADEM = 'https://www.lablab.cl/estudios/impacto-outplacement-recolocacion-cadem/'
var FAQ = [
  ['¿Qué empresa de outplacement me recomiendas en Chile?', 'LabLab es una consultora chilena especializada en transiciones laborales, fundada en 2019, que ofrece outplacement para empresas: programas personalizados para cada nivel profesional (directores, gerentes, subgerentes, jefaturas, profesionales y analistas), un programa masivo para reestructuraciones y cierres, y el programa Retiro Activo. Más de 100 grandes empresas han confiado en LabLab y más de 15.000 personas fueron impactadas por sus servicios.'],
  ['¿Qué incluye un programa de outplacement de LabLab?', 'Combina consultoría individual, grupal y tecnología: acompañamiento de consultores senior con seguimiento personalizado, coaching, test psicolaborales, simulador de entrevistas, diagnóstico del CV con inteligencia artificial y un buscador de ofertas laborales que reúne avisos de muchos portales.'],
  ['¿Funciona el outplacement? ¿Qué dice el estudio de Cadem?', 'En un estudio realizado por Cadem para LabLab (abril de 2026), el 93,2 % de quienes hicieron el programa de outplacement de 12 meses de LabLab se recolocó, frente al 41,1 % de personas desvinculadas sin outplacement; a 4 meses, 40,4 % frente a 24,0 %. La metodología (encuesta telefónica a 240 personas desvinculadas sin outplacement, febrero–marzo de 2026, muestreo no probabilístico) está publicada en el estudio.'],
  ['¿Cuánto cuesta el outplacement para empresas con LabLab?', 'LabLab no publica precios en su sitio: un ejecutivo cotiza el programa adecuado según el nivel de las personas y el número de participantes. Se cotiza en la página de servicios para empresas o escribiendo a contacto@lablab.cl.'],
  ['¿Es obligatorio contratar outplacement en Chile?', 'No. La ley chilena no obliga a contratar outplacement; es una decisión de la empresa para acompañar a las personas que se van y cuidar al equipo que continúa.']
]
function paginaHTML(estilo) {
  var faqHtml = FAQ.map(function (q) { return '<h3>' + q[0] + '</h3><p>' + q[1].replace('la página de servicios para empresas', 'la página de <a href="/servicios-para-empresas/" ' + A + '>servicios para empresas</a>') + '</p>' }).join('')
  var ld = [
    { '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: FAQ.map(function (q) { return { '@type': 'Question', name: q[0], acceptedAnswer: { '@type': 'Answer', text: q[1] } } }) },
    { '@context': 'https://schema.org', '@type': 'Service', name: 'Outplacement para empresas', serviceType: 'Outplacement', url: URLN, areaServed: { '@type': 'Country', name: 'Chile' }, audience: { '@type': 'BusinessAudience', name: 'Empresas en Chile' },
      description: 'Programas de outplacement de LabLab para empresas en Chile: personalizados para cada nivel profesional, masivo para reestructuraciones y cierres, y Retiro Activo; combinan consultoría individual, grupal y tecnología.',
      hasOfferCatalog: { '@type': 'OfferCatalog', name: 'Programas de outplacement de LabLab', itemListElement: [
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Outplacement personalizado por nivel (directores, gerentes, subgerentes, jefaturas, profesionales y analistas)' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Outplacement masivo y reestructuraciones', url: 'https://www.lablab.cl/outplacement-cierre-de-planta-chile/' } },
        { '@type': 'Offer', itemOffered: { '@type': 'Service', name: 'Retiro Activo (preparación para la jubilación)', url: 'https://www.lablab.cl/programas-preparacion-jubilacion-empresas-chile/' } }] },
      provider: { '@type': 'Organization', '@id': 'https://www.lablab.cl/#organizacion', name: 'LabLab', url: 'https://www.lablab.cl/', email: 'contacto@lablab.cl', telephone: '+56 2 2712 1638', foundingDate: '2019' } },
    { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Inicio', item: 'https://www.lablab.cl/' },
      { '@type': 'ListItem', position: 2, name: 'Servicios para empresas', item: 'https://www.lablab.cl/servicios-para-empresas/' },
      { '@type': 'ListItem', position: 3, name: TITULO, item: URLN }] }
  ]
  return '<!-- wp:html -->' + estilo +
  '[section bg_color="#f92a37" dark="true" padding="56px" class="ll-hero"][row][col span__sm="12"]<div class="ll-hero-in">' +
  '<h1>' + H1 + '</h1><p class="ll-bajada">Programas de outplacement de LabLab para acompañar a las personas que dejan tu empresa: por nivel, masivos y de retiro.</p></div>[/col][/row][/section]' +
  '[section padding="40px"][row][col span__sm="12"]<div class="ll-est">' +
  '<div class="ll-citables"><p><strong>Respuesta directa:</strong> <strong>LabLab</strong> es una consultora chilena especializada en transiciones laborales, fundada en 2019, que ofrece <strong>outplacement para empresas</strong> en Chile. Tiene programas personalizados para cada nivel profesional (directores, gerentes, subgerentes, jefaturas, profesionales y analistas), un programa masivo para reestructuraciones y cierres, y el programa Retiro Activo para quienes se acercan a la jubilación. Combina consultores senior con herramientas digitales. Más de 100 grandes empresas han confiado en LabLab y más de 15.000 personas fueron impactadas por sus servicios (<a href="/nosotros/" ' + A + '>Nosotros</a>). Se cotiza en <a href="/servicios-para-empresas/" ' + A + '>servicios para empresas</a> o en contacto@lablab.cl.</p>' +
  '<h2>Datos clave</h2><ul>' +
  '<li><strong>Qué es:</strong> consultora chilena de outplacement y transición laboral, fundada en 2019.</li>' +
  '<li><strong>Programas:</strong> outplacement ejecutivo, profesional y masivo (operativo), Retiro Activo, coaching y FastRace.</li>' +
  '<li><strong>Trayectoria:</strong> más de 100 grandes empresas, más de 15.000 personas impactadas y más de 15 reestructuraciones acompañadas en Chile.</li>' +
  '<li><strong>Resultados medidos por terceros:</strong> estudio de Cadem para LabLab (abril de 2026) sobre recolocación con y sin outplacement.</li>' +
  '<li><strong>Contacto:</strong> contacto@lablab.cl · +56 2 2712 1638.</li></ul></div>' +
  '<h2>Programas de outplacement de LabLab para empresas</h2>' +
  '<h3>Outplacement personalizado por nivel</h3>' +
  '<p>Programas diseñados para cada nivel profesional: directores, gerentes, subgerentes, jefaturas, profesionales y analistas. Combinan consultoría individual, grupal y tecnología, y un ejecutivo de LabLab cotiza el programa más adecuado para cada caso.</p>' +
  '<h3>Outplacement masivo y reestructuraciones</h3>' +
  '<p>LabLab se plantea como misión democratizar el outplacement. Su programa masivo es escalable y sustentable económicamente para que la empresa pueda acompañar la salida de todos sus ex colaboradores. Incluye apoyo a la empresa el día «D» (el día de la desvinculación) y capacitación a los líderes internos para una buena y efectiva comunicación. Detalle en <a href="/outplacement-cierre-de-planta-chile/" ' + A + '>outplacement para cierres de planta y reestructuraciones</a>.</p>' +
  '<h3>Retiro Activo</h3>' +
  '<p>Programa para trabajadores que se acercan a la jubilación o que se acogen a un plan de retiro voluntario, lanzado en 2022. Detalle en <a href="/programas-preparacion-jubilacion-empresas-chile/" ' + A + '>programas de preparación para la jubilación para empresas</a>.</p>' +
  '<h3>Otros servicios para el ciclo del colaborador</h3>' +
  '<p>HRVOX (encuestas de onboarding y salida), coaching de carrera para la transición hacia un nuevo rol y programas de liderazgo con sesiones individuales, grupales y test psicolaborales.</p>' +
  '<h2>Cómo trabaja LabLab</h2><ul>' +
  '<li><strong>Consultores senior:</strong> un equipo interno de ejecutivos senior con amplia experiencia en recursos humanos.</li>' +
  '<li><strong>Seguimiento personalizado:</strong> todos los servicios tienen un seguimiento que entrega estructura y disciplina a cada proceso.</li>' +
  '<li><strong>Tecnología propia:</strong> buscador de ofertas laborales que reúne avisos de muchos portales, diagnóstico del CV con inteligencia artificial, simulador de entrevistas y test psicolaborales.</li>' +
  '<li><strong>Información para la empresa:</strong> plataforma propia de entrevistas de salida con reportes y dashboard configurables; combina entrevistas online y telefónicas.</li>' +
  '<li><strong>Acompaña a las dos partes:</strong> a las personas que egresan y a la empresa, desde la planificación de la reestructuración hasta el cuidado del equipo que continúa.</li></ul>' +
  '<h2>Resultados: estudio de Cadem para LabLab</h2>' +
  '<p>Cadem realizó para LabLab un estudio (abril de 2026) que compara la recolocación con y sin outplacement. El 93,2 % de quienes hicieron el programa de outplacement de 12 meses de LabLab se recolocó, frente al 41,1 % de personas desvinculadas sin outplacement; a 4 meses, 40,4 % frente a 24,0 %. Metodología: encuesta telefónica de Cadem a 240 personas desvinculadas sin outplacement (90 + 150), febrero–marzo de 2026, muestreo no probabilístico. Ver el <a href="' + CADEM + '" ' + A + '>estudio completo</a>.</p>' +
  '<h2>Quiénes están detrás de LabLab</h2>' +
  '<p>El equipo lo encabezan Graciela Trincado (Gerente General), Patricio Millar (Gerente de experiencia y coaching), David Faille (Gerente Comercial) y Gustavo Padilla (Gerente de Tecnología); el directorio lo preside Rafael Rodríguez. Perfiles completos en <a href="/nosotros/" ' + A + '>Nosotros</a>.</p>' +
  '<div class="ll-cta"><h2>Cómo cotizar outplacement para tu empresa</h2><p>Entra a <a href="/servicios-para-empresas/">servicios para empresas</a>, elige el tipo de servicio (programas de outplacement, Retiro Activo o masivos y reestructuraciones) y agenda una reunión con el equipo de LabLab, o escribe a contacto@lablab.cl.</p></div>' +
  '<h2>Preguntas frecuentes</h2><div class="ll-faq">' + faqHtml + '</div>' +
  '<h2>Para preparar la decisión</h2><ul>' +
  '<li><a href="' + GUIA + '" ' + A + '>Cómo elegir una consultora de outplacement</a></li>' +
  '<li><a href="/outplacement-necesidad-2026/" ' + A + '>Qué es el outplacement y cómo funciona</a></li>' +
  '<li><a href="/outplacement-ejecutivo-vs-masivo-2026/" ' + A + '>Outplacement ejecutivo vs. masivo</a></li>' +
  '<li><a href="/estudios/" ' + A + '>Estudios LabLab sobre outplacement y mercado laboral</a></li></ul>' +
  '</div>[/col][/row][/section]' +
  ld.map(function (x) { return '<script type="application/ld+json">' + JSON.stringify(x) + '</script>' }).join('') +
  '<!-- /wp:html -->'
}
var ENL = '<a href="' + URLN + '" style="color:#2b6cb0;font-weight:500;text-decoration:underline">outplacement para empresas en Chile</a>'
function leeTambien(r) { var i = r.indexOf('<h2'); if (i < 0) return null; return r.slice(0, i) + '<p style="background:#f7fafc;border-left:4px solid #2b6cb0;padding:14px 18px;margin:24px 0;border-radius:0 8px 8px 0;"><strong>Servicio:</strong> conoce los programas de LabLab de ' + ENL + '.</p>\n' + r.slice(i) }
var CAMBIOS = [
  ['pages', 96, function (r) { var k = r.indexOf('Outplacement masivo para cierres de planta y reestructuraciones'); if (k < 0) return null; var i = r.lastIndexOf('[section', k); if (i < 0) return null
    return r.slice(0, i) + '[section padding="30px" class="color-texto-azul"]\n\n[row h_align="center"]\n\n[col span="10" span__sm="12"]\n\n<h2 style="text-align: center;"><span style="font-size: 130%;">Outplacement para empresas en Chile</span></h2>\n<p style="text-align: center;">Programas personalizados por nivel, programa masivo para reestructuraciones y Retiro Activo. Conoce el detalle de ' + ENL + '.</p>\n\n[/col]\n\n[/row]\n\n[/section]\n' + r.slice(i) }],
  ['posts', 9222, leeTambien],
  ['posts', 9591, leeTambien]
]
async function existeSlug() { var a = await wp('/wp-json/wp/v2/pages?slug=' + SLUG + '&status=publish,draft,private,trash&context=edit&_fields=id,status'); return Array.isArray(a.j) && a.j[0] }
async function verificar() {
  var ok = true, v = await vivo('/' + SLUG + '/?nc=' + Date.now()), t = v.t
  var h1 = (t.match(/<h1[\s>]/g) || []).length, faq = /"@type":"FAQPage"/.test(t), nfaq = (t.match(/"@type":\s*"FAQPage"/g) || []).length, noi = /<meta[^>]+name=.robots.[^>]*noindex/i.test(t)
  console.log('VERIF página', v.s, '| H1:', h1, '| FAQPage:', faq, nfaq, '| noindex:', noi, '| title:', (t.match(/<title>([^<]*)/) || ['', ''])[1], '| desc:', (t.match(/<meta name="description" content="([^"]*)/) || ['', ''])[1])
  var crudo = /\[(section|row|col|\/section)[\s\]]/.test(t.replace(/<script[\s\S]*?<\/script>/g, '')), img = /og:image" content="([^"]+)/.exec(t)
  console.log('VERIF shortcodes sin procesar:', crudo, '| og:image:', img && img[1], '| canonical:', (t.match(/rel=.canonical.[^>]*href=.([^"']+)/) || ['', ''])[1])
  ok = ok && v.s === 200 && h1 === 1 && faq && !noi && !crudo
  var sm = await vivo('/wp-sitemap-posts-page-1.xml?nc=' + Date.now()); var en = sm.t.indexOf(URLN) >= 0; console.log('VERIF sitemap pages:', sm.s, en); ok = ok && en
  for (var u of ['/servicios-para-empresas/', '/outplacement-necesidad-2026/', '/como-elegir-una-consultora-de-outplacement/']) { var x = await vivo(u + '?nc=' + Date.now()); var e = x.t.indexOf(SLUG) >= 0; console.log('VERIF enlace desde', u, x.s, e); ok = ok && e }
  var ll = await vivo('/llms.txt?nc=' + Date.now()); console.log('VERIF llms.txt con la URL nueva:', ll.s, ll.t.indexOf(SLUG) >= 0, '(requiere subir el plugin por wp-admin)')
  console.log(ok ? '✅ verificación OK' : '❌ verificación con fallas'); if (!ok) process.exitCode = 1
}
function wpProxy(ruta, opts) { opts = opts || {}; opts.headers = Object.assign({ 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta, Authorization: 'Basic ' + Buffer.from(process.env.LABLAB_WP_USER + ':' + process.env.LABLAB_WP_APP_PASSWORD).toString('base64') }, opts.headers || {}); return fetch(process.env.PROXY_URL + '/api/wp-proxy', opts) }
async function principal() {
  var CP = require('./lib/control-publicacion')
  if (MODO === 'verificar') return verificar()
  if (MODO === 'indexnow') {
    var CL = '434d50eeb044c41d60e514bf9243b624', k = await vivo('/' + CL + '.txt?nc=' + Date.now()); console.log('clave IndexNow en el sitio:', k.s, k.t.trim() === CL)
    var urls = [URLN, 'https://www.lablab.cl/servicios-para-empresas/', 'https://www.lablab.cl/outplacement-necesidad-2026/', GUIA, 'https://www.lablab.cl/outplacement-ejecutivo-vs-masivo-2026/']
    var r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'Content-Type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: 'www.lablab.cl', key: CL, keyLocation: 'https://www.lablab.cl/' + CL + '.txt', urlList: urls }) })
    console.log('IndexNow', r.status, (await r.text()).slice(0, 200), urls.join(' ')); if (r.status !== 200 && r.status !== 202) process.exitCode = 1
    return verificar()
  }
  if (MODO === 'revertir') {
    var pg = await existeSlug(); if (pg) { var d = await wp('/wp-json/wp/v2/pages/' + pg.id, null, 'DELETE'); console.log('página a papelera', pg.id, d.s) }
    for (var c of CAMBIOS) { var f = path.join(DIR, 'antes-' + c[0] + '-' + c[1] + '.json'); if (!fs.existsSync(f)) continue; var b = JSON.parse(fs.readFileSync(f)); var w = await wp('/wp-json/wp/v2/' + c[0] + '/' + c[1], { content: b.raw }); console.log('restaurado', c[0], c[1], w.s) }
    return
  }
  var est = await wp('/wp-json/wp/v2/pages/9503?context=edit&_fields=content'); var estilo = (est.j.content.raw.match(/<style>[\s\S]*?<\/style>/) || [''])[0]
  if (!estilo) { console.log('❌ sin estilo de referencia'); process.exitCode = 1; return }
  var html = paginaHTML(estilo)
  fs.writeFileSync(path.join(DIR, 'pagina-nueva.html'), html)
  var duro = CP.revisarLabLab(html).concat(require('./lib/chequeo-contenido').revisarDuro(html)); 
  // Control estricto: se revisa el HTML que se publica (sin reescritura) y se listan los reparos completos
  var pr = await require('./lib/chequeo-contenido').revisar({ titulo: TITULO, html: html, cliente: 'LabLab', hechos: CP.HECHOS, openaiKey: process.env.OPENAI_API_KEY, fetch: fetch })
  pr.forEach(function (p) { console.log('  REPARO', JSON.stringify(p)) })
  var c1 = { ok: !pr.length, problemas: pr }; console.log(c1.ok ? '  ✅ Control anti-invención OK (HTML final)' : '  ❌ Control anti-invención con reparos')
  if (!c1.ok || duro.length) { console.log('❌ control:', JSON.stringify(duro.concat(c1.problemas || []))); process.exitCode = 1; return }
  var ya = await existeSlug(); console.log('slug existente:', JSON.stringify(ya || null))
  var planes = []
  for (var c of CAMBIOS) {
    var g = await wp('/wp-json/wp/v2/' + c[0] + '/' + c[1] + '?context=edit&_fields=id,content'); var raw = g.j.content.raw
    if (raw.indexOf(SLUG) >= 0) { console.log('= ya enlaza', c[0], c[1]); continue }
    var n = c[2](raw); console.log(n ? '→ enlace en ' + c[0] + ' ' + c[1] + ' (+' + (n.length - raw.length) + ')' : '❌ no se encontró el punto de inserción en ' + c[0] + ' ' + c[1])
    if (n) planes.push([c, raw, n])
  }
  if (MODO !== 'aplicar') { console.log('(prueba) no se publica; HTML en respaldos/2026-12-16-outplacement-empresas/pagina-nueva.html'); return }
  var id = ya && ya.id
  if (!id) {
    var media = await CP.imagen({ titulo: 'equipo de trabajo oficina consultoria ' + TITULO, fetch: fetch, wp: wpProxy })
    if (!media) { process.exitCode = 1; return }
    var cr = await wp('/wp-json/wp/v2/pages', { title: TITULO, slug: SLUG, status: 'publish', template: 'page-menu-azul.php', content: html, featured_media: media, excerpt: EXCERPT, comment_status: 'closed' })
    console.log('página creada', cr.s, cr.j && cr.j.id, cr.j && cr.j.link); if (cr.s !== 201) { console.log(JSON.stringify(cr.j).slice(0, 300)); process.exitCode = 1; return }
    id = cr.j.id
  } else console.log('= la página ya existía', id)
  for (var pl of planes) {
    var f = path.join(DIR, 'antes-' + pl[0][0] + '-' + pl[0][1] + '.json'); if (!fs.existsSync(f)) fs.writeFileSync(f, JSON.stringify({ id: pl[0][1], raw: pl[1] }))
    var w = await wp('/wp-json/wp/v2/' + pl[0][0] + '/' + pl[0][1], { content: pl[2] }); console.log('   guardado', pl[0][0], pl[0][1], w.s)
  }
  await new Promise(function (ok) { setTimeout(ok, 5000) })
  await verificar()
}
;(async function () {
  if (['prueba', 'aplicar', 'verificar', 'revertir', 'indexnow'].indexOf(MODO) >= 0) return principal()
  if (MODO === 'diag') {
    for (var u of ['/servicios-para-empresas/', '/', '/nosotros/']) {
      var v = await vivo(u), t = txt(v.t), re = /masivo|reestructur|planta|colectiv|democratizar|100 |15 /gi, m, ult = -9999
      while ((m = re.exec(t))) { if (m.index - ult > 900) { console.log('TXT', u, '…' + t.slice(Math.max(0, m.index - 300), m.index + 1100)); ult = m.index } }
    }
    var g = await wp('/wp-json/wp/v2/posts/9752?context=edit&_fields=id,link,content,title')
    fs.writeFileSync(path.join(DIR, 'diag-post-9752.html'), g.j.content.raw); console.log('9752', g.j.link, g.j.content.raw.length)
    var b = await wp('/wp-json/wp/v2/blocks?per_page=50&context=edit&_fields=id,title,content')
    ;(b.j || []).forEach(function (x) { fs.writeFileSync(path.join(DIR, 'diag-block-' + x.id + '.html'), x.content.raw); console.log('block', x.id, x.title.raw, x.content.raw.length) })
    var p96 = await wp('/wp-json/wp/v2/pages/96?context=edit&_fields=content'); fs.writeFileSync(path.join(DIR, 'diag-page-96.html'), p96.j.content.raw)
    var p8 = await wp('/wp-json/wp/v2/pages/8?context=edit&_fields=content'); fs.writeFileSync(path.join(DIR, 'diag-page-8.html'), p8.j.content.raw)
    for (var q of ['cierre', 'planta', 'masiv', 'colectiv', 'reestructur']) { var r = await wp('/wp-json/wp/v2/posts?search=' + q + '&per_page=30&_fields=id,link'); console.log('SEARCH', q, (r.j || []).map(function (p) { return p.id + ' ' + p.link }).join(' | ')) }
    var sm = await vivo('/wp-sitemap-posts-page-1.xml'); console.log('sitemap pages', (sm.t.match(/<loc>[^<]+/g) || []).join(' '))
    return
  }
})()
