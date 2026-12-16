// LabLab 16-12-2026: la página de servicio /outplacement-cierre-de-planta-chile/ (ID 10149) tenía 5.894 caracteres de texto.
// Se agrega la sección «Qué exige la ley chilena en un cierre de planta» con fuentes oficiales (Código del Trabajo en BCN,
// Dirección del Trabajo, AFC) y enlaces a las guías del blog, antes de «Cómo cotizar». Respaldo: respaldos/2026-12-16-tecnico/antes-pages-10149.json
var cp = require('child_process')
var P = cp.execFileSync('security', ['find-generic-password', '-s', 'MyP · LabLab · WordPress app password', '-w']).toString().trim()
var AUTH = 'Basic ' + Buffer.from('contacto@mulleryperez.cl:' + P).toString('base64')
var A = 'style="color:#f92a37;font-weight:bold;text-decoration:underline"'
var SEC = '<h2>Qué exige la ley chilena en un cierre de planta</h2>' +
  '<p>Un cierre de planta suele invocar la causal de <strong>necesidades de la empresa</strong> del artículo 161 del <a href="https://www.bcn.cl/leychile/navegar?idNorma=207436" target="_blank" rel="noopener" ' + A + '>Código del Trabajo</a>. Antes de diseñar el acompañamiento conviene tener claras las obligaciones legales, porque marcan los plazos del proceso:</p>' +
  '<ul><li><strong>Aviso:</strong> la carta de despido se entrega con al menos 30 días de anticipación o, si no, se paga una indemnización sustitutiva equivalente a la última remuneración mensual (artículos 161 y 162).</li>' +
  '<li><strong>Copia a la Inspección del Trabajo:</strong> la empresa debe enviar copia de la carta a la Inspección del Trabajo, trámite que hoy se hace en línea en el sitio de la <a href="https://www.dt.gob.cl/" target="_blank" rel="noopener" ' + A + '>Dirección del Trabajo</a> (artículo 162).</li>' +
  '<li><strong>Indemnización por años de servicio:</strong> 30 días de la última remuneración por cada año trabajado, con tope de 330 días, salvo que un contrato o convenio colectivo establezca algo mejor (artículo 163).</li>' +
  '<li><strong>Cotizaciones al día:</strong> el despido no produce el efecto de poner término al contrato si las cotizaciones previsionales no están pagadas (artículo 162).</li>' +
  '<li><strong>Seguro de cesantía:</strong> las personas pueden solicitar las prestaciones del seguro de cesantía en la <a href="https://www.afc.cl/" target="_blank" rel="noopener" ' + A + '>AFC</a> (Ley 19.728); conviene explicarles cómo hacerlo el mismo día «D».</li></ul>' +
  '<p>El outplacement no reemplaza ninguna de estas obligaciones: las complementa, ayudando a que cada persona salga con un plan de búsqueda y a que la empresa comunique la noticia con orden. Para el detalle paso a paso, revisa la guía <a href="/cierre-planta-desvinculacion-colectiva-chile/" ' + A + '>cierre de planta y desvinculación colectiva en Chile</a> y el artículo sobre <a href="/como-apoyar-a-trabajadores-en-cierre-de-planta-en-chile/" ' + A + '>cómo apoyar a los trabajadores en un cierre de planta</a>.</p>'
;(async () => {
  var H = { Authorization: AUTH, 'Content-Type': 'application/json', 'User-Agent': 'Mozilla/5.0' }
  var g = await (await fetch('https://www.lablab.cl/wp-json/wp/v2/pages/10149?context=edit&_fields=content', { headers: H })).json()
  var c = g.content.raw, marca = '<div class="ll-cta"><h2>Cómo cotizar'
  if (c.indexOf('Qué exige la ley chilena en un cierre de planta') >= 0) return console.log('ya estaba')
  if (c.indexOf(marca) < 0) return console.log('sin marca')
  c = c.replace(marca, SEC + marca)
  var u = await fetch('https://www.lablab.cl/wp-json/wp/v2/pages/10149', { method: 'POST', headers: H, body: JSON.stringify({ content: c }) })
  console.log(u.status)
})()
