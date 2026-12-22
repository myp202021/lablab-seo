// GEO 22-12-2026: «outplacement online para personas en regiones». Paso 1: diagnóstico de solo lectura de lo que el sitio ya publica.
var W = require('./lib/wp-proxy')
var MODO = process.env.MODO || 'diag'
async function vivo(ruta) { var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } }); return { s: r.status, t: await r.text() } }
function txt(h) { return h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ') }
var RE = /on-?line|remot[oa]s?\b|\bregi[oó]n(es)?\b|a distancia|virtual(es)?\b|videollamada|videoconferencia|\bzoom\b|\bteams\b|presencial|todo chile|todo el pa[ií]s|a nivel nacional|en vivo|h[ií]brid|streaming/gi
function mira(rot, h) { var t = txt(h), m, u = -999, n = 0; while ((m = RE.exec(t)) && n < 25) { if (m.index - u < 100) continue; u = m.index; n++; console.log('[' + rot + '] …' + t.slice(Math.max(0, m.index - 130), m.index + 130)) } RE.lastIndex = 0 }
;(async function () {
  if (MODO === 'leer') {
    for (var x of [['posts', 10116], ['pages', 9503], ['posts', 10161], ['posts', 10121]]) { var g = await W.wp('/wp-json/wp/v2/' + x[0] + '/' + x[1] + '?context=edit&_fields=id,link,date,modified,status,title,content'); console.log('@@', x[1], g.s, g.j.link, g.j.date, g.j.modified, g.j.title.raw); if (x[1] === 10116) console.log('RAW ' + g.j.content.raw.replace(/\n/g, ' ')); else if (x[1] === 9503) console.log('TXT ' + txt(g.j.content.raw)); else console.log('H2 ' + (g.j.content.raw.match(/<h[23][^>]*>[\s\S]*?<\/h[23]>/g) || []).join(' | ')) }
    var en = await W.todos('/wp-json/wp/v2/posts?status=publish&_fields=id,slug,content', 10); en.forEach(function (p) { if (p.content.rendered.indexOf('como-elegir-outplacement-online-para-regiones') >= 0) console.log('@@ enlaza a 10116:', p.id, p.slug) })
    var vv = await vivo('/como-elegir-outplacement-online-para-regiones/'); console.log('@@ vivo 10116', vv.s, 'H1', (vv.t.match(/<h1[\s>]/g) || []).length, 'FAQPage', (vv.t.match(/"FAQPage"/g) || []).length, 'noindex', /<meta[^>]+name=.robots.[^>]*noindex/i.test(vv.t))
    return
  }
  if (MODO !== 'diag') { console.log('solo diag por ahora'); process.exitCode = 1; return }
  for (var tipo of ['pages', 'posts']) { var l = await W.todos('/wp-json/wp/v2/' + tipo + '?status=publish&_fields=id,slug,content', 10); console.log('##', tipo, l.length); l.forEach(function (p) { mira(tipo + ' ' + p.id + ' ' + p.slug, p.content.rendered) }) }
  for (var u of ['/', '/servicios-para-personas/', '/servicios-para-empresas/', '/nosotros/']) { var v = await vivo(u); console.log('## VIVO', u, v.s); mira('VIVO ' + u, v.t); if (u === '/servicios-para-personas/') console.log('TEXTO', txt(v.t).slice(0, 9000)) }
})()
