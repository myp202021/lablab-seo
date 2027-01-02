// 2-1-2027: toda tabla del artículo va dentro de un contenedor con desplazamiento horizontal. En celular (375 px) las de 3 o más
// columnas ensanchaban la página completa. No cambia la tabla; si ya está envuelta, no la toca.
function envolver(html) {
  return String(html || '').replace(/(<div[^>]*overflow-x:\s*auto[^>]*>\s*)?<table[\s\S]*?<\/table>/gi, function (m, ya) {
    return ya ? m : '<div style="overflow-x:auto;max-width:100%">' + m + '</div>'
  })
}
module.exports = { envolver: envolver }
