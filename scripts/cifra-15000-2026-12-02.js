// 2-12-2026: «+15.000 personas acompañadas/ayudadas/recolocadas» va más allá del sitio. /nosotros/ dice «+ 15000 fueron impactadas por
// nuestros servicios» y «+ 100 grandes empresas han confiado en nosotros». Se reescribe cada frase con la redacción del sitio y enlace a /nosotros/.
// Trabaja sobre respaldos/2026-12-02-inventos/<id>.nuevo.html si existe (barrido de inventos), si no sobre el contenido en vivo → <id>.nuevo.html.
// Uso: node scripts/cifra-15000-2026-12-02.js (genera) ; luego MODO=aplicar node scripts/inventos-2026-12-02.js sube todo.
var fs = require('fs'), path = require('path'), wp = require('./lib/wpmac').wp
var llm = require(process.env.HOME + '/myp-gerente/barrido-contenido/lib/llm-claude.js')('sonnet')
var DIR = path.join(__dirname, '../respaldos/2026-12-02-inventos/'), OUT = path.join(__dirname, '../data/inventos-2026-12-02.json')
var SYS = 'Editas HTML de un blog chileno. Español de Chile, tuteo. Respondes solo JSON.'
;(async function () {
  var res = JSON.parse(fs.readFileSync(OUT, 'utf8')), lista = [], n = 0
  for (var p = 1; p < 10; p++) { var r = await wp('/wp-json/wp/v2/posts?status=publish&context=edit&per_page=20&page=' + p + '&_fields=id,slug,title,content'); if (!Array.isArray(r.j) || !r.j.length) break; lista = lista.concat(r.j); if (r.j.length < 20) break }
  for (var x of lista) {
    var f = DIR + x.id + '.nuevo.html', html = fs.existsSync(f) ? fs.readFileSync(f, 'utf8') : x.content.raw
    if (!/15[.\s]?000/.test(html)) continue
    // tramos: el bloque (p, li, td, div) que contiene la cifra
    var tramos = [], re = /<(p|li|td|div|strong|span)\b[^>]*>(?:(?!<\/?\1\b)[\s\S])*?15[.\s]?000(?:(?!<\/?\1\b)[\s\S])*?<\/\1>/g, m
    while ((m = re.exec(html))) tramos.push(m[0])
    if (!tramos.length) { console.log('⚠️', x.id, 'cifra fuera de bloque reconocible'); continue }
    var pedido = 'El sitio de LabLab (www.lablab.cl/nosotros/) dice textualmente: «+ 100 grandes empresas han confiado en nosotros» y «+ 15000 fueron impactadas por nuestros servicios». Nada más.\n' +
      'Reescribe cada fragmento HTML para que la cifra diga solo eso: «más de 15.000 personas impactadas por sus servicios» (o «por nuestros servicios», según la voz del texto) y, si aparece, «más de 100 grandes empresas han confiado en LabLab». Quita cualquier afirmación que vaya más allá (acompañadas, ayudadas, recolocadas, «con éxito», «a encontrar trabajo», «empresas clientes»). La primera mención de 15.000 en cada fragmento enlaza a /nosotros/ con <a href="https://www.lablab.cl/nosotros/" style="color:#2b6cb0;font-weight:500;text-decoration:underline">…</a> salvo que el fragmento ya tenga un enlace a /nosotros/. Conserva etiquetas, estilos y el resto del texto. No agregues cifras ni datos.\n' +
      'Devuelve {"fragmentos":["<html 1 reescrito>", ...]} en el mismo orden.\n\n' + tramos.map(function (t, i) { return 'FRAGMENTO ' + (i + 1) + ':\n' + t }).join('\n\n')
    var j = null
    for (var k = 0; k < 2 && !j; k++) { try { j = JSON.parse(await llm(SYS, pedido, true)) } catch (e) { console.log('  reintento', x.id, e.message.slice(0, 80)) } }
    if (!j || !Array.isArray(j.fragmentos) || j.fragmentos.length !== tramos.length) { console.log('✗', x.id, 'respuesta inválida'); continue }
    var nuevo = html
    tramos.forEach(function (t, i) { if (j.fragmentos[i] && j.fragmentos[i].length > t.length * 0.5) nuevo = nuevo.split(t).join(j.fragmentos[i]) })
    if (/acompañadas|ayudado a más de 15/i.test(nuevo.replace(/<[^>]+>/g, '').match(/.{0,80}15[.\s]?000.{0,80}/g) || '')) console.log('  ⚠️ revisar', x.id)
    if (!fs.existsSync(DIR + x.id + '.json')) fs.writeFileSync(DIR + x.id + '.json', JSON.stringify({ id: x.id, slug: x.slug, title: x.title.raw, raw: x.content.raw }))
    fs.writeFileSync(f, nuevo)
    res[x.id] = res[x.id] || { slug: x.slug, titulo: x.title.raw, problemas: [] }
    res[x.id].cifra15000 = tramos.length
    if (!res[x.id].corregido) res[x.id].corregido = { ok: true, quedan: [], soloCifra15000: true }
    fs.writeFileSync(OUT, JSON.stringify(res, null, 1))
    n++; console.log('✓', x.id, x.slug, tramos.length + ' fragmento(s)')
  }
  console.log('posts con la cifra reescrita:', n)
})()
