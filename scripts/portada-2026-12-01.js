// 1 dic 2026 (agente SEO/GEO M&P). Portada de LabLab (página 8), con respaldo en respaldos/2026-12-01/.
// 1) 120 estrellas de los testimonios: se cargaban desde el subdominio viejo webpage.lablab.cl, sin alt y sin carga diferida
//    → www.lablab.cl, alt="Estrella", loading="lazy".
// 2) Galerías de logos de clientes ([ux_gallery], ~100 logos mostrados a 80 px): image_size="original" (1654–2317 px) → "medium" (300 px).
// 3) Texto alternativo en la biblioteca de medios para logos, comillas, fotos de testimonios y fotos de equipo (solo si está vacío).
// Uso: node scripts/portada-2026-12-01.js (ver) | MODO=aplicar node scripts/portada-2026-12-01.js
// Revertir 1 y 2: republicar content.raw de respaldos/2026-12-01/page-8.json.
var fs = require('fs'), { wp } = require('./lib/wpmac'), APLICAR = process.env.MODO === 'aplicar'
;(async function () {
  var p = JSON.parse(fs.readFileSync(__dirname + '/../respaldos/2026-12-01/page-8.json', 'utf8')), c = p.content.raw, o = c
  c = c.split('<img class="alignnone size-full wp-image-45" src="https://webpage.lablab.cl/wp-content/uploads/2023/05/Vector1-1.png" alt="" width="37" height="37">')
       .join('<img class="alignnone size-full wp-image-45" src="https://www.lablab.cl/wp-content/uploads/2023/05/Vector1-1.png" alt="Estrella" width="37" height="37" loading="lazy">')
  var galerias = 0
  c = c.replace(/\[ux_gallery [^\]]*\]/g, function (g) { galerias++; return g.replace('image_size="original"', 'image_size="medium"') })
  console.log('estrellas restantes en subdominio viejo:', (c.match(/webpage\.lablab\.cl/g) || []).length, '| galerías:', galerias, '| cambió:', c !== o)
  var ids = {}
  ;(o.match(/\[ux_gallery ids="([\d,]+)"/g) || []).forEach(function (g) { g.replace(/[\d]+/g, function (n) { ids[n] = 'Logo de empresa cliente de LabLab' }) })
  ids[712] = 'Comillas de testimonio'; ids[45] = 'Estrella'
  ids[40] = 'Equipo uniendo sus manos sobre una mesa de trabajo'; ids[888] = 'Grupo de profesionales en una oficina'
  var fotos = []
  for (var pg = 1; pg <= 3; pg++) {
    var r = await wp('/wp-json/wp/v2/media?search=Vector-&per_page=100&page=' + pg + '&_fields=id,source_url'); if (!Array.isArray(r.j) || !r.j.length) break
    r.j.forEach(function (m) { if (/\/(2024\/02\/Vector-4\.png|2026\/11\/Vector-([5-9]|1\d)-mp\.webp)$/.test(m.source_url)) { ids[m.id] = 'Foto de la persona que da el testimonio'; fotos.push(m.id) } })
  }
  console.log('fotos de testimonios:', fotos.length, '| medios a revisar:', Object.keys(ids).length)
  if (!APLICAR) return
  var u = await wp('/wp-json/wp/v2/pages/8', { content: c }); console.log('página 8:', u.s)
  var hechos = 0, ya = 0
  for (var id in ids) {
    var m = await wp('/wp-json/wp/v2/media/' + id + '?_fields=id,alt_text')
    if (m.s !== 200) { console.log('medio', id, m.s); continue }
    if (m.j.alt_text) { ya++; continue }
    var s = await wp('/wp-json/wp/v2/media/' + id, { alt_text: ids[id] }); if (s.s === 200) hechos++; else console.log('error', id, s.s)
  }
  console.log('alt nuevos:', hechos, '| ya tenían:', ya)
})()
