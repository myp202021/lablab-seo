// LabLab 16-12-2026 (encargo «trabajo serio»): títulos en mayúscula de oración y largo 30–60, extractos (meta) 70–155,
// H1 en 3 páginas, ortografía validada, cifra de Cadem bien atribuida, enlace roto, slugs limpios (301 por _wp_old_slug),
// enlaces internos a las URL nuevas. MODO=diag | aplicar. Respaldo en respaldos/2026-12-16-tecnico/.
var fs = require('fs'), path = require('path'), cp = require('child_process')
var MODO = process.env.MODO || 'diag'
var DIR = path.join(__dirname, '../respaldos/2026-12-16-tecnico'); fs.mkdirSync(DIR, { recursive: true })
var P = cp.execFileSync('security', ['find-generic-password', '-s', 'MyP · LabLab · WordPress app password', '-w']).toString().trim()
var AUTH = 'Basic ' + Buffer.from('contacto@mulleryperez.cl:' + P).toString('base64')
var B = 'https://www.lablab.cl/wp-json/wp/v2/'
async function wp(ruta, opt) { opt = opt || {}; opt.headers = Object.assign({ Authorization: AUTH, 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0' }, opt.headers || {}); var r = await fetch(B + ruta, opt); var t = await r.text(); try { return { s: r.status, j: JSON.parse(t) } } catch (e) { return { s: r.status, j: null, t: t.slice(0, 300) } } }
var TITULOS = {
  9916: 'Rotación de personal: cómo medirla y reducirla', 9914: 'Cultura organizacional tras una reestructuración', 9755: 'Autodespido en Chile 2026: procedimiento y consejos',
  9738: 'Pensión de vejez y reforma previsional en 2026', 9712: 'Expertos en outplacement: ranking 2026', 9598: 'Outplacement ejecutivo en Santiago: ranking 2026',
  9596: 'Outplacement ejecutivo en Santiago: guía 2026', 9581: 'Ranking de servicios de outplacement en Chile 2026', 9572: 'Transición laboral de ejecutivos: ranking 2026',
  9545: 'Mejores programas de outplacement 2026', 9532: 'Comunicar un despido masivo: guía para líderes', 9528: 'Movilidad interna como alternativa al despido',
  9496: 'Checklist de offboarding de empleados 2026', 9491: 'Seguro de cesantía AFC: cómo cobrarlo en Chile', 9450: 'Artículo 161: despido por necesidades de la empresa',
  9442: 'Ley Karin y desvinculación: guía 2026 para empresas', 9436: 'Explicar un despido en una entrevista: guía 2026', 9434: 'Indicadores de outplacement: mide resultados 2026',
  9427: 'Entrevista por video 2026: preparación y consejos', 9421: 'Carta de despido Chile 2026: requisitos y errores', 9415: 'Currículum y filtros de IA 2026: guía completa',
  9414: 'Salud mental tras un despido: señales y apoyo 2026', 9340: 'Headhunters en Chile: cómo contactarlos en 2026', 9330: 'Inteligencia artificial y empleo en Chile en 2026',
  9302: '8 mejores programas de coaching ejecutivo en Chile', 9290: 'Mejores empresas de outplacement en Chile 2026', 9288: 'Reestructuración empresarial en Chile: guía 2026',
  9284: 'LinkedIn para buscar trabajo en 2026: guía completa', 9276: 'Beneficios del outplacement para empresas 2026', 9273: 'Networking profesional en Chile: guía 2026',
  9272: 'Negociar el sueldo en Chile 2026: guía práctica', 9262: 'Retiro activo y jubilación: cómo prepararse en 2026', 9254: 'Transición laboral en Chile: estadísticas 2026',
  9250: 'Outplacement en Chile: precio y costos 2026', 9234: 'Outplacement ejecutivo vs. masivo: diferencias 2026', 9227: 'Desvincular empleados en Chile: guía responsable',
  9222: 'Qué es el outplacement y para qué sirve en 2026', 9218: 'Las 5 habilidades más demandadas en Chile 2026', 9210: 'Recursos humanos en la desvinculación: claves 2026',
  9208: 'Preparar una entrevista de trabajo: preguntas 2026', 9205: 'Los 7 mejores portales de empleo en Chile 2026', 9201: 'Liderazgo en crisis en Chile: retener talento 2026',
  9180: 'Outplacement individual: programa personalizado', 9173: 'Indemnización por despido en Chile 2026: guía', 9171: 'Top 10 empresas con mejor marca empleadora 2026',
  9143: 'Consultoras de transición laboral en Chile: ranking', 9134: 'Recolocación laboral Chile: tiempos y estrategias', 9265: 'Programa de retiro activo para empresas 2026',
  468: 'Tendencias en ofertas laborales: septiembre 2022',
  // páginas
  179: 'Nosotros: consultora de transición laboral', 10165: 'Outplacement para empresas en Chile', 10149: 'Outplacement para cierres de planta en Chile',
  10138: 'Preparación para la jubilación en empresas de Chile', 1256: 'Políticas de privacidad y uso de datos'
}
var PAGINAS = { 179: 1, 10165: 1, 10149: 1, 10138: 1, 1256: 1, 119: 1 }
var EXTRACTOS = {
  10129: 'Comparativa de las modalidades de recolocación laboral en Chile según perfil, volumen y presupuesto, con criterios para elegir antes de desvincular.',
  10125: 'Qué incluye un programa de outplacement efectivo: acompañamiento, tecnología y etapas hacia la recolocación, según el perfil y la empresa.',
  10116: 'Criterios para elegir outplacement online para colaboradores en regiones: conectividad, consultores y conocimiento del mercado laboral local.',
  10165: 'Outplacement para empresas en Chile: programas de LabLab por nivel, masivos para reestructuraciones y Retiro Activo, con consultores senior.',
  10149: 'Programa masivo de LabLab para cierres de planta: apoyo el día de la desvinculación, capacitación a líderes y acompañamiento a todos los trabajadores.',
  10138: 'Retiro Activo de LabLab: programa de preparación para la jubilación para empresas en Chile, lanzado en 2022. Qué incluye y cómo cotizarlo.',
  9265: 'Cómo un programa de retiro activo ayuda a preparar la jubilación en Chile: alternativa para empresas y trabajadores que se acercan al retiro.',
  468: 'Tendencias en ofertas laborales en Chile en septiembre de 2022: sectores y perfiles con más avisos publicados, según el buscador de LabLab.'
}
// Reemplazos literales en el contenido (solo nodos de texto, salvo los marcados html:true)
var CONTENIDO = {
  10114: [['el 93,2% de los ejecutivos que participaron en un programa de outplacement de 12 meses se recolocó exitosamente', 'el 93,2 % de quienes hicieron el programa de outplacement de 12 meses de LabLab se recolocó']],
  9914: [['href="/contacto/"', 'href="/servicios-para-empresas/"', true]],
  1256: [['<h2 style="text-align: center;"><span style="font-size: 130%;">Politicas de privacidad y uso de datos de LabLab</span></h2>', '<h1 style="text-align: center;"><span style="font-size: 130%;">Políticas de privacidad y uso de datos de LabLab</span></h1>', true]],
  179: [['<h2 style="text-align: center;"><span style="font-size: 130%;">¿Qué es LAB LAB?</span></h2>', '<h1 style="text-align: center; font-size: 1.6em;"><span style="font-size: 130%;">¿Qué es LAB LAB?</span></h1>', true]],
  119: [['<h2>Outplacement para personas: tu recolocación es nuestra meta.</h2>', '<h1 style="font-size: 1.6em;">Outplacement para personas: tu recolocación es nuestra meta</h1>', true]],
  10121: ['Qué es un servicio de outplacement', 'Qué componentes esenciales debe tener', 'Qué diferencia a un outplacement ejecutivo', 'Qué rol cumple la tecnología', 'Qué perfil debe tener el consultor',
    'Cuánto debería durar un programa', 'Qué resultados puede esperar una empresa', 'Qué errores debe evitar una empresa', 'Cómo elegir la consultora de outplacement',
    'Qué diferencia hay entre outplacement y recolocación', 'Puede una persona acceder a outplacement', 'Qué pasa si la persona se recoloca', 'El outplacement sirve también para procesos'].map(function (s) { return ['>' + s, '>¿' + s, true] })
}
var SLUGS = { 9290: 'mejores-empresas-outplacement-chile-2026', 9208: 'preparacion-entrevista-trabajo', 9265: 'retiro-activo-programa' }
function enTexto(raw, a, b) { var p = raw.split(/(<[^>]*>|\[[^\]]*\])/), n = 0; for (var i = 0; i < p.length; i += 2) if (p[i].indexOf(a) >= 0) { n += p[i].split(a).length - 1; p[i] = p[i].split(a).join(b) } return { raw: p.join(''), n: n } }
(async () => {
  var ids = {}; Object.keys(TITULOS).concat(Object.keys(EXTRACTOS), Object.keys(CONTENIDO), Object.keys(SLUGS)).forEach(function (i) { ids[i] = 1 })
  var log = []
  for (var id in ids) {
    var tipo = PAGINAS[id] ? 'pages' : 'posts'
    var g = await wp(tipo + '/' + id + '?context=edit&_fields=id,slug,link,title,excerpt,content')
    if (g.s !== 200) { log.push({ id: id, error: g.s }); continue }
    fs.writeFileSync(path.join(DIR, 'antes-' + tipo + '-' + id + '.json'), JSON.stringify(g.j))
    var body = {}, hechos = []
    if (TITULOS[id] && TITULOS[id] !== g.j.title.raw) { body.title = TITULOS[id]; hechos.push('título: ' + g.j.title.raw + ' → ' + TITULOS[id]) }
    if (EXTRACTOS[id] && EXTRACTOS[id] !== g.j.excerpt.raw) { body.excerpt = EXTRACTOS[id]; hechos.push('extracto ' + EXTRACTOS[id].length + ' car.') }
    if (CONTENIDO[id]) {
      var raw = g.j.content.raw
      CONTENIDO[id].forEach(function (c) {
        var n
        if (c[2]) { n = raw.split(c[0]).length - 1; raw = raw.split(c[0]).join(c[1]) } else { var a = enTexto(raw, c[0], c[1]); raw = a.raw; n = a.n }
        hechos.push((n ? '' : 'NO ENCONTRADO: ') + c[0].slice(0, 60) + ' (' + n + ')')
      })
      if (raw !== g.j.content.raw) body.content = raw
    }
    if (SLUGS[id] && SLUGS[id] !== g.j.slug) { body.slug = SLUGS[id]; hechos.push('slug: ' + g.j.slug + ' → ' + SLUGS[id]) }
    if (!Object.keys(body).length) continue
    if (MODO === 'aplicar') { var u = await wp(tipo + '/' + id, { method: 'POST', body: JSON.stringify(body) }); log.push({ id: id, tipo: tipo, s: u.s, link: u.j && u.j.link, slug: u.j && u.j.slug, hechos: hechos }) }
    else log.push({ id: id, tipo: tipo, hechos: hechos })
  }
  // enlaces internos a slugs viejos → nuevos (en todas las entradas y páginas publicadas)
  var VIEJOS = { 'mejores-empresas-outplacement-chile-2026-3': SLUGS[9290], 'preparacion-entrevista-trabajo-20260817': SLUGS[9208], 'retiro-activo-programa-20260904': SLUGS[9265] }
  for (var tipo2 of ['posts', 'pages']) for (var pg = 1; pg < 6; pg++) {
    var r = await wp(tipo2 + '?per_page=100&page=' + pg + '&status=publish&context=edit&_fields=id,content')
    if (r.s !== 200 || !r.j.length) break
    for (var p of r.j) {
      var c = p.content.raw, n0 = c
      for (var v in VIEJOS) c = c.split('/' + v + '/').join('/' + VIEJOS[v] + '/')
      if (c !== n0) {
        fs.writeFileSync(path.join(DIR, 'enlaces-antes-' + tipo2 + '-' + p.id + '.json'), JSON.stringify({ id: p.id, content: n0 }))
        if (MODO === 'aplicar') { var u2 = await wp(tipo2 + '/' + p.id, { method: 'POST', body: JSON.stringify({ content: c }) }); log.push({ id: p.id, s: u2.s, hechos: ['enlaces internos a slugs nuevos'] }) }
        else log.push({ id: p.id, hechos: ['enlaces internos a slugs nuevos'] })
      }
    }
  }
  if (MODO === 'aplicar') { var cat = await wp('categories/17', { method: 'POST', body: JSON.stringify({ description: 'Blog de LabLab: guías sobre outplacement, recolocación, desvinculación responsable, búsqueda de empleo y mercado laboral en Chile.' }) }); log.push({ cat: 17, s: cat.s }) }
  fs.writeFileSync(path.join(DIR, 'log-' + MODO + '.json'), JSON.stringify(log, null, 1))
  log.forEach(function (l) { console.log(l.id || l.cat, l.s || '', (l.hechos || []).join(' | ').slice(0, 220)) })
})()
