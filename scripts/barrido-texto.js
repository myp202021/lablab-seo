// Barrido de solo lectura del sitio en vivo por el proxy: recorre el sitemap y llms.txt y lista dónde calza PATRON (24-12-2026). No escribe en el sitio.
var fs = require('fs'), P = new RegExp(process.env.PATRON, 'gi')
async function vivo(ruta) { for (var i = 0; i < 3; i++) { try { var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } }); var t = await r.text(); if (r.status < 500) return { s: r.status, t: t } } catch (e) {} } return { s: 0, t: '' } }
var ruta = function (u) { return u.replace(/^https?:\/\/[^/]+/, '') || '/' }
;(async function () {
  var cola = ['/sitemap_index.xml', '/wp-sitemap.xml'], visto = {}, rutas = { '/': 1, '/llms.txt': 1 }
  while (cola.length) { var s = cola.pop(); if (visto[s]) continue; visto[s] = 1; var x = await vivo(s); console.log('MAPA', s, x.s)
    Array.from(x.t.matchAll(/<loc>\s*(?:<!\[CDATA\[)?([^<\]]+)/g)).forEach(function (m) { var u = ruta(m[1].trim()); if (/\.xml$/.test(u)) cola.push(u); else if (!/\.(jpe?g|png|webp|gif|svg|pdf)$/i.test(u)) rutas[u] = 1 }) }
  var l = Object.keys(rutas), malas = 0, sal = []
  await Promise.all([0, 1, 2, 3].map(async function () { while (l.length) { var u = l.pop(), v = await vivo(u); if (v.s !== 200) { malas++; console.log('NO LEIDA', v.s, u); continue }
    Array.from(v.t.matchAll(P)).forEach(function (m) { sal.push(u + ' :: ' + v.t.slice(Math.max(0, m.index - 220), m.index + 260).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ')) }) } }))
  console.log('PAGINAS', Object.keys(rutas).length, 'no leídas', malas, 'menciones', sal.length); console.log(sal.sort().map(function (t) { return 'HIT ' + t }).join('\n'))
})()
