// 28 nov 2026 (agente SEO/GEO M&P). Orden de Christopher sobre las cifras del blog: «si no es cierto, se corrige».
// Corrige las ~575 frases del barrido del 27 nov (porcentaje junto a INE/DT/SENCE/estudio/informe/encuesta) y el resto de
// porcentajes inventados (tasas de éxito/recolocación/satisfacción, tablas «LabLab 85 % vs Firma Internacional 78 %»,
// «LabLab con 15 años»). Cada oración tiene una decisión en data/cifras-2026-11-28.json:
//   mantener (dato oficial verificado, ley o ejemplo ilustrativo; con fuente) · reemplazar (sin cifra ni atribución) ·
//   (también 34 atribuciones a INE/DT/SENCE con números que no son %, p. ej. «5,2 meses según el INE», tipo «atribucion»)
//   borrar · bloque (borra el p/li/div) · celda · fila · tabla · texto (reemplazo exacto) · jsonld (texto del FAQ JSON-LD).
// Respaldo de cada post en respaldos/2026-11-28/post-<id>.json antes de editar (no se sobrescribe).
// Uso: node scripts/correcciones-cifras-2026-11-28.js            (prueba: muestra cambios, no escribe)
//      LOTE=atribuciones MODO=… → 2.ª pasada: «según el INE/DT/SENCE/estudios…» sin número (data/atribuciones-2026-11-28.json)
//      MODO=aplicar node scripts/correcciones-cifras-2026-11-28.js
//      MODO=indexnow node scripts/correcciones-cifras-2026-11-28.js (avisa a IndexNow las URL de respaldos/2026-11-28/urls-tocadas.json)
//      MODO=verificar node scripts/correcciones-cifras-2026-11-28.js (barrido en vivo: frases con % que no están en la lista verificada)
// Revertir un post: POST /wp-json/wp/v2/posts/<id> con {content: respaldo.content.raw}.
var fs = require('fs'), cp = require('child_process'), C = require('./lib/cifras.js')
var P = cp.execFileSync('security', ['find-generic-password', '-s', 'MyP · LabLab · WordPress app password', '-w']).toString().trim()
var A = 'Basic ' + Buffer.from('contacto@mulleryperez.cl:' + P).toString('base64')
// 2.ª pasada (atribuciones sin número): LOTE=atribuciones → data/atribuciones-2026-11-28.json, respaldos/2026-11-28b/
var LOTE = process.env.LOTE === 'atribuciones' ? { data: 'atribuciones-2026-11-28.json', dir: '2026-11-28b' } : { data: 'cifras-2026-11-28.json', dir: '2026-11-28' }
var DIR = __dirname + '/../respaldos/' + LOTE.dir + '/', MODO = process.env.MODO || 'prueba'
if (!fs.existsSync(DIR)) fs.mkdirSync(DIR, { recursive: true })
var D = JSON.parse(fs.readFileSync(__dirname + '/../data/' + LOTE.data, 'utf8'))
async function wp(path, body) {
  var r = await fetch('https://www.lablab.cl' + path, { method: body ? 'POST' : 'GET', headers: { Authorization: A, 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 (Macintosh) Chrome/130' }, body: body ? JSON.stringify(body) : undefined })
  var t = await r.text(); try { return { s: r.status, j: JSON.parse(t) } } catch (e) { return { s: r.status, j: t.slice(0, 300) } }
}
var esc = function (s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;') }
var escJson = function (s) { return JSON.stringify(String(s)).slice(1, -1).replace(/\//g, '\\/') }
// rango del elemento que encierra [hs,he] (tags: lista de nombres); con anidamiento
function encierra(h, hs, he, tags) {
  var re = new RegExp('<(' + tags.join('|') + ')\\b[^>]*>', 'gi'), m, best = null
  while ((m = re.exec(h)) && m.index <= hs) {
    var tag = m[1].toLowerCase(), rx = new RegExp('<(/?)' + tag + '\\b[^>]*>', 'gi'), d = 0, x; rx.lastIndex = m.index
    while ((x = rx.exec(h))) { d += x[1] ? -1 : 1; if (d === 0) break }
    if (x && x.index + x[0].length >= he) best = { s: m.index, e: x.index + x[0].length, open: m[0], inner: [m.index + m[0].length, x.index] }
  }
  return best
}
function editar(p, decs) {
  var h = p.content.raw, us = C.unidades(p).concat(C.atribuciones(p), C.atribucionesSinNumero(p)), eds = [], log = [], scripts = []
  var sre = /<script[^>]*ld\+json[^>]*>[\s\S]*?<\/script>/gi, sm; while ((sm = sre.exec(h))) scripts.push([sm.index, sm.index + sm[0].length])
  decs.forEach(function (d) {
    if (d.accion === 'texto' || d.accion === 'jsonld') {
      var i = h.indexOf(d.buscar); if (i < 0 || (!d.todas && h.indexOf(d.buscar, i + 1) >= 0)) return log.push('✗ texto no único/no encontrado: ' + d.buscar.slice(0, 60))
      // todas: true → la misma frase en el texto visible y en el FAQ JSON-LD
      for (; i >= 0; i = d.todas ? h.indexOf(d.buscar, i + 1) : -1) {
        var enS = scripts.some(function (r) { return i >= r[0] && i < r[1] })
        eds.push([i, i + d.buscar.length, enS ? escJson(d.nuevo || '') : (/[<>]/.test(d.buscar) ? (d.nuevo || '') : esc(d.nuevo || '')), d.accion])
      }
      return
    }
    var u = us.find(function (x) { return x.k === d.k && x.txt === d.txt }) || us.find(function (x) { return x.txt === d.txt })
    if (!u) return log.push('✗ unidad no encontrada k=' + d.k + ': ' + d.txt.slice(0, 60))
    if (d.accion === 'mantener') return
    var r = null
    if (d.accion === 'reemplazar') {
      // recuadros «<strong>Importante:</strong> …»: se conserva la etiqueta original y se reemplaza solo la oración
      var lab = h.slice(u.hs, u.he).match(/^<(strong|b)\b[^>]*>([^<]*)<\/\1>\s*/), nv = String(d.nuevo).replace(/^<strong>[^<]*<\/strong>\s*/, '')
      if (lab) nv = nv.replace(new RegExp('^' + lab[2].replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '\\s*'), '')
      r = [u.hs, u.he, (lab ? lab[0] : '') + esc(nv)]
    }
    else if (d.accion === 'borrar') { var s0 = u.hs; while (s0 > 0 && /[ \t]/.test(h[s0 - 1])) s0--; r = [s0, u.he, ''] }
    else if (d.accion === 'bloque') { var b = encierra(h, u.hs, u.he, ['p', 'li', 'div', 'blockquote']); if (b) r = [b.s, b.e, ''] }
    else if (d.accion === 'celda') { var c = encierra(h, u.hs, u.he, ['td', 'th']); if (c) r = [c.inner[0], c.inner[1], esc(d.nuevo)] }
    else if (d.accion === 'fila') { var f = encierra(h, u.hs, u.he, ['tr']); if (f) r = [f.s, f.e, ''] }
    else if (d.accion === 'tabla') {
      var t = encierra(h, u.hs, u.he, ['table']); if (t) { r = [t.s, t.e, '']
        var w = encierra(h, t.s, t.e, ['div', 'figure']); if (w && h.slice(w.inner[0], w.inner[1]).replace(/<table[\s\S]*<\/table>/i, '').replace(/<[^>]+>|\s/g, '') === '') r = [w.s, w.e, ''] }
    }
    if (!r) return log.push('✗ ' + d.accion + ' sin elemento k=' + d.k)
    eds.push(r.concat(d.accion))
    // misma oración repetida dentro del FAQ JSON-LD
    if (['reemplazar', 'borrar', 'bloque', 'fila', 'tabla'].indexOf(d.accion) >= 0) scripts.forEach(function (sr) {
      var j = h.slice(sr[0], sr[1]).indexOf(d.txt); if (j >= 0) eds.push([sr[0] + j, sr[0] + j + d.txt.length, escJson(d.accion === 'reemplazar' ? d.nuevo : ''), 'jsonld'])
    })
  })
  // quitar duplicados y rangos contenidos en otros (p. ej. varias celdas de una tabla que se borra entera)
  eds.sort(function (a, b) { return a[0] - b[0] || b[1] - a[1] })
  var fin = []; eds.forEach(function (e) { var l = fin[fin.length - 1]; if (l && e[0] < l[1]) { if (e[1] > l[1]) log.push('✗ rangos cruzados ' + e[3]); return } fin.push(e) })
  var n = h; for (var i = fin.length - 1; i >= 0; i--) n = n.slice(0, fin[i][0]) + fin[i][2] + n.slice(fin[i][1])
  n = n.replace(/<p\b[^>]*>\s*<\/p>/g, function (m) { return (h.match(/<p\b[^>]*>\s*<\/p>/g) || []).indexOf(m) >= 0 && (h.split(m).length - 1) >= (n.split(m).length - 1) ? m : '' })
  var ok = true; (n.match(/<script[^>]*ld\+json[^>]*>([\s\S]*?)<\/script>/gi) || []).forEach(function (s) { try { JSON.parse(s.replace(/^<script[^>]*>|<\/script>$/g, '')) } catch (e) { ok = false; log.push('✗ JSON-LD inválido tras editar') } })
  return { html: n, n: fin.length, log: log, ok: ok && log.every(function (l) { return l[0] !== '✗' }) }
}
function barrido(p) { // misma regla del barrido del 27 nov + todo % del texto
  var t = p.content.raw.replace(/<script[\s\S]*?<\/script>/gi, '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')
  var s = (t.match(/[^.]*\d+(?:[.,]\d+)?\s?%[^.]*\./g) || []).filter(function (z) { return /INE|Dirección del Trabajo|\bDT\b|SENCE|OCDE|estudio|informe|reporte|encuesta/i.test(z) && !/Cadem/i.test(z) })
  return s.map(function (z) { return z.trim() })
}
;(async function () {
  var porPost = {}; D.forEach(function (d) { (porPost[d.id] = porPost[d.id] || []).push(d) })
  // verificadas: se mantienen tal cual, o se corrigieron al dato oficial real (reemplazo con % y fuente)
  var DV = D.concat(LOTE.dir === '2026-11-28' && fs.existsSync(__dirname + '/../data/atribuciones-2026-11-28.json') ? JSON.parse(fs.readFileSync(__dirname + '/../data/atribuciones-2026-11-28.json', 'utf8')) : [])
  var verificadas = DV.filter(function (d) { return d.accion === 'mantener' || ((d.accion === 'reemplazar' || d.accion === 'celda') && d.fuente) }).map(function (d) { return { id: d.id, txt: d.accion === 'mantener' ? d.txt : d.nuevo, fuente: d.fuente } })
  if (MODO === 'indexnow') {
    var urls = JSON.parse(fs.readFileSync(DIR + 'urls-tocadas.json', 'utf8'))
    var ok = await require('./lib/indexnow').avisarIndexNow('https://www.lablab.cl', '434d50eeb044c41d60e514bf9243b624', urls, A)
    return process.exit(ok ? 0 : 1)
  }
  if (MODO === 'verificar') {
    var tot = 0, sin = [], dej = 0, pcs = 0
    for (var pg = 1; pg < 3; pg++) { var r = await wp('/wp-json/wp/v2/posts?context=edit&status=publish&per_page=100&page=' + pg + '&_fields=id,slug,content'); if (r.s !== 200) break
      r.j.forEach(function (x) {
        barrido(x).forEach(function (f) { tot++; var v = verificadas.some(function (d) { return d.id === x.id && (f.indexOf(d.txt.slice(0, 40)) >= 0 || d.txt.indexOf(f.slice(-40)) >= 0) }); if (v) dej++; else sin.push(x.id + ' ' + f) })
        C.unidades(x).concat(C.atribuciones(x), C.atribucionesSinNumero(x)).forEach(function (u) {
          var ut = u.txt.replace(/^[^:]{2,30}:\s/, '')
          if (!verificadas.some(function (d) { var dt = d.txt.replace(/<[^>]+>/g, '').replace(/^[^:]{2,30}:\s/, ''); return d.id === x.id && (dt.indexOf(ut) >= 0 || ut.indexOf(dt) >= 0) })) { pcs++; console.log('  · ' + x.id + ' ' + u.txt.slice(0, 160)) }
        })
      }) }
    console.log('barrido 27 nov en vivo: ' + tot + ' frases; verificadas (con fuente): ' + dej + '; SIN VERIFICAR: ' + sin.length)
    sin.forEach(function (s) { console.log('  ✗ ' + s.slice(0, 200)) })
    console.log('otras oraciones con % o «X años» fuera de la lista verificada: ' + pcs)
    return
  }
  var tocadas = [], total = 0
  for (var id in porPost) {
    var p = (await wp('/wp-json/wp/v2/posts/' + id + '?context=edit')).j
    if (!p || !p.content) { console.log('✗ no se pudo leer', id); continue }
    var e = editar(p, porPost[id])
    e.log.forEach(function (l) { console.log('  ' + id + ' ' + l) })
    if (!e.n) continue
    total += e.n
    if (!e.ok) { console.log('✗ ' + id + ' ' + p.slug + ': hay errores, NO se edita'); continue }
    console.log((MODO === 'aplicar' ? '' : '(prueba) ') + id + ' ' + p.slug + ': ' + e.n + ' cambios, ' + p.content.raw.length + ' → ' + e.html.length + ' car.')
    if (MODO !== 'aplicar') { fs.writeFileSync(DIR + 'prueba-' + id + '.html', e.html); continue }
    if (!fs.existsSync(DIR + 'post-' + id + '.json')) fs.writeFileSync(DIR + 'post-' + id + '.json', JSON.stringify(p))
    var w = await wp('/wp-json/wp/v2/posts/' + id, { content: e.html })
    console.log(w.s === 200 ? '  ✓ guardado' : '  ✗ ' + w.s + ' ' + JSON.stringify(w.j).slice(0, 200))
    if (w.s === 200) tocadas.push(p.link)
  }
  console.log('\ncambios: ' + total + ' · posts ' + (MODO === 'aplicar' ? 'editados: ' + tocadas.length : 'a editar'))
  if (MODO === 'aplicar') fs.writeFileSync(DIR + 'urls-tocadas.json', JSON.stringify(tocadas, null, 1))
})()
