// 2-12-2026 (orden de Christopher, BRIEF barrido-contenido): ningún post publicado con contenido inventado.
// MODO=revisar  → revisa TODOS los posts publicados con chequeo-contenido (claude -p sonnet) → data/inventos-2026-12-02.json
// MODO=corregir → para los marcados: respaldo de content.raw en respaldos/2026-12-02-inventos/<id>.json y revisarYCorregir → <id>.nuevo.html
// MODO=aplicar  → sube los <id>.nuevo.html revisados (solo los que quedaron ok) y verifica en vivo que las frases ya no están
// IDS=1,2,3 limita a esos posts. Revertir: subir content.raw del respaldo.
var fs = require('fs'), path = require('path'), wp = require('./lib/wpmac').wp, C = require('./lib/chequeo-contenido')
var llm = require(process.env.HOME + '/myp-gerente/barrido-contenido/lib/llm-claude.js')('sonnet')
var HECHOS = require('../data/hechos-cliente.json').hechos
var DIR = path.join(__dirname, '../respaldos/2026-12-02-inventos/'), OUT = path.join(__dirname, '../data/inventos-2026-12-02.json')
var MODO = process.env.MODO || 'revisar', IDS = process.env.IDS ? process.env.IDS.split(',').map(Number) : null
async function posts() {
  var out = []
  for (var p = 1; p < 10; p++) { var r = await wp('/wp-json/wp/v2/posts?status=publish&context=edit&per_page=20&page=' + p + '&_fields=id,slug,title,content,link'); if (!Array.isArray(r.j) || !r.j.length) break; out = out.concat(r.j); if (r.j.length < 20) break }
  return IDS ? out.filter(function (x) { return IDS.indexOf(x.id) >= 0 }) : out
}
async function enParalelo(items, n, fn) { var i = 0; await Promise.all(Array.from({ length: n }, async function () { while (i < items.length) { var it = items[i++]; try { await fn(it) } catch (e) { console.log('✗', it.id, e.message) } } })) }
;(async function () {
  var res = fs.existsSync(OUT) ? JSON.parse(fs.readFileSync(OUT, 'utf8')) : {}
  var lista = await posts()
  console.log(MODO, lista.length, 'posts')
  if (MODO === 'revisar') {
    await enParalelo(lista.filter(function (p) { return !res[p.id] || process.env.REHACER }), 4, async function (p) {
      var pr = await C.revisar({ titulo: p.title.raw, html: p.content.raw, cliente: 'LabLab', hechos: HECHOS, llm: llm })
      res[p.id] = { slug: p.slug, titulo: p.title.raw, problemas: pr }
      fs.writeFileSync(OUT, JSON.stringify(res, null, 1))
      console.log(p.id, p.slug, pr.length ? pr.length + ' problema(s): ' + pr.map(function (x) { return x.tipo }).join(',') : 'limpio')
    })
  }
  if (MODO === 'corregir') {
    var marcados = lista.filter(function (p) { return res[p.id] && res[p.id].problemas.length && !fs.existsSync(DIR + p.id + '.nuevo.html') })
    await enParalelo(marcados, 4, async function (p) {
      if (!fs.existsSync(DIR + p.id + '.json')) fs.writeFileSync(DIR + p.id + '.json', JSON.stringify({ id: p.id, slug: p.slug, title: p.title.raw, raw: p.content.raw }))
      var r = await C.revisarYCorregir({ titulo: p.title.raw, html: p.content.raw, cliente: 'LabLab', hechos: HECHOS, llm: llm, intentos: 3 })
      fs.writeFileSync(DIR + p.id + '.nuevo.html', r.html)
      res[p.id].corregido = { ok: r.ok, quedan: r.problemas, largoAntes: p.content.raw.length, largoDespues: r.html.length }
      fs.writeFileSync(OUT, JSON.stringify(res, null, 1))
      console.log(p.id, p.slug, r.ok ? '✓ limpio' : '✗ quedan ' + r.problemas.length, p.content.raw.length + '→' + r.html.length)
    })
  }
  if (MODO === 'aplicar') {
    for (var p of lista) {
      var f = DIR + p.id + '.nuevo.html'
      if (!fs.existsSync(f) || !res[p.id] || !res[p.id].corregido || !res[p.id].corregido.ok) continue
      var nuevo = fs.readFileSync(f, 'utf8'); if (nuevo === p.content.raw) continue
      var u = await wp('/wp-json/wp/v2/posts/' + p.id, { content: nuevo })
      var vivo = await (await fetch(p.link + '?nc=' + Date.now(), { headers: { 'User-Agent': 'Mozilla/5.0 (Macintosh) Chrome/130' } })).text()
      var tv = C.texto(vivo), siguen = res[p.id].problemas.filter(function (x) { var fr = String(x.frase).replace(/[«»"“”]/g, '').slice(0, 50); return fr.length > 20 && tv.indexOf(fr) >= 0 })
      res[p.id].aplicado = { s: u.s, siguenEnVivo: siguen.length }
      fs.writeFileSync(OUT, JSON.stringify(res, null, 1))
      console.log(p.id, p.slug, u.s === 200 ? '✓ actualizado' : '✗ ' + u.s, '| frases que siguen en vivo:', siguen.length)
    }
  }
})()
