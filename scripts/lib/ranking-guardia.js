// Guardia de rankings (12-12-2026). GitHub disparó el cron con horas de atraso y, junto a una corrida manual, salieron dos
// rankings de la misma intención en un día («recolocación laboral» = «outplacement»). Antes de generar uno:
//  (a) recienteRanking: si hay un ranking publicado (o un borrador tocado) en las últimas 48 h, la corrida sale sin publicar;
//  (b) intencionCubierta: un tema no se elige si su intención ya está en un ranking/comparativa existente (con sinónimos).
// Se salta con FORZAR=1 (corrida manual a propósito). Misma copia en lablab-seo, devuelvemipie-seo y wiseplan-seo.
var norm = function (s) { return String(s || '').toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/&#?\w+;/g, ' ').replace(/[^a-z0-9 ]/g, ' ').replace(/\s+/g, ' ').trim() }
var ES_RANKING = /\b(ranking|comparativa|comparativo|mejores|top \d+)\b|^(los|las) \d+ |\bmas (completos|completas|reconocidas|reconocidos|demandadas)\b/
function esRanking(titulo, extra) {
  var t = norm(titulo)
  return ES_RANKING.test(t) || (extra || []).some(function (x) { return norm(x) === t })
}
// Palabras que no cambian la intención (el «envase» del ranking)
var GENERICAS = ('ranking comparativa comparativo mejor mejores top guia lista cuales cual son es quien quienes te ayuda ayudan que como ' +
  'para de del en el la los las y o a al un una con por sus tu tus si mas chile chilena chilenas chileno chilenos 2024 2025 2026 2027 ' +
  'programa programas servicio servicios empresa empresas consultora consultoras firma firmas proveedor proveedores opcion opciones ' +
  'modalidad modalidades tipo tipos alternativa alternativas reconocida reconocidas reconocido reconocidos completo completos completa completas ' +
  'laboral laborales disponible disponibles destacada destacadas recomendada recomendadas elegir').split(' ')
function stem(w) { return w.length > 4 ? w.replace(/(es|s)$/, '').replace(/[ao]$/, '') : w }
function claves(titulo, sinonimos) {
  var t = ' ' + norm(titulo) + ' '
  ;(sinonimos || []).forEach(function (par) { par[0].forEach(function (v) { t = t.split(' ' + norm(v) + ' ').join(' ' + par[1] + ' ') }) })
  return t.trim().split(' ').filter(function (w) { return w && GENERICAS.indexOf(w) < 0 && !/^\d+$/.test(w) })
    .map(stem).filter(function (w, i, a) { return a.indexOf(w) === i })
}
// Cubierto si el tema y un ranking existente tienen las mismas claves (misma intención; un tema más amplio o más
// específico, p. ej. «outplacement» vs «outplacement ejecutivo», es otra intención).
function intencionCubierta(titulo, titulosRanking, sinonimos) {
  var k = claves(titulo, sinonimos)
  if (!k.length) return null
  for (var i = 0; i < titulosRanking.length; i++) {
    var e = claves(titulosRanking[i], sinonimos)
    if (e.length === k.length && k.every(function (w) { return e.indexOf(w) >= 0 })) return titulosRanking[i]
  }
  return null
}
// 16-12-2026: el ranking semanal publicó «Comparativa de outplacement ejecutivo vs masivo» aunque existía el artículo
// «Outplacement Ejecutivo vs Masivo: Diferencias 2026» (no era «ranking», así que no se comparaba). Cubierto también si
// TODAS las claves del tema (2 o más) están en un artículo cualquiera del blog que tenga a lo más 2 claves extra.
function cubiertoEnBlog(titulo, titulos, sinonimos) {
  var k = claves(titulo, sinonimos)
  if (k.length < 2) return null
  for (var i = 0; i < titulos.length; i++) {
    var e = claves(titulos[i], sinonimos)
    if (e.length <= k.length + 2 && k.every(function (w) { return e.indexOf(w) >= 0 })) return titulos[i]
  }
  return null
}
// posts: [{id,date_gmt,modified_gmt,status,title}] (title.raw o .rendered). Publicado: cuenta la fecha de publicación;
// borrador/pendiente/programado: cuenta la última modificación (el agente reescribe el mismo borrador).
function recienteRanking(posts, opts) {
  opts = opts || {}
  var corte = Date.now() - (opts.horas || 48) * 3600e3
  return (posts || []).find(function (p) {
    var tit = p.title && (p.title.raw || p.title.rendered) || ''
    if (opts.excluir && opts.excluir.indexOf(p.id) >= 0) return false
    if (!(opts.esRanking || esRanking)(tit, opts.extra)) return false
    var f = p.status === 'publish' ? p.date_gmt : (p.modified_gmt > p.date_gmt ? p.modified_gmt : p.date_gmt)
    return f && Date.parse(f + 'Z') >= corte
  }) || null
}
// URL de la API para traer los candidatos recientes (requiere auth para ver borradores)
function rutaRecientes(horas) {
  var d = new Date(Date.now() - (horas || 48) * 3600e3).toISOString().slice(0, 19)
  return '/wp-json/wp/v2/posts?status=publish,draft,pending,future,private&modified_after=' + d + '&per_page=50&context=edit&_fields=id,date_gmt,modified_gmt,status,title,slug'
}
module.exports = { norm: norm, esRanking: esRanking, claves: claves, intencionCubierta: intencionCubierta, cubiertoEnBlog: cubiertoEnBlog, recienteRanking: recienteRanking, rutaRecientes: rutaRecientes, forzado: function () { return process.env.FORZAR === '1' } }
