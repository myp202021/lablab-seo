// 27 nov 2026 (agente SEO/GEO M&P). Correcciones técnicas y de exactitud, con respaldo de cada post en respaldos/2026-11-27/.
// 1) Títulos con la marca repetida («… – LabLab» + el tema agrega « – LabLab»): se quita el sufijo del título del post.
// 2) Enlaces internos rotos (/contacto, /sobre-lablab no existen): → /servicios-para-empresas/ (personas: /servicios-para-personas/), /nosotros/.
// 3) Frases con cifras atribuidas al INE/DT que no existen y «15 años» (LabLab es de 2019) en 9598 y 9596 (regla feedback-blogs-sin-cifras-inventadas).
// 4) 9758 (/outplacement-ejecutivo-santiago/, publicado hoy por el agente semanal) repite 9598 y trae cifra INE inventada → BORRADOR
//    «-consolidado» y 301 a 9598 (mismo método autorizado 18 y 26 nov). Revertir: republicar 9758 con slug outplacement-ejecutivo-santiago.
// Uso: node scripts/correcciones-2026-11-27.js (ver) | MODO=aplicar node scripts/correcciones-2026-11-27.js
var fs = require('fs'), cp = require('child_process')
var P = cp.execFileSync('security', ['find-generic-password', '-s', 'MyP · LabLab · WordPress app password', '-w']).toString().trim()
var A = 'Basic ' + Buffer.from('contacto@mulleryperez.cl:' + P).toString('base64')
var DIR = __dirname + '/../respaldos/2026-11-27/', APLICAR = process.env.MODO === 'aplicar'
async function wp(path, body) {
  var r = await fetch('https://www.lablab.cl' + path, { method: body ? 'POST' : 'GET', headers: { Authorization: A, 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 (Macintosh) Chrome/130' }, body: body ? JSON.stringify(body) : undefined })
  var t = await r.text(); try { return { s: r.status, j: JSON.parse(t) } } catch (e) { return { s: r.status, j: t.slice(0, 300) } }
}
async function post(id) { var p = (await wp('/wp-json/wp/v2/posts/' + id + '?context=edit')).j; if (!fs.existsSync(DIR + 'post-' + id + '.json')) fs.writeFileSync(DIR + 'post-' + id + '.json', JSON.stringify(p)); return p }
var TITULOS = [9758, 9729, 9712, 9601, 9559, 9545, 9522, 9485]
var PERSONAS = [9755]
var FRASES = {
  9598: [
    [', con un aumento del 3.5% en la tasa de desempleo ejecutivo en Santiago, según <a href="https://www.ine.gob.cl" style="color:#2b6cb0;font-weight:500;text-decoration:underline">INE</a>. Este escenario', ' para los cargos ejecutivos en Santiago. Este escenario'],
    [/<div style="background:#ebf8ff;[^"]*">\s*<strong>Dato relevante:<\/strong> La Dirección del Trabajo \(DT\) reporta que más del 40%[\s\S]*?<\/div>\s*/, ''],
    ['LabLab cuenta con 15 años de experiencia en recursos humanos y outplacement, con un enfoque específico en Santiago', 'LabLab, fundada en 2019, combina consultores senior con tecnología propia, con foco en Santiago']
  ],
  9596: [
    [' con un aumento del 15% en la demanda de servicios de outplacement ejecutivo, según datos del <a href="https://www.dt.gob.cl" style="color:#2b6cb0;font-weight:500;text-decoration:underline">DT</a>. Esto refleja', ' con una mayor demanda de servicios de outplacement ejecutivo. Esto refleja']
  ]
}
;(async function () {
  var cambios = {}
  // 1) títulos
  for (var id of TITULOS) {
    var p = await post(id), t = p.title.raw, n = t.replace(/\s*[–—-]\s*LabLab\s*$/i, '').trim()
    if (n !== t) { (cambios[id] = cambios[id] || {}).title = n; console.log('título', id, '«' + t + '» → «' + n + '»') }
  }
  // 2) enlaces + 3) frases
  var ids = [9755, 9749, 9601, 9593, 9566, 9561, 9532, 9598, 9596]
  for (var id of ids) {
    var p = await post(id), h = p.content.raw, o = h
    var dest = PERSONAS.indexOf(id) >= 0 ? '/servicios-para-personas/' : '/servicios-para-empresas/'
    h = h.replace(/href="\/contacto\/?"/g, 'href="' + dest + '"').replace(/href="\/sobre-lablab\/?"/gi, 'href="/nosotros/"')
    ;(FRASES[id] || []).forEach(function (f) { var antes = h; h = h.replace(f[0], f[1]); console.log('frase', id, antes === h ? '✗ NO ENCONTRADA' : '✓', String(f[0]).slice(0, 70)) })
    if (h !== o) { (cambios[id] = cambios[id] || {}).content = h; console.log('contenido', id, p.slug, 'cambia', (o.match(/\/contacto|sobre-lablab/gi) || []).length + ' enlace(s)') }
  }
  if (!APLICAR) return console.log('\n(prueba) posts a actualizar:', Object.keys(cambios).join(', '))
  for (var id in cambios) { if (+id === 9758) continue; var r = await wp('/wp-json/wp/v2/posts/' + id, cambios[id]); console.log(r.s === 200 ? '✓' : '✗ ' + r.s, id) }
  // 4) consolidar 9758 → 9598
  var co = await post(9758), pr = await post(9598), sc = co.slug, sp = pr.slug
  if (co.status === 'publish') {
    var a = await wp('/wp-json/wp/v2/posts/9758', { status: 'draft', slug: sc + '-consolidado', title: (cambios[9758] || {}).title || co.title.raw })
    if (a.s !== 200) { console.log('✗ consolidar paso 1', a.s); process.exit(1) }
    var b = await wp('/wp-json/wp/v2/posts/9598', { slug: sc })
    if (b.s !== 200 || b.j.slug !== sc) { console.log('✗ paso 2 → restaurando'); await wp('/wp-json/wp/v2/posts/9598', { slug: sp }); await wp('/wp-json/wp/v2/posts/9758', { status: 'publish', slug: sc }); process.exit(1) }
    var c = await wp('/wp-json/wp/v2/posts/9598', { slug: sp })
    console.log(c.s === 200 && c.j.slug === sp ? '✓ 9758 en borrador; /' + sc + '/ → 301 → /' + sp + '/' : '✗ paso 3 ' + c.s)
  }
})()
