// LabLab 1-12-2026: descripciones de categorías vacías (REST, clave de aplicación del llavero)
var cp = require('child_process');
var P = cp.execFileSync('security', ['find-generic-password', '-s', 'MyP · LabLab · WordPress app password', '-w']).toString().trim();
var A = 'Basic ' + Buffer.from('contacto@mulleryperez.cl:' + P).toString('base64');
var D = {
  3: 'Artículos de LabLab sobre desarrollo de carrera: cómo planificar un cambio laboral, mejorar tu CV y prepararte para entrevistas en Chile.',
  4: 'Artículos de LabLab sobre la demanda laboral en Chile: qué perfiles buscan las empresas, sectores que contratan y tendencias del empleo.',
  5: 'Noticias de LabLab y del mercado laboral chileno: novedades, estudios y cambios que afectan a empresas y personas en transición laboral.',
  6: 'Artículos de LabLab sobre cómo encontrar ofertas de trabajo en Chile: portales, redes de contacto y estrategias de búsqueda de empleo.',
  7: 'Artículos de LabLab sobre outplacement: qué es, cómo funciona, cuánto cuesta y cómo acompaña a empresas y personas en una desvinculación.',
};
(async () => {
  for (var id in D) {
    var r = await fetch('https://www.lablab.cl/wp-json/wp/v2/categories/' + id, { method: 'POST', headers: { Authorization: A, 'Content-Type': 'application/json' }, body: JSON.stringify({ description: D[id] }) });
    var j = await r.json(); console.log(id, r.status, j.name, '|', (j.description || '').slice(0, 50));
  }
})();
