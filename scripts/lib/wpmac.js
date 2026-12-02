// REST de LabLab desde el Mac (el WAF deja pasar esta IP); clave de aplicación del llavero.
var cp = require('child_process')
var P = cp.execFileSync('security', ['find-generic-password', '-s', 'MyP · LabLab · WordPress app password', '-w']).toString().trim()
var A = 'Basic ' + Buffer.from('contacto@mulleryperez.cl:' + P).toString('base64')
async function wp(path, body, method) {
  var r = await fetch('https://www.lablab.cl' + path, { method: method || (body ? 'POST' : 'GET'), headers: { Authorization: A, 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0 (Macintosh) Chrome/130' }, body: body ? JSON.stringify(body) : undefined })
  var t = await r.text(); try { return { s: r.status, j: JSON.parse(t) } } catch (e) { return { s: r.status, j: t.slice(0, 300) } }
}
module.exports = { wp: wp }
