require("./lib/openai-respaldo").instalar()
// GEO 21-12-2026 (2.º enfoque): «Recomiéndame empresas de coaching ejecutivo en Santiago.»
// El 2-12 la respuesta quedó en el blog (post 9302). Ahora va a la página de servicio (ver DIAG). Mismo patrón que gerente-desvinculado-2026-12-19.js.
var fs = require('fs'), path = require('path'), W = require('./lib/wp-proxy'), wp = W.wp
var MODO = process.env.MODO || 'diag'
var DIR = path.join(__dirname, '../respaldos/2026-12-21-coaching-ejecutivo'); fs.mkdirSync(DIR, { recursive: true })
async function vivo(ruta) { var r = await fetch(process.env.PROXY_URL + '/api/wp-proxy', { headers: { 'X-Proxy-Secret': process.env.PROXY_SECRET, 'X-WP-Path': ruta } }); return { s: r.status, t: await r.text() } }
function txt(h) { return h.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/gi, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ') }
function ctx(t, re, n) { var m, s = []; while ((m = re.exec(t)) && s.length < (n || 8)) s.push(t.slice(Math.max(0, m.index - 200), m.index + 300)); return s }
;(async function () {
  if (MODO === 'diag') {
    var pages = await W.todos('/wp-json/wp/v2/pages?status=publish&_fields=id,slug,link,title,content', 20)
    for (var p of pages) { var raw = p.content.rendered || ''; console.log('PAGE', p.id, p.slug, '|', p.title.rendered, '| coaching:', (raw.match(/coaching/gi) || []).length, '| liderazgo:', (raw.match(/liderazgo/gi) || []).length, '| FAQPage:', /FAQPage/.test(raw), '| ll-faq:', /ll-faq/.test(raw)) }
    var posts = await W.todos('/wp-json/wp/v2/posts?status=publish&search=coaching&_fields=id,slug,link,title', 50)
    posts.forEach(function (x) { console.log('POST', x.id, x.slug) })
    for (var u of ['/servicios-para-empresas/', '/nosotros/', '/servicios-para-personas/', '/']) { var v = await vivo(u); console.log('TXT', u, v.s, JSON.stringify(ctx(txt(v.t), /coaching|liderazgo|onboarding/gi, 10))) }
    fs.writeFileSync(path.join(DIR, 'diag-pages.json'), JSON.stringify(pages.map(function (p) { return { id: p.id, slug: p.slug, raw: p.content.rendered } })))
    return
  }
})()
