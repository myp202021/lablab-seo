// GEO 29-12-2026 (diag): lee por el proxy las páginas que cubren «reestructuración / 1.000 trabajadores» y sus fuentes.
var fs = require('fs'), path = require('path'), W = require('./lib/wp-proxy'), wp = W.wp
var MODO = process.env.MODO || 'diag'
var DIR = path.join(__dirname, '../respaldos/2026-12-29-reestructuracion'); fs.mkdirSync(DIR, { recursive: true })
async function vivo(ruta) { var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } }); return { s: r.status, t: await r.text() } }
;(async function () {
  for (var u of (process.env.RUTAS || '').split(' ').filter(Boolean)) { var v = await vivo(u); console.log(v.s, u, v.t.length); fs.writeFileSync(path.join(DIR, 'diag-' + (u.replace(/[^a-z0-9]+/gi, '_')) + '.html'), v.t) }
})().catch(function (e) { console.log('❌', e.message); process.exitCode = 1 })
