require('./lib/openai-respaldo').instalar() // 9-12-2026: si OpenAI queda sin crédito, el texto sale con Claude (antes de cualquier require('node-fetch'))
require('./lib/correo') // correos por Gmail (ver scripts/lib/correo.js)
var asegurarTitulo = require('./lib/titulo').asegurarTitulo
var temaPublicado = require('./lib/duplicados').temaPublicado
// lablab-blog-diario.js
// Genera 1 artículo de blog diario para lablab.cl
// Publica via WordPress REST API + Rank Math SEO
// Corre via GitHub Actions L-V a las 07:30 AM Chile
//
// Uso: node scripts/lablab-blog-diario.js
// Requiere: OPENAI_API_KEY, LABLAB_WP_USER, LABLAB_WP_APP_PASSWORD, LABLAB_WP_URL

var fetch = require('node-fetch')
var largo = require('./lib/largo')
var CP = require('./lib/control-publicacion')

var WP_URL = process.env.LABLAB_WP_URL || 'https://www.lablab.cl'
var WP_USER = process.env.LABLAB_WP_USER
var WP_PASS = process.env.LABLAB_WP_APP_PASSWORD
var OPENAI_KEY = process.env.OPENAI_API_KEY
var RESEND_KEY = process.env.RESEND
var PROXY_URL = process.env.PROXY_URL    // e.g. https://lablab-seo.vercel.app
var PROXY_SECRET = process.env.PROXY_SECRET

if ((!WP_USER || !WP_PASS) && !(process.env.SECO === '1' || process.argv.indexOf('--seco') !== -1)) { console.error('LABLAB_WP_USER y LABLAB_WP_APP_PASSWORD requeridas'); process.exit(1) }
var AUTH = 'Basic ' + Buffer.from(WP_USER + ':' + WP_PASS).toString('base64')
var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'

if (!OPENAI_KEY && !(process.env.SECO === '1' || process.argv.indexOf('--seco') !== -1)) { console.error('OPENAI_API_KEY requerida'); process.exit(1) }

// ═══ RETRY WRAPPER (con proxy Vercel para WP) ═══
async function fetchRetry(url, opts, retries) {
  retries = retries || 3
  // Rutar llamadas WP a través del proxy Vercel para evitar WAF 403
  if (PROXY_URL && url.startsWith(WP_URL)) {
    var wpPath = url.substring(WP_URL.length)
    url = PROXY_URL + '/api/wp-proxy'
    opts.headers = opts.headers || {}
    opts.headers['X-WP-Path'] = wpPath
    opts.headers['X-Proxy-Secret'] = PROXY_SECRET
  }
  for (var i = 0; i < retries; i++) {
    try {
      var r = await fetch(url, opts)
      if (r.ok || r.status < 500) return r
      console.log('  ⚠️ HTTP ' + r.status + ' (intento ' + (i+1) + '/' + retries + ')')
    } catch(e) {
      console.log('  ⚠️ ' + e.message + ' (intento ' + (i+1) + '/' + retries + ')')
    }
    if (i < retries - 1) await new Promise(function(r) { setTimeout(r, 3000 * (i+1)) })
  }
  throw new Error('Falló después de ' + retries + ' intentos: ' + url)
}

// ═══ INDEXNOW ═══
// 19 oct 2026: la clave fija 'lablab2026indexnow' nunca estuvo publicada en el sitio (404) y los avisos se rechazaban.
// Ahora lib/indexnow.js publica la clave si falta y avisa (regla M&P: todos los agentes con IndexNow).
async function pingIndexNow(url) {
  await require('./lib/indexnow').avisarIndexNow(WP_URL, '434d50eeb044c41d60e514bf9243b624', [url], AUTH)
}

async function pingSitemap() {
  try {
    await fetch('https://www.google.com/ping?sitemap=https://www.lablab.cl/sitemap_index.xml')
    console.log('  Google sitemap ping: OK')
  } catch(e) { console.log('  Google ping error (no crítico): ' + e.message) }
}

// ═══ IMAGEN DESTACADA ═══
// 2-12-2026: nunca imágenes generadas por IA (decisión 11-08-2026, commit 4e045fc). Foto CC0 real vía lib/foto-cc0 (control-publicacion.imagen).
function wpProxy(path, opts) { opts = opts || {}; opts.headers = Object.assign({ Authorization: AUTH, 'User-Agent': UA }, opts.headers || {}); return fetchRetry(WP_URL + path, opts, 1) }

// ═══ ENSURE BLOG CATEGORY ═══
async function ensureBlogCategory() {
  try {
    var res = await fetchRetry(WP_URL + '/wp-json/wp/v2/categories?search=Blog&per_page=10', { headers: { Authorization: AUTH, 'User-Agent': UA } })
    var cats = await res.json()
    if (Array.isArray(cats)) {
      for (var i = 0; i < cats.length; i++) {
        if (cats[i].name.toLowerCase() === 'blog') {
          console.log('  Categoría Blog encontrada: ID ' + cats[i].id)
          return cats[i].id
        }
      }
    }
    // Create Blog category
    var createRes = await fetchRetry(WP_URL + '/wp-json/wp/v2/categories', {
      method: 'POST',
      headers: { Authorization: AUTH, 'Content-Type': 'application/json', 'User-Agent': UA },
      body: JSON.stringify({ name: 'Blog', slug: 'blog', description: 'Artículos del blog de LabLab' })
    })
    var newCat = await createRes.json()
    if (newCat.id) {
      console.log('  Categoría Blog creada: ID ' + newCat.id)
      return newCat.id
    }
    console.log('  ⚠️ No se pudo crear categoría Blog, usando ID 1')
    return 1
  } catch(e) {
    console.log('  ⚠️ Error con categorías (usando ID 1): ' + e.message)
    return 1
  }
}

var TEMAS = [
  { titulo: 'Qué es el outplacement y por qué las empresas lo necesitan en 2026', kw: 'qué es outplacement, outplacement Chile, programa outplacement empresas', tipo: 'educativo' },
  { titulo: 'Outplacement en Chile: cuánto cuesta y qué incluye un programa profesional', kw: 'outplacement Chile precio, cuánto cuesta outplacement, programa outplacement costo', tipo: 'guía' },
  { titulo: 'Las 5 mejores empresas de outplacement en Chile (ranking)', kw: 'mejores empresas outplacement Chile, ranking outplacement Chile', tipo: 'ranking' },
  { titulo: 'Outplacement ejecutivo vs masivo: diferencias y cuándo usar cada uno', kw: 'outplacement ejecutivo, outplacement masivo, diferencias outplacement', tipo: 'comparativo' },
  { titulo: 'Cuánto demora la recolocación laboral con outplacement en Chile', kw: 'recolocación laboral Chile, tiempo outplacement recolocación', tipo: 'educativo' },
  { titulo: 'Outplacement individual: cómo funciona un programa personalizado', kw: 'outplacement individual, programa personalizado outplacement', tipo: 'guía' },
  { titulo: 'Beneficios del outplacement para la empresa que desvincula', kw: 'beneficios outplacement empresa, ventajas outplacement desvinculación', tipo: 'educativo' },
  { titulo: 'Cómo desvincular empleados de forma responsable en Chile', kw: 'desvincular empleados Chile, desvinculación responsable, despido responsable', tipo: 'guía' },
  { titulo: 'Indemnización por despido en Chile: guía completa 2026', kw: 'indemnización despido Chile, indemnización por años de servicio, finiquito Chile', tipo: 'guía' },
  { titulo: 'Reestructuración empresarial: cómo manejar las salidas sin dañar la cultura', kw: 'reestructuración empresarial Chile, reducción personal cultura organizacional', tipo: 'guía' },
  { titulo: 'El rol de recursos humanos en una desvinculación exitosa', kw: 'recursos humanos desvinculación, rol RRHH despido, gestión desvinculación', tipo: 'educativo' },
  { titulo: 'Desvinculación y marca empleadora: por qué importa cómo despides', kw: 'marca empleadora desvinculación, employer branding despido Chile', tipo: 'educativo' },
  { titulo: 'Encuestas de salida: qué preguntar y cómo usar la información', kw: 'encuesta de salida, exit interview Chile, encuesta desvinculación', tipo: 'guía' },
  { titulo: 'Programa de retiro activo: la alternativa que las empresas no conocen', kw: 'retiro activo programa, jubilación activa Chile, transición jubilación', tipo: 'educativo' },
  { titulo: 'Cómo hacer un currículum que pase los filtros de IA en 2026', kw: 'currículum filtros IA, CV inteligencia artificial, currículum ATS Chile', tipo: 'guía' },
  { titulo: 'Preparación para entrevistas de trabajo: las 10 preguntas más frecuentes', kw: 'preparación entrevista trabajo, preguntas entrevista Chile, entrevista laboral tips', tipo: 'guía' },
  { titulo: 'Cómo optimizar tu perfil de LinkedIn para encontrar trabajo rápido', kw: 'optimizar LinkedIn trabajo, perfil LinkedIn Chile, LinkedIn búsqueda empleo', tipo: 'guía' },
  { titulo: 'Networking profesional en Chile: guía práctica para ejecutivos', kw: 'networking profesional Chile, red de contactos ejecutivos, networking laboral', tipo: 'guía' },
  { titulo: 'Los mejores portales de empleo en Chile 2026', kw: 'portales empleo Chile, mejores bolsas trabajo Chile 2026, buscar trabajo online', tipo: 'ranking' },
  { titulo: 'Transición de carrera a los 40: cómo reinventarse profesionalmente', kw: 'transición carrera 40 años, reinventarse profesionalmente, cambio carrera Chile', tipo: 'guía' },
  { titulo: 'Cómo negociar tu sueldo en una nueva posición', kw: 'negociar sueldo Chile, negociación salarial, cómo pedir aumento', tipo: 'guía' },
  { titulo: 'Coaching ejecutivo en Chile: qué es y cuándo lo necesitas', kw: 'coaching ejecutivo Chile, coach laboral, coaching profesional Santiago', tipo: 'educativo' },
  { titulo: 'Marca empleadora en Chile: tendencias 2026', kw: 'marca empleadora Chile 2026, employer branding tendencias, atraer talento Chile', tipo: 'tendencia' },
  { titulo: 'Inteligencia artificial y el mercado laboral chileno: amenaza u oportunidad', kw: 'inteligencia artificial empleo Chile, IA mercado laboral, automatización trabajo Chile', tipo: 'tendencia' },
  { titulo: 'Upskilling y reskilling: las habilidades más demandadas en Chile 2026', kw: 'upskilling reskilling Chile, habilidades demandadas 2026, capacitación laboral', tipo: 'tendencia' },
  { titulo: 'Liderazgo en tiempos de crisis: cómo retener talento sin presupuesto', kw: 'liderazgo crisis Chile, retener talento sin presupuesto, gestión personas crisis', tipo: 'guía' },
  { titulo: 'Retiro activo: cómo prepararse para una jubilación con propósito', kw: 'retiro activo jubilación, prepararse jubilación Chile, jubilación con propósito', tipo: 'guía' },
  { titulo: 'Transición laboral en Chile: estadísticas y tiempos promedio', kw: 'transición laboral Chile estadísticas, tiempo encontrar trabajo Chile, recolocación datos', tipo: 'educativo' },
  // Tanda 2 (30 sept 2026): los 28 temas anteriores ya estaban todos publicados
  { titulo: 'Ley Karin y desvinculaciones: qué deben cuidar las empresas', kw: 'ley karin desvinculación, ley karin despido, ley karin empresas', tipo: 'guía' },
  { titulo: 'Carta de despido en Chile: requisitos y errores comunes', kw: 'carta de despido Chile, requisitos carta despido, carta aviso término contrato', tipo: 'guía' },
  { titulo: 'Despido por necesidades de la empresa: el artículo 161 explicado', kw: 'necesidades de la empresa artículo 161, despido necesidades empresa, causal 161', tipo: 'educativo' },
  { titulo: 'Seguro de cesantía AFC: cómo cobrarlo después de un despido', kw: 'seguro de cesantía AFC, cobrar seguro cesantía, AFC despido', tipo: 'guía' },
  { titulo: 'Qué hacer los primeros 30 días después de un despido', kw: 'qué hacer después de un despido, primeros días sin trabajo, despido qué hacer', tipo: 'guía' },
  { titulo: 'Cómo comunicar un despido masivo al equipo que se queda', kw: 'comunicar despido masivo, comunicación despidos equipo, anunciar despidos', tipo: 'guía' },
  { titulo: 'Síndrome del sobreviviente: cómo cuidar al equipo después de los despidos', kw: 'síndrome del sobreviviente despidos, clima laboral después despidos, equipo post despidos', tipo: 'educativo' },
  { titulo: 'Cómo elegir una empresa de outplacement: 8 criterios', kw: 'elegir empresa outplacement, cómo contratar outplacement, criterios outplacement', tipo: 'guía' },
  { titulo: 'Cómo medir el éxito de un programa de outplacement', kw: 'indicadores outplacement, medir resultados outplacement, KPI outplacement', tipo: 'guía' },
  { titulo: 'Buscar trabajo después de los 50 en Chile', kw: 'trabajo mayores de 50 Chile, empleo después de los 50, buscar trabajo 50 años', tipo: 'guía' },
  { titulo: 'Cómo explicar un despido en una entrevista de trabajo', kw: 'explicar despido entrevista, por qué dejaste tu trabajo, hablar de despido entrevista', tipo: 'guía' },
  { titulo: 'Emprender después de un despido: guía para profesionales', kw: 'emprender después de un despido, emprender con finiquito, emprendimiento ejecutivos', tipo: 'guía' },
  { titulo: 'Interim management en Chile: una salida para ejecutivos senior', kw: 'interim management Chile, gerente interino, ejecutivo interino', tipo: 'educativo' },
  { titulo: 'Headhunters en Chile: cómo trabajan y cómo llegar a ellos', kw: 'headhunters Chile, cómo contactar headhunter, reclutamiento ejecutivo', tipo: 'guía' },
  { titulo: 'El mercado oculto de empleo: cómo llegar a vacantes que no se publican', kw: 'mercado oculto de empleo, vacantes no publicadas, empleo oculto', tipo: 'guía' },
  { titulo: 'Salud mental tras perder el empleo: señales y apoyo', kw: 'salud mental despido, ansiedad pérdida de empleo, duelo laboral', tipo: 'educativo' },
  { titulo: 'Offboarding: checklist para una salida ordenada del colaborador', kw: 'offboarding empleados, proceso de salida colaborador, checklist offboarding', tipo: 'guía' },
  { titulo: 'Plan de sucesión: cómo preparar la salida de ejecutivos clave', kw: 'plan de sucesión empresas, sucesión ejecutivos, reemplazo gerentes', tipo: 'guía' },
  { titulo: 'Movilidad interna como alternativa al despido', kw: 'movilidad interna empresas, reubicación interna, alternativa al despido', tipo: 'educativo' },
  { titulo: 'Entrevistas por video y con IA: cómo prepararse', kw: 'entrevista por video, entrevista con inteligencia artificial, entrevista online', tipo: 'guía' },
  // Tanda 3 (16 nov 2026): temas de RR.HH. ligados a los servicios de LabLab (outplacement personalizado y masivo,
  // reestructuraciones, retiro activo, HRVOX, coaching de carrera, liderazgo).
  // Volumen mensual Chile (Planificador de palabras clave, nov 2025-oct 2026) entre corchetes.
  { titulo: 'Cómo calcular el finiquito en Chile: ítems, plazos y ejemplos', kw: 'calcular finiquito, cálculo de finiquito, finiquito chile', tipo: 'guía' }, // [27.100]
  { titulo: 'Plan de 90 días para buscar trabajo después de una desvinculación', kw: 'buscar trabajo, buscar trabajo después de un despido, búsqueda de empleo', tipo: 'guía' }, // [9.900]
  { titulo: 'Ley 40 horas en 2026: qué cambia para las empresas y cómo reorganizar equipos', kw: 'ley 40 horas, reducción jornada laboral, ley 40 horas empresas', tipo: 'educativo' }, // [8.100]
  { titulo: 'Autodespido en Chile: cuándo procede y cómo prevenirlo desde RR.HH.', kw: 'autodespido, despido indirecto, autodespido chile', tipo: 'educativo' }, // [4.400]
  { titulo: 'Carta de presentación para postular en 2026: estructura y ejemplos', kw: 'carta de presentacion, carta de presentación laboral, ejemplo carta de presentación', tipo: 'guía' }, // [2.400]
  { titulo: 'Pensión de vejez y reforma previsional: qué revisar antes de jubilar', kw: 'pension de vejez, reforma previsional, pensión de vejez requisitos', tipo: 'educativo' }, // [1.000]
  { titulo: 'Despido injustificado: cómo evitarlo con un proceso de salida bien hecho', kw: 'despido injustificado, despido improcedente, demanda por despido', tipo: 'guía' }, // [880]
  { titulo: 'Cultura organizacional después de una reestructuración: cómo reconstruir confianza', kw: 'cultura organizacional, clima después de despidos, reestructuración y cultura', tipo: 'educativo' }, // [880]
  { titulo: 'Jubilación anticipada en Chile: requisitos y cómo preparar la transición', kw: 'jubilacion anticipada, pensión anticipada, jubilar antes', tipo: 'educativo' }, // [720]
  { titulo: 'Gestión del cambio en reestructuraciones: guía para líderes de RR.HH.', kw: 'gestion del cambio, gestión del cambio organizacional, cambio organizacional', tipo: 'guía' }, // [590]
  { titulo: 'Fuero laboral: a quién protege y qué hacer antes de una desvinculación', kw: 'fuero laboral, fuero maternal, trabajadores con fuero', tipo: 'educativo' }, // [590]
  { titulo: 'Test psicolaboral: qué evalúa y cómo prepararse para rendirlo', kw: 'test psicolaboral, evaluación psicolaboral, prueba psicolaboral', tipo: 'guía' }, // [590]
  { titulo: 'Feriado proporcional al terminar la relación laboral: cómo se calcula', kw: 'feriado proporcional, vacaciones proporcionales, cálculo feriado proporcional', tipo: 'guía' }, // [480]
  { titulo: 'Assessment center: cómo funciona y qué buscan los evaluadores', kw: 'assessment center, assessment de selección, evaluación por competencias', tipo: 'educativo' }, // [390]
  { titulo: 'Bienestar laboral en procesos de desvinculación: qué puede hacer la empresa', kw: 'bienestar laboral, bienestar de los colaboradores, salud laboral', tipo: 'guía' }, // [170]
  { titulo: 'Encuesta de clima laboral: cómo diseñarla y actuar sobre los resultados', kw: 'encuesta de clima laboral, medir clima laboral, clima organizacional', tipo: 'guía' }, // [110] HRVOX
  { titulo: 'Encuesta de onboarding: qué preguntar en los primeros 90 días', kw: 'encuesta onboarding, onboarding de empleados, experiencia del colaborador', tipo: 'guía' }, // HRVOX
  { titulo: 'Reconversión laboral: cómo cambiar de industria con experiencia previa', kw: 'reconversion laboral, cambio de rubro, reconversión profesional', tipo: 'guía' }, // [90]
  { titulo: 'Salario emocional: beneficios que retienen talento sin subir sueldos', kw: 'salario emocional, beneficios para empleados, retención de talento', tipo: 'educativo' }, // [90]
  { titulo: 'Rotación de personal: cómo medirla y bajar la salida no deseada', kw: 'rotacion de personal, índice de rotación, tasa de rotación laboral', tipo: 'guía' }, // [90]
  { titulo: 'El día D de una desvinculación: cómo preparar a los líderes que comunican', kw: 'capacitar líderes desvinculación, día de la desvinculación, comunicar término de contrato', tipo: 'guía' },
  { titulo: 'Outplacement para personas: cómo elegir un programa y qué debe incluir', kw: 'outplacement personas, outplacement individual, programa de recolocación', tipo: 'educativo' }, // 18 nov: reemplaza «pago a éxito» (LabLab dejó de ofrecerlo)
  { titulo: 'Programa de liderazgo para jefaturas nuevas: qué debe incluir', kw: 'programa de liderazgo, desarrollo de liderazgo, formación de jefaturas', tipo: 'guía' }, // [30]
  { titulo: 'Plan de carrera interno: cómo diseñarlo para retener a los mejores', kw: 'plan de carrera, desarrollo de carrera, movilidad de carrera', tipo: 'guía' }, // [40]
  // Tanda 4 (1 dic 2026): temas libres = 0. Búsquedas reales donde LabLab ya aparece en Google sin artículo propio
  // (Search Console sc-domain:lablab.cl, 1 sep–29 nov 2026: impresiones · posición promedio). Sin temas de «qué es outplacement»:
  // ese tema quedó consolidado en /outplacement-necesidad-2026/ para no repartir la búsqueda entre varias URL.
  { titulo: 'Software de gestión de carrera y sucesión: qué debe tener', kw: 'software gestión de carrera, software de sucesión, gestión del talento', tipo: 'guía' }, // [GSC 35 · 7,9]
  { titulo: 'Autoconocimiento para cambiar de trabajo: ejercicios prácticos', kw: 'autoconocimiento, autoconocimiento laboral, fortalezas profesionales', tipo: 'guía' }, // [GSC 22 · 30,8]
  { titulo: 'Free hunter: cómo trabajan los reclutadores independientes en Chile', kw: 'free hunter, reclutador independiente, reclutamiento freelance', tipo: 'educativo' }, // [GSC 20 · 4,2]
  { titulo: 'Entrevista por competencias: preguntas típicas y cómo responder', kw: 'entrevista por competencias, preguntas entrevista de trabajo, método STAR', tipo: 'guía' }, // [GSC «entrevista de trabajo» 40 · 59,7]
  { titulo: 'Las mejores empresas para trabajar en Chile: qué hacen distinto al desvincular', kw: 'mejores empresas para trabajar en chile, mejores lugares para trabajar, empresas con buen clima', tipo: 'educativo' }, // [GSC 33 · 9,8] estudio 9505
  { titulo: 'Indicadores de recursos humanos: cuáles medir y cómo', kw: 'indicadores de recursos humanos, kpi recursos humanos, métricas rrhh', tipo: 'guía' },
]


// Regla Christopher 2 nov 2026: las búsquedas donde el cliente no aparece van primero (data/brechas.json, lo actualiza el informe mensual)
var BRECHAS = { blog: [], ranking: [] }
try { BRECHAS = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'data', 'brechas.json'), 'utf8')) } catch (e) {}
// 2-12-2026: los temas con "ia" (pregunta de IA donde LabLab no aparece) van primero; la keyword es el título (la pregunta de IA es larga) y la pregunta va como contexto
(BRECHAS.temas || []).slice().reverse().forEach(function(t) { TEMAS.unshift({ titulo: t.titulo, kw: t.ia ? t.titulo.replace(/[¿?,]/g, '').trim().toLowerCase() : t.kw, ia: t.ia || null, tipo: 'pregunta', brecha: true, qa: true }) })
// 23-12-2026 (Christopher): calendario del mes (data/temas-2027-01.json: Search Console pos. 5–20 y preguntas de IA). Va antes que
// brechas.json y en orden: cada tema entra desde su fecha (lib/calendario.js). kw = búsqueda real de origen.
require('./lib/calendario').temasActivos(require('path').join(__dirname, '..', 'data')).reverse().forEach(function(t) { TEMAS.unshift({ titulo: t.titulo, kw: t.kw, ia: t.ia || null, tipo: 'pregunta', brecha: true, qa: true, calendario: true, fecha: t.fecha }) })
var SECO = process.env.SECO === '1' || process.argv.indexOf('--seco') !== -1 // 23-12-2026: solo lista los temas que elegiría (posts públicos, sin OpenAI ni publicar)
// 16-12-2026 (empuje SEO/GEO): TEMA fija el tema de una corrida manual extra (guía larga pedida por el gerente); pasa por
// las mismas guardas (duplicados, control anti-invención, foto CC0). TEMA_IA = pregunta de IA que ataca (opcional).
if (process.env.TEMA) { TEMAS.length = 0; TEMAS.push({ titulo: process.env.TEMA, kw: (process.env.TEMA_KW || process.env.TEMA).replace(/[¿?,:]/g, '').trim().toLowerCase(), ia: process.env.TEMA_IA || null, tipo: 'pregunta', brecha: true, qa: true }) }

var ANIO = String(new Date().getFullYear()) // 23-12-2026: el año del contenido sale de la fecha (antes fijo en 2026)
var SYSTEM_PROMPT = 'Eres un consultor senior en outplacement, transición laboral y recursos humanos en Chile. Escribes para el blog de LabLab. Tu escritura es empática, profesional y basada en datos reales del mercado laboral chileno.\n\nREGLAS CRÍTICAS:\n- El nombre de la empresa es "LabLab" (siempre capitalizado así). NUNCA escribir "Lab Lab", "LABLAB", "lab lab" ni ninguna otra variante.\n- Todo el contenido debe ser actual: año ' + ANIO + '. NUNCA mencionar años anteriores (2023, 2024, 2025) como si fueran actuales.\n- NUNCA mencionar competidores por nombre. Si necesitas comparar, usa descripciones genéricas ("otras consultoras", "firmas internacionales").\n- Párrafos cortos (3-4 oraciones). La gente que lee esto está en un momento de transición profesional.\n- PROHIBIDO inventar cifras: NINGÚN porcentaje ni número atribuido al INE, la Dirección del Trabajo, SENCE, \"estudios\" o \"reportes del mercado\". Si no tienes la cifra exacta con su fuente, explica el concepto sin números. Las fuentes oficiales se enlazan para normativa o para que el lector consulte, no para respaldar porcentajes.\n- PROHIBIDO tablas o comparaciones de LabLab contra \"otras consultoras\". LabLab fue fundada en 2019: nunca decir \"15 años\" de LabLab.\n- La recolocación/outplacement NO es obligatoria por ley en Chile: nunca decir que evita multas o asegura cumplimiento legal.\n- Tutear siempre al lector (tú), nunca usted.\n- Tono: como un consultor senior empático. Profesional pero cercano. Sin jerga innecesaria.\n- CERO frases vacías: nada de "en el complejo mundo de", "cabe señalar", "es importante destacar".\n' +
'- NUNCA inventar testimonios, citas textuales o casos de éxito ficticios. NO usar frases como "María comentó que...", "Juan, gerente de X, nos dijo...". Si mencionas resultados, descríbelos sin cifras ni porcentajes.\n- Cita fuentes autoritativas reales con links:\n  * DT (Dirección del Trabajo): https://www.dt.gob.cl — estadísticas laborales, normativa\n  * INE: https://www.ine.gob.cl — datos de empleo, encuestas laborales\n  * SENCE: https://www.sence.cl — capacitación, programas de empleo\n  * Código del Trabajo: https://www.leychile.cl/Navegar?idNorma=207436\n- Incluye al menos 1 link externo a fuentes autoritativas en cada artículo.\n\nDATOS LabLab:\n- Especialistas en outplacement y transición laboral\n- más de 100 grandes empresas han confiado en LabLab y más de 15.000 personas fueron impactadas por sus servicios (cifras de www.lablab.cl/nosotros/)\n- Tecnología + IA + consultores senior\n- Programas: Outplacement ejecutivo, profesional, masivo, Retiro Activo, Coaching, FastRace\n- Programas para personas (Ejecutivo y Profesional): precio fijo, se pueden pagar con tarjeta de crédito en hasta 12 cuotas sin interés. NUNCA mencionar "pago a éxito", "outplacement a éxito" ni pago por resultado (LabLab dejó de ofrecerlo el 18 nov 2026). No publicar precios.\n- contacto@lablab.cl\n- Fundada en 2019\n- La plataforma de entrevistas de salida es un servicio para la EMPRESA, no una herramienta para la persona desvinculada\n- Si el tema es cierre de planta, enlaza la página de servicio /outplacement-cierre-de-planta-chile/'

SYSTEM_PROMPT += '\n\nFORMATO PREGUNTA-RESPUESTA (regla M&P nov 2026: que ChatGPT y Gemini puedan citar el artículo):\n- Cada H2, salvo Conclusión y Preguntas frecuentes, es una pregunta real que haría el lector, escrita completa y con el tema dentro.\n- La primera oración bajo cada H2 responde esa pregunta de forma directa, en máximo 40 palabras, y se entiende sola: repite el sujeto, sin "esto" ni "este".\n- Después de la respuesta va el detalle: criterios en lista, comparaciones en tabla.\n- Si no hay un dato verificable, no se inventa: se explica el criterio sin cifra.'

// 2-12-2026: reglas duras anti-invención + hechos reales de LabLab (lib/control-publicacion.js)
SYSTEM_PROMPT += CP.REGLAS_PROMPT

var ESTILOS_INLINE = 'ESTILOS INLINE OBLIGATORIOS EN TODO EL HTML:\n- H2: style="color:#1a365d;font-size:24px;margin:32px 0 16px;padding-bottom:8px;border-bottom:2px solid #e2e8f0"\n- H3: style="color:#2d3748;font-size:18px;margin:24px 0 12px"\n- Párrafos: style="line-height:1.8;margin-bottom:16px;color:#2d3748"\n- Listas UL: style="margin:16px 0;padding-left:24px;line-height:1.8"\n- LI: style="margin-bottom:8px;color:#2d3748"\n- Links: style="color:#2b6cb0;font-weight:500;text-decoration:underline"\n- Tablas: <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:15px;box-shadow:0 1px 2px rgba(0,0,0,0.06)">\n  <thead><tr><th style="background:#1a365d;color:white;padding:12px 16px;text-align:left;font-weight:600">...</th></tr></thead>\n  <tbody><tr><td style="padding:10px 16px;border-bottom:1px solid #e2e8f0">...</td></tr>\n  <tr style="background:#f7fafc"><td style="padding:10px 16px;border-bottom:1px solid #e2e8f0">...</td></tr></tbody></table>\n- Callout: <div style="background:#ebf8ff;border-left:4px solid #3182ce;padding:16px 20px;margin:20px 0;border-radius:0 8px 8px 0"><strong>Importante:</strong> texto</div>'

var LINKS_INTERNOS = 'LINKS INTERNOS DISPONIBLES (usa mínimo 2 a lo largo del artículo):\n- <a href="/" style="color:#2b6cb0;font-weight:500;text-decoration:underline">LabLab</a>\n- <a href="/servicios-para-empresas/" style="color:#2b6cb0;font-weight:500;text-decoration:underline">servicios para empresas</a>\n- <a href="/servicios-para-personas/" style="color:#2b6cb0;font-weight:500;text-decoration:underline">servicios para personas</a>\n- <a href="/nosotros/" style="color:#2b6cb0;font-weight:500;text-decoration:underline">sobre LabLab</a>\n- <a href="/servicios-para-empresas/" style="color:#2b6cb0;font-weight:500;text-decoration:underline">contacto</a>'

// ═══ STEP 1: GENERATE OUTLINE ═══
async function generarOutline(tema) {
  console.log('  📋 Paso 1: Generando outline...')
  var prompt = 'Genera un outline detallado para un artículo de blog profesional.\n\nTEMA: ' + tema.titulo + '\nKEYWORDS: ' + tema.kw + '\nTIPO: ' + tema.tipo + '\nAÑO: ' + ANIO + '\nNOMBRE EMPRESA: "LabLab"\n\nDebe tener:\n- Un párrafo gancho inicial (sin H2) con situación real o dato del mercado laboral chileno ' + ANIO + '\n- 8-10 secciones H2, cada una con 3-5 puntos clave a desarrollar\n- AL MENOS una sección debe incluir una tabla comparativa\n- AL MENOS una sección debe incluir un callout box informativo\n- La penúltima sección DEBE ser "Conclusión" con CTA a contactar a LabLab\n- La última sección DEBE ser "Preguntas frecuentes" con exactamente 5 preguntas relevantes\n\nDevuelve JSON (sin markdown, sin backticks):\n{\n  "titulo_seo": "max 50 caracteres porque el sitio agrega – LabLab, keyword al inicio",\n  "meta_description": "max 155 chars",\n  "slug": "slug-corto",\n  "extracto": "2 oraciones resumen",\n  "focus_keyword": "' + tema.kw.split(',')[0].trim() + '",\n  "tags": ["' + tema.kw.split(',')[0].trim() + '", "outplacement Chile", "transición laboral"],\n  "parrafo_gancho": "Instrucción breve de qué debe decir el párrafo gancho inicial",\n  "secciones": [\n    {"h2": "Título de la sección", "puntos": ["punto clave 1", "punto clave 2", "punto clave 3"], "incluye_tabla": false, "incluye_callout": false},\n    ...\n  ]\n}'

  var r = await fetchRetry('https://api.openai.com/v1/chat/completions', {
    method: 'POST', headers: { 'Authorization': 'Bearer ' + OPENAI_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'gpt-4o', messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: prompt }
    ], temperature: 0.6, max_tokens: 3000, response_format: { type: 'json_object' } })
  })
  var data = await r.json()
  var raw = data.choices[0].message.content.trim().replace(/^```json?\n?/, '').replace(/\n?```$/, '')
  var outline = JSON.parse(raw)
  console.log('  ✅ Outline: ' + outline.secciones.length + ' secciones')
  return outline
}

// ═══ STEP 2: GENERATE EACH SECTION ═══
async function generarSeccion(tema, outline, seccion, index, total) {
  var isFirst = index === 0
  var isConclusion = seccion.h2.toLowerCase().includes('conclusi')
  var isFaq = seccion.h2.toLowerCase().includes('pregunta') || seccion.h2.toLowerCase().includes('faq') || seccion.h2.toLowerCase().includes('frecuente')

  var outlineResumen = outline.secciones.map(function(s, i) { return (i+1) + '. ' + s.h2 }).join('\n')

  var instrucciones = 'Escribe SOLO la sección ' + (index+1) + ' de ' + total + ' de un artículo de blog.\n\n'
  instrucciones += 'TEMA DEL ARTÍCULO: ' + tema.titulo + '\nKEYWORDS: ' + tema.kw + '\nAÑO: ' + ANIO + '\nNOMBRE EMPRESA: "LabLab" (siempre capitalizado así)\n\n'
  instrucciones += 'OUTLINE COMPLETO DEL ARTÍCULO:\n' + outlineResumen + '\n\n'
  instrucciones += 'SECCIÓN A ESCRIBIR: "' + seccion.h2 + '"\nPUNTOS CLAVE A CUBRIR:\n' + seccion.puntos.map(function(p) { return '- ' + p }).join('\n') + '\n\n'

  if (isFirst) {
    instrucciones += 'IMPORTANTE: Esta es la PRIMERA sección. Comienza con un párrafo gancho SIN H2 (situación real o dato del mercado laboral chileno ' + ANIO + '). Luego el H2 "' + seccion.h2 + '" y su contenido.\n\n'
  }

  if (isConclusion) {
    instrucciones += 'IMPORTANTE: Esta es la Conclusión. Incluye un CTA claro a <a href="/servicios-para-empresas/" style="color:#2b6cb0;font-weight:bold">contactar a LabLab</a>.\n\n'
  }

  if (isFaq) {
    instrucciones += 'IMPORTANTE: Esta sección son Preguntas Frecuentes. Usa H3 para cada pregunta (5 preguntas). Cada respuesta debe tener 3-5 oraciones.\n\n'
  }

  if (seccion.incluye_tabla) {
    instrucciones += 'IMPORTANTE: Esta sección DEBE incluir una tabla HTML comparativa con los estilos inline correctos.\n\n'
  }

  if (seccion.incluye_callout) {
    instrucciones += 'IMPORTANTE: Esta sección DEBE incluir un callout box informativo.\n\n'
  }

  instrucciones += ESTILOS_INLINE + '\n\n'
  instrucciones += LINKS_INTERNOS + '\n\n'
  instrucciones += 'EXTENSIÓN: 400-600 palabras para esta sección. Contenido denso, datos concretos, sin relleno.\n\n'
  instrucciones += 'Responde SOLO con HTML puro (sin JSON, sin backticks, sin markdown). Empieza directamente con el HTML.'

  var r = await fetchRetry('https://api.openai.com/v1/chat/completions', {
    method: 'POST', headers: { 'Authorization': 'Bearer ' + OPENAI_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'gpt-4o', messages: [
      { role: 'system', content: SYSTEM_PROMPT },
      { role: 'user', content: instrucciones }
    ], temperature: 0.6, max_tokens: 3000 })
  })
  var data = await r.json()
  var html = data.choices[0].message.content.trim()
  // Strip markdown code fences if present
  html = html.replace(/^```html?\n?/, '').replace(/\n?```$/, '')
  console.log('    Sección ' + (index+1) + '/' + total + ': "' + seccion.h2 + '" — ' + html.length + ' chars')
  return html
}

function buildUserPrompt(tema) {
  return 'ESCRIBE UN ARTÍCULO DE BLOG PROFESIONAL Y BIEN DISEÑADO.\n\nTEMA: ' + tema.titulo + '\nKEYWORDS: ' + tema.kw + (tema.ia ? '\nPREGUNTA DE IA A LA QUE APUNTA: «' + tema.ia + '». Da criterios concretos para responderla y deja claro qué ofrece LabLab en ese caso (solo lo que está en sus servicios). Sin nombrar otras empresas.' : '') + '\nTIPO: ' + tema.tipo + '\nAÑO: ' + ANIO + ' (todo el contenido debe ser actual, NUNCA mencionar años anteriores como actuales)\n\nNOMBRE EMPRESA: "LabLab" (siempre capitalizado así)\n\n' + ESTILOS_INLINE + '\n\nESTRUCTURA OBLIGATORIA:\n1. NO H1 (WordPress lo genera). Párrafo gancho con situación real o dato del mercado laboral chileno de ' + ANIO + '.\n2. Mínimo 6 H2, cada uno 200-400 palabras. H3 donde aplique.\n3. AL MENOS una tabla HTML con los estilos de arriba.\n4. AL MENOS un callout box.\n5. H2 "Conclusión" con CTA a <a href="/servicios-para-empresas/" style="color:#2b6cb0;font-weight:bold">contactar a LabLab</a>.\n6. H2 "Preguntas frecuentes" con 5 preguntas como H3.\n\n' + LINKS_INTERNOS + '\n\nEXTENSIÓN: Mínimo 1.500 palabras. contenido_html mínimo 6.000 caracteres.\n\nJSON (sin markdown, sin backticks):\n{"titulo_seo":"max 50 caracteres porque el sitio agrega – LabLab, keyword al inicio","meta_description":"max 155 chars","slug":"slug-corto","extracto":"2 oraciones","contenido_html":"<h2 style=...>...</h2><p style=...>...</p>...","focus_keyword":"' + tema.kw.split(',')[0].trim() + '","tags":["' + tema.kw.split(',')[0].trim() + '","outplacement Chile","transición laboral"]}'
}

// ═══ QA GATE ═══
var QA = { minChars: 20000, minH2: 7, requireTable: true, requireFaq: true, minLinks: 2 }

function checkQuality(html) {
  var issues = [], len = (html||'').length, h2s = (html||'').split('<h2').length-1
  var tables = (html||'').split('<table').length-1
  var faq = /<h[23][^>]*>[^<]*(pregunta|faq|frecuente)/i.test(html||'')
  var links = ((html||'').match(/href="\//g)||[]).length
  if (len < QA.minChars) issues.push('HTML:' + len + ' (mín ' + QA.minChars + ')')
  if (h2s < QA.minH2) issues.push('H2:' + h2s + ' (mín ' + QA.minH2 + ')')
  if (tables < 1) issues.push('Sin tabla')
  if (!faq) issues.push('Sin FAQ')
  if (links < QA.minLinks) issues.push('Links:' + links + ' (mín ' + QA.minLinks + ')')
  return { pass: !issues.length, issues: issues, stats: { len:len, h2s:h2s, tables:tables, faq:faq, links:links } }
}

async function validarYCorregir(art, raw, sysPr, usrPr) {
  for (var i = 1; i <= 4; i++) {
    var c = checkQuality(art.contenido_html)
    console.log('  QA ' + i + ': HTML=' + c.stats.len + ' H2=' + c.stats.h2s + ' T=' + c.stats.tables + ' FAQ=' + c.stats.faq + ' L=' + c.stats.links)
    if (c.pass) { console.log('  ✅ QA OK'); return art }
    console.log('  ⚠️ ' + c.issues.join(', '))
    var fixes = []
    if (c.stats.len < QA.minChars) fixes.push('HTML ' + c.stats.len + ' chars, mín ' + QA.minChars + '. Más contenido por H2.')
    if (c.stats.h2s < QA.minH2) fixes.push('Solo ' + c.stats.h2s + ' H2, mín ' + QA.minH2)
    if (!c.stats.tables) fixes.push('FALTA tabla HTML <table>')
    if (!c.stats.faq) fixes.push('FALTA H2 "Preguntas frecuentes" con H3')
    if (c.stats.links < QA.minLinks) fixes.push('Faltan links internos <a href="/">LabLab</a> y <a href="/servicios-para-empresas/">')
    var r = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST', headers: { 'Authorization': 'Bearer ' + OPENAI_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'gpt-4o', messages: [
        { role: 'system', content: sysPr }, { role: 'user', content: usrPr },
        { role: 'assistant', content: raw },
        { role: 'user', content: 'CORRIGE:\n' + fixes.join('\n') + '\nReescribe COMPLETO. Mismo JSON.' }
      ], temperature: 0.5, max_tokens: 10000, response_format: { type: 'json_object' } })
    })
    var d = await r.json()
    raw = d.choices[0].message.content.trim().replace(/^```json?\n?/, '').replace(/\n?```$/, '')
    art = JSON.parse(raw)
  }
  console.log('  📝 Mejor versión disponible: ' + (art.contenido_html||'').length + ' chars')
  return art
}

// ═══ FAQ SCHEMA ═══
function buildFaqSchema(html) {
  var faqs = [], re = /<h[23][^>]*>([^<]+)<\/h[23]>\s*<p[^>]*>([\s\S]*?)<\/p>/gi, m
  while ((m = re.exec(html)) !== null) {
    var q = m[1].trim(), a = m[2].replace(/<[^>]+>/g, '').trim()
    if (q.includes('?') && a.length > 20) faqs.push({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })
  }
  if (!faqs.length) return ''
  return '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.slice(0, 12) }) + '</script>'
}

// ═══ NORMALIZE PARA DEDUP ═══
function normalize(s) {
  return (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9 ]/g, '').replace(/\s+/g, ' ').trim()
}

function similarity(a, b) {
  a = normalize(a); b = normalize(b)
  if (a === b) return 1
  var wordsA = a.split(' '), wordsB = b.split(' ')
  var common = wordsA.filter(function(w) { return wordsB.includes(w) }).length
  return common / Math.max(wordsA.length, wordsB.length)
}

// La keyword principal ya está en un título publicado si todas sus palabras relevantes (5+ letras) aparecen en él,
// comparando por raíz (6 letras) para tolerar plurales y orden distinto
function kwCubierta(kw, tituloNorm) {
  var palabras = normalize(kw).split(' ').filter(function(w) { return w.length > 4 })
  if (!palabras.length) return false
  var enTitulo = tituloNorm.split(' ')
  return palabras.every(function(w) {
    var raiz = w.substring(0, 6)
    return enTitulo.some(function(x) { return x.substring(0, 6) === raiz })
  })
}

function kwEnSlug(kw, slugs) {
  var k = normalize(kw).replace(/ /g, '-')
  if (k.split('-').length < 2) return false
  return slugs.some(function(s) { return slugBase(s).replace(/-20\d{2}$/, '') === k })
}

// 18 nov 2026: hubo duplicados (9569/9570, 9593/9594, 9715/9716) porque dos procesos corrían a la vez (cron del Mac y
// GitHub) y ambos leían la lista de posts antes de que el otro publicara. Justo antes de publicar se vuelve a leer lo
// publicado en las últimas 72 h (incluye borradores y programados) y se aborta si hay un post igual o del mismo tema.
async function chequeoFinal(art) {
  var desde = new Date(Date.now() - 72 * 3600 * 1000).toISOString().slice(0, 19)
  var r = await fetchRetry(WP_URL + '/wp-json/wp/v2/posts?status=publish,draft,future,pending&after=' + desde + '&per_page=50&_fields=id,title,slug', { headers: { Authorization: AUTH, 'User-Agent': UA } })
  var lista = await r.json()
  if (!Array.isArray(lista)) throw new Error('chequeo final: no se pudo leer lo publicado recién (' + JSON.stringify(lista).slice(0, 120) + ')')
  var choque = lista.find(function(p) {
    var t = String(p.title.rendered || '').replace(/&#(\d+);/g, function(m, n) { return String.fromCharCode(n) }).replace(/&amp;/g, '&')
    return slugBase(p.slug) === slugBase(art.slug) || similarity(t, art.titulo_seo) > 0.6 || !!temaPublicado(art.titulo_seo, [t])
  })
  return choque || null
}

function slugBase(s) {
  return (s||'').replace(/-consolidado$/, '').replace(/-20\d{6,8}$/, '').replace(/-\d+$/, '')
}

// ═══ MAIN ═══
async function main() {
  console.log('═══════════════════════════════════════════')
  console.log('  LABLAB — BLOG DIARIO')
  console.log('  ' + new Date().toISOString().split('T')[0])
  console.log('═══════════════════════════════════════════\n')

  // Ensure Blog category exists
  var blogCatId = SECO ? null : await ensureBlogCategory()

  // 18 nov 2026: el vigilante dispara este workflow con workflow_dispatch todos los días, así que «manual» ya no
  // significa «forzar». Solo se salta el chequeo de «ya se publicó hoy» con FORZAR=1 (input del workflow).
  var forceRun = process.env.FORZAR === '1' || process.env.FORZAR === 'true' || CP.prueba()
  var hoy = new Date().toISOString().split('T')[0]
  var hoyPosts = SECO ? [] : await (await fetchRetry(WP_URL + '/wp-json/wp/v2/posts?after=' + hoy + 'T00:00:00&status=publish&per_page=5', { headers: { Authorization: AUTH, 'User-Agent': UA } })).json()
  if (Array.isArray(hoyPosts) && hoyPosts.length > 0 && !forceRun) { console.log('Ya se publicó hoy. Saltando.'); return }
  if (forceRun) { console.log('⚡ Forzado manual — ignorando chequeo de duplicados de hoy') }

  var existRaw = []
  for (var pag = 1; pag <= 5; pag++) {
    var res1 = SECO ? await fetch(WP_URL + '/wp-json/wp/v2/posts?per_page=100&page=' + pag + '&_fields=title,slug', { headers: { 'User-Agent': UA } }) : await fetchRetry(WP_URL + '/wp-json/wp/v2/posts?status=publish,draft&per_page=100&page=' + pag + '&_fields=title,slug', { headers: { Authorization: AUTH, 'User-Agent': UA } })
    var lote = await res1.json()
    if (!Array.isArray(lote) || !lote.length) break
    existRaw = existRaw.concat(lote)
    if (lote.length < 100) break
  }
  var existTitles = existRaw.map(function(p) { return String(p.title.rendered).replace(/&#(\d+);/g, function(m, n) { return String.fromCharCode(n) }).replace(/&amp;/g, '&').replace(/&quot;/g, '"') })
  var existSlugs = existRaw.map(function(p) { return p.slug })
  console.log('Posts existentes: ' + existTitles.length)

  // Dedup: similaridad de título > 70%, keyword principal ya presente en un título publicado
  // (GPT reescribe los títulos: "IA y el mercado laboral..." se publica como "Inteligencia Artificial Empleo Chile...")
  // o slug base ya existe = duplicado
  var existNorm = existTitles.map(normalize)
  var disponibles = TEMAS.filter(function(t) {
    var titleMatch = existTitles.some(function(e) { return similarity(e, t.titulo) > 0.7 })
    if (titleMatch) return false
    if (!t.qa && existNorm.some(function(e) { return kwCubierta(t.kw.split(',')[0], e) })) return false
    // Temas pregunta/brecha: si la keyword principal ya es la URL de un artículo, es el mismo tema (18 nov 2026:
    // «retiro activo jubilación» se publicó otra vez aunque existía /retiro-activo-jubilacion-2026/)
    if (t.qa && kwEnSlug(t.kw.split(',')[0], existSlugs)) return false
    if (t.qa && !t.ia && require('./lib/duplicados').kwYaPublicada(t.kw, existTitles)) return false
    var tSlug = normalize(t.titulo).replace(/ /g, '-')
    var slugMatch = existSlugs.some(function(s) {
      return slugBase(s) === slugBase(tSlug) || slugBase(s).indexOf(tSlug.substring(0, 25)) === 0
    })
    return !slugMatch
  })
  // Brechas primero; si se descartan todas en la validación del outline, se sigue con los temas normales
  // (16 nov 2026: dos brechas ya existían como borrador y bloqueaban la publicación aunque había 24 temas libres)
  var conBrecha = disponibles.filter(function(x) { return x.brecha })
  var sinBrecha = disponibles.filter(function(x) { return !x.brecha })
  if (conBrecha.length) disponibles = conBrecha.slice()
  else sinBrecha = []
  // 23-12-2026: el calendario del mes va primero y en orden (sort estable: el resto de las brechas queda detrás, al azar)
  disponibles.sort(function(a, b) { return (b.calendario ? 1 : 0) - (a.calendario ? 1 : 0) })
  if (SECO) { console.log('SECO · temas libres en orden:\n  ' + disponibles.slice(0, 25).map(function(t) { return (t.calendario ? '[calendario ' + t.fecha + '] ' : '') + t.titulo }).join('\n  ')); return }
  console.log('Temas libres: ' + conBrecha.length + ' brechas + ' + sinBrecha.length + ' normales (de ' + TEMAS.length + ')')
  if (!disponibles.length) {
    console.log('⚠️ Todos los temas ya fueron cubiertos. Hay que agregar temas nuevos a TEMAS.')
    process.exitCode = 1
    return
  }
  if (conBrecha.length + sinBrecha.length <= 5) console.log('⚠️ TEMAS POR ACABARSE: quedan solo ' + (conBrecha.length + sinBrecha.length) + ' temas sin publicar: agregar temas nuevos a TEMAS.')
  // Elegir tema y validar el outline contra lo publicado: si el slug/título generado ya existe,
  // es el mismo tema con otras palabras → descartar y probar otro (antes se publicaba con -fecha y duplicaba)
  var tema, outline, art, control
  // 15-12-2026: si el control anti-invención no queda limpio, se descarta ese artículo y se genera UNO más con otro
  // tema libre (máximo 2 temas por corrida, con todas las guardas). Si el segundo tampoco pasa, falla como antes.
  var MAX_TEMAS = 2
  for (var vueltaTema = 1; vueltaTema <= MAX_TEMAS; vueltaTema++) {
  if (vueltaTema > 1) console.log('\n🔁 Tema ' + vueltaTema + '/' + MAX_TEMAS + ': se descartó «' + art.titulo_seo + '» (control anti-invención no quedó limpio). Probando otro tema libre...\n')
  outline = null
  for (var intento = 0; intento < 6; intento++) {
    if (!disponibles.length && sinBrecha.length) { disponibles = sinBrecha; sinBrecha = [] }
    if (!disponibles.length) break
    tema = disponibles.splice(disponibles[0].calendario ? 0 : Math.floor(Math.random() * disponibles.length), 1)[0]
    console.log('Tema: ' + tema.titulo + '\nKW: ' + tema.kw + '\nDisponibles: ' + (disponibles.length + 1) + '/' + TEMAS.length)
    console.log('\nGenerando artículo sección por sección...')
    try {
      outline = await generarOutline(tema)
    } catch(e) {
      console.log('  ⚠️ Outline failed (' + e.message + '), retrying...')
      await new Promise(function(r) { setTimeout(r, 3000) })
      outline = await generarOutline(tema)
    }
    if (tema.qa) { outline.titulo_seo = tema.titulo; outline.slug = String(tema.titulo).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) }
    outline.titulo_seo = await asegurarTitulo(outline.titulo_seo, OPENAI_KEY, fetch)
    var repetido = existSlugs.some(function(s) { return slugBase(s) === slugBase(outline.slug) }) ||
      existTitles.some(function(e) { return similarity(e, outline.titulo_seo) > 0.6 }) ||
      (!tema.qa && !!temaPublicado(outline.titulo_seo, existTitles))
    if (!repetido) break
    console.log('  ⚠️ Tema ya publicado ("' + outline.titulo_seo + '"). Probando otro tema...')
    outline = null
  }
  if (!outline) {
    console.log('⚠️ No se encontró tema nuevo tras 6 intentos. No se publica para evitar duplicados.')
    process.exitCode = 1
    return
  }

  // Step 2: Generate each section sequentially
  console.log('  📝 Paso 2: Generando ' + outline.secciones.length + ' secciones...')
  var seccionesHtml = []
  for (var si = 0; si < outline.secciones.length; si++) {
    try {
      var secHtml = await generarSeccion(tema, outline, outline.secciones[si], si, outline.secciones.length)
      seccionesHtml.push(secHtml)
    } catch(e) {
      console.log('    ⚠️ Sección ' + (si+1) + ' falló (' + e.message + '), reintentando...')
      await new Promise(function(r) { setTimeout(r, 3000) })
      var secHtml2 = await generarSeccion(tema, outline, outline.secciones[si], si, outline.secciones.length)
      seccionesHtml.push(secHtml2)
    }
  }

  // Step 3: Unify all sections
  console.log('  🔗 Paso 3: Unificando artículo...')
  var contenidoFinal = seccionesHtml.join('\n\n')

  art = {
    titulo_seo: outline.titulo_seo,
    meta_description: outline.meta_description,
    slug: outline.slug,
    extracto: outline.extracto,
    focus_keyword: outline.focus_keyword,
    tags: outline.tags,
    contenido_html: contenidoFinal
  }

  console.log('  ✅ Artículo unificado: ' + contenidoFinal.length + ' chars')

  // QA check — warn but don't block
  var qaCheck = checkQuality(art.contenido_html)
  console.log('  QA: HTML=' + qaCheck.stats.len + ' H2=' + qaCheck.stats.h2s + ' T=' + qaCheck.stats.tables + ' FAQ=' + qaCheck.stats.faq + ' L=' + qaCheck.stats.links)
  if (!qaCheck.pass) {
    console.log('  ⚠️ QA issues (non-blocking): ' + qaCheck.issues.join(', '))
  } else {
    console.log('  ✅ QA OK')
  }

  // Verificar que el slug no sea duplicado (incluyendo base-slug match)
  var slugConflict = existSlugs.some(function(s) {
    return s === art.slug || slugBase(s) === slugBase(art.slug)
  })
  if (slugConflict) {
    console.log('  ❌ Slug ya publicado (' + art.slug + '). No se publica para evitar duplicado.')
    process.exitCode = 1
    return
  }

  // Inyectar FAQ schema JSON-LD
  var faqSchema = buildFaqSchema(art.contenido_html)
  if (faqSchema) {
    art.contenido_html = art.contenido_html + '\n' + faqSchema
    console.log('  FAQ schema inyectado (' + (art.contenido_html.match(/"Question"/g)||[]).length + ' preguntas)')
  }

  // M&P 19 oct 2026, regla para TODOS los agentes de blog: mínimo 3.000 palabras; si falta, se escribe por secciones y se une (lib/largo.js).
  art.contenido_html = await largo.asegurarLargo(art.contenido_html, { tema: art.titulo_seo, sistema: typeof SYSTEM_PROMPT !== 'undefined' ? SYSTEM_PROMPT : '' })
  largo.exigirLargo(art.contenido_html)
  // M&P 12 nov 2026: verificador de fuentes (lib/verificar-fuentes.js) — ningún enlace roto o inventado se publica
  art.contenido_html = (await require('./lib/verificar-fuentes').verificarFuentes(art.contenido_html, { dominioPropio: 'lablab.cl' })).html
  // M&P 2-12-2026 (Christopher: «no debe existir NINGÚN post con contenido inventado»; dejar en borrador NO es solución):
  // control anti-invención con reescritura automática (lib/chequeo-contenido.js, hasta 3 vueltas). Si no queda limpio, NO se publica y el workflow falla.
  control = await CP.controlar({ titulo: art.titulo_seo, html: art.contenido_html, fetch: fetch })
  if (control.ok) break
  if (vueltaTema === MAX_TEMAS) { console.log('  ❌ Ninguno de los ' + MAX_TEMAS + ' temas pasó el control anti-invención. No se publica.'); process.exitCode = 1; return }
  // El tema fallido ya salió de «disponibles» (splice): no se vuelve a elegir en esta corrida.
  }
  art.contenido_html = require('./lib/tablas').envolver(control.html) // 2-1-2027: tablas que caben en celular
  // Imagen destacada obligatoria (foto CC0 real, única en el sitio). Sin imagen no se publica.
  var mediaId = await CP.imagen({ titulo: art.titulo_seo, fetch: fetch, wp: wpProxy })
  if (!mediaId) { process.exitCode = 1; return }
  if (CP.prueba()) {
    await wpProxy('/wp-json/wp/v2/media/' + mediaId + '?force=true', { method: 'DELETE' })
    console.log('\n🧪 PRUEBA=1: todo OK (control limpio, foto ' + mediaId + ' subida y borrada). No se publica.\n   ' + art.titulo_seo + ' · ' + art.contenido_html.length + ' chars')
    return
  }
  var _estado = 'publish'
  var choque = await chequeoFinal(art)
  if (choque) {
    console.log('  ❌ Otro proceso publicó el mismo tema hace poco (ID ' + choque.id + ', /' + choque.slug + '/). No se publica.')
    process.exitCode = 1
    return
  }
  console.log('\nPublicando...')
  var postBody = {
    title: art.titulo_seo, slug: art.slug, content: art.contenido_html, excerpt: art.extracto,
    status: _estado, categories: [blogCatId],
    meta: {
      rank_math_title: art.titulo_seo, _yoast_wpseo_title: art.titulo_seo, _seo_title: art.titulo_seo + ' | LabLab',
      rank_math_description: art.meta_description, _yoast_wpseo_metadesc: art.meta_description, _seo_description: art.meta_description,
      rank_math_focus_keyword: (art.focus_keyword || art.tags && art.tags[0] || ''), _yoast_wpseo_focuskw: (art.focus_keyword || art.tags && art.tags[0] || ''), _seo_focus_keyword: art.focus_keyword || (art.tags||[])[0] || ''
    }
  }
  postBody.featured_media = mediaId
  var pubRes = await fetchRetry(WP_URL + '/wp-json/wp/v2/posts', {
    method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json', 'User-Agent': UA },
    body: JSON.stringify(postBody)
  }, 1)  // sin reintentos: si el proxy da 5xx con el post ya creado, reintentar lo duplica
  var post = await pubRes.json()
  if (post.id && _estado === 'draft') {
    console.log('\n📝 BORRADOR (no publicado, sin IndexNow ni correo al cliente)\n   ID: ' + post.id + '\n   Revisar en: ' + WP_URL + '/wp-admin/post.php?post=' + post.id + '&action=edit')
    return
  }
  if (post.id) {
    var url = post.link || WP_URL + '/' + art.slug + '/'
    console.log('\n✅ PUBLICADO\n   ID: ' + post.id + '\n   URL: ' + url + '\n   HTML: ' + (art.contenido_html||'').length + ' chars')

    // IndexNow + Google Ping
    console.log('\n📡 Notificando buscadores...')
    await pingIndexNow(url)
    await pingSitemap()

    // 16-12-2026: SIN_AVISO=1 (corridas manuales extra del gerente) no manda el aviso automático por correo.
    if (RESEND_KEY && process.env.SIN_AVISO !== '1') {
      await fetch('https://api.resend.com/emails', { method: 'POST',
        headers: { 'Authorization': 'Bearer ' + RESEND_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: 'M&P SEO <contacto@mulleryperez.cl>', to: ['contacto@mulleryperez.cl', 'graciela.trincado@lablab.cl', 'david.faille@lablab.cl'],
          subject: '📝 LabLab Blog: ' + art.titulo_seo,
          html: '<h2>Nuevo en LabLab Blog</h2><p><strong>' + art.titulo_seo + '</strong></p><p>' + art.meta_description + '</p><p><a href="' + url + '">Ver →</a></p><p><small>IndexNow enviado ✓</small></p>'
        })
      }).catch(function(){})
    }
  } else { console.error('❌', JSON.stringify(post).substring(0,200)); process.exit(1) }
}

main().catch(function(e) { console.error('Error:', e.message); process.exit(1) })
