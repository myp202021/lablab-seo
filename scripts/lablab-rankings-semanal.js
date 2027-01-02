require('./lib/openai-respaldo').instalar() // 9-12-2026: si OpenAI queda sin crédito, el texto sale con Claude (antes de cualquier require('node-fetch'))
require('./lib/correo') // correos por Gmail (ver scripts/lib/correo.js)
var asegurarTitulo = require('./lib/titulo').asegurarTitulo
// lablab-rankings-semanal.js
// Genera 1 artículo de ranking/guía exhaustiva semanal para lablab.cl
// Corre cada viernes via GitHub Actions
//
// Uso: node scripts/lablab-rankings-semanal.js
// Requiere: OPENAI_API_KEY, LABLAB_WP_USER, LABLAB_WP_APP_PASSWORD, LABLAB_WP_URL

var fetch = require('node-fetch')
var CP = require('./lib/control-publicacion')

var WP_URL = process.env.LABLAB_WP_URL || 'https://www.lablab.cl'
var WP_USER = process.env.LABLAB_WP_USER
var WP_PASS = process.env.LABLAB_WP_APP_PASSWORD
var OPENAI_KEY = process.env.OPENAI_API_KEY
var RESEND_KEY = process.env.RESEND
var PROXY_URL = process.env.PROXY_URL
var PROXY_SECRET = process.env.PROXY_SECRET

if (!WP_USER || !WP_PASS) { console.error('LABLAB_WP_USER y LABLAB_WP_APP_PASSWORD requeridas'); process.exit(1) }
var AUTH = 'Basic ' + Buffer.from(WP_USER + ':' + WP_PASS).toString('base64')
var UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36'

if (!OPENAI_KEY) { console.error('OPENAI_API_KEY requerida'); process.exit(1) }

// ═══ RETRY WRAPPER (con proxy Vercel para WP) ═══
async function fetchRetry(url, opts, retries) {
  retries = retries || 3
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
async function pingIndexNow(url) {
  try {
    var r = await fetch('https://api.indexnow.org/indexnow', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        host: 'www.lablab.cl',
        key: 'lablab2026indexnow',
        urlList: [url]
      })
    })
    console.log('  IndexNow: ' + r.status + ' ' + r.statusText)
  } catch(e) { console.log('  IndexNow error (no crítico): ' + e.message) }
}

async function pingSitemap() {
  try {
    await fetch('https://www.google.com/ping?sitemap=https://www.lablab.cl/sitemap_index.xml')
    console.log('  Google sitemap ping: OK')
  } catch(e) { console.log('  Google ping error (no crítico): ' + e.message) }
}

// 2-12-2026: nunca imágenes generadas por IA (decisión 11-08-2026). Foto CC0 real vía lib/control-publicacion.imagen.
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

// ═══ FAQ SCHEMA ═══
function buildFaqSchema(html) {
  var faqs = [], re = /<h3[^>]*>([^<]+)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/gi, m
  while ((m = re.exec(html)) !== null) {
    var q = m[1].trim(), a = m[2].replace(/<[^>]+>/g, '').trim()
    if (q.includes('?') && a.length > 20) faqs.push({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })
  }
  if (!faqs.length) return ''
  return '<script type="application/ld+json">' + JSON.stringify({ '@context': 'https://schema.org', '@type': 'FAQPage', mainEntity: faqs.slice(0, 8) }) + '</script>'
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

var TEMAS = [
  { titulo: 'Las 10 empresas de outplacement más reconocidas en Chile', kw: 'empresas outplacement Chile, mejores outplacement Chile, ranking outplacement', tipo: 'ranking' },
  { titulo: 'Los 7 mejores portales de empleo en Chile 2026', kw: 'mejores portales empleo Chile 2026, bolsas trabajo Chile, buscar trabajo online', tipo: 'ranking' },
  { titulo: 'Las 5 habilidades más demandadas por las empresas chilenas', kw: 'habilidades demandadas Chile, competencias laborales 2026, skills más pedidos', tipo: 'ranking' },
  { titulo: 'Los 8 mejores programas de coaching ejecutivo en Chile', kw: 'coaching ejecutivo Chile, mejores coaches Chile, programas coaching Santiago', tipo: 'ranking' },
  { titulo: 'Ranking de consultoras de transición laboral en Chile 2026', kw: 'consultoras transición laboral Chile, ranking outplacement 2026, transición carrera', tipo: 'ranking' },
  { titulo: 'Las mejores herramientas de IA para buscar trabajo en Chile', kw: 'herramientas IA buscar trabajo, inteligencia artificial empleo, IA currículum Chile', tipo: 'ranking' },
  { titulo: 'Top 10 empresas con mejor marca empleadora en Chile', kw: 'marca empleadora Chile, employer branding ranking, mejores empresas trabajar Chile', tipo: 'ranking' },
  { titulo: 'Los programas de retiro activo más completos en Chile', kw: 'retiro activo Chile, programas jubilación activa, transición jubilación Chile', tipo: 'ranking' },
  // 25-12-2026: los 8 temas iniciales ya estaban publicados y la corrida falló; temas nuevos de criterios (sin competidores).
  { titulo: 'Los 7 errores más comunes al comunicar un despido', kw: 'cómo comunicar un despido, errores al desvincular, comunicación de salida', tipo: 'ranking' },
  { titulo: 'Los 7 indicadores para medir un outplacement', kw: 'indicadores outplacement, cómo medir resultados outplacement, KPI recolocación', tipo: 'ranking' },
  { titulo: 'Las 8 acciones para cuidar al equipo tras despidos', kw: 'equipo que se queda tras despidos, clima laboral después de desvinculaciones', tipo: 'ranking' },
  { titulo: 'Las 8 mejoras de LinkedIn para buscar trabajo', kw: 'perfil LinkedIn buscar trabajo, mejorar LinkedIn Chile', tipo: 'ranking' },
  { titulo: 'Las 8 claves para preparar una entrevista laboral', kw: 'preparar entrevista de trabajo, preguntas de entrevista laboral', tipo: 'ranking' },
  { titulo: 'Los 7 canales para encontrar un cargo ejecutivo', kw: 'buscar trabajo ejecutivo Chile, mercado laboral oculto, networking ejecutivo', tipo: 'ranking' },
  // 28-12-2026: retirado «7 pasos para reinventarse laboralmente a los 50»: vive en /buscar-trabajo-50-chile/ (301).
  { titulo: 'Las 8 claves para negociar el sueldo al cambiarte', kw: 'negociar sueldo nuevo trabajo, pretensiones de renta', tipo: 'ranking' },
]


// Regla Christopher 2 nov 2026: las búsquedas donde el cliente no aparece van primero (data/brechas.json, lo actualiza el informe mensual)
var BRECHAS = { blog: [], ranking: [] }
try { BRECHAS = JSON.parse(require('fs').readFileSync(require('path').join(__dirname, '..', 'data', 'brechas.json'), 'utf8')) } catch (e) {}
(BRECHAS.rankings || []).slice().reverse().forEach(function(t) { TEMAS.unshift({ titulo: t.titulo, kw: t.kw, tipo: 'ranking', brecha: true, qa: true }) })

var SYSTEM_PROMPT = 'Eres un consultor senior en outplacement, transición laboral y recursos humanos en Chile. Escribes rankings y guías exhaustivas para el blog de LabLab. Tono: analista riguroso pero accesible. Datos verificables del mercado laboral chileno. NUNCA contenido genérico.\n\nREGLAS CRÍTICAS:\n- El nombre es "LabLab" (siempre capitalizado así). NUNCA "Lab Lab", "LABLAB" ni variantes.\n- Todo contenido es de ' + new Date().getFullYear() + '. NUNCA mencionar años anteriores como si fueran actuales.\n- NO mencionar competidores por nombre. Usar descripciones genéricas ("firmas internacionales", "consultoras locales").\n- PROHIBIDO inventar cifras: NINGÚN porcentaje ni número atribuido al INE, la Dirección del Trabajo, SENCE, \"estudios\" o \"reportes del mercado\". Si no tienes la cifra exacta con su fuente, explica el concepto sin números. Las fuentes oficiales se enlazan para normativa, no para respaldar porcentajes.\n- PROHIBIDO dar tasas de éxito, puntajes o porcentajes de LabLab o de otras firmas. LabLab fue fundada en 2019: nunca decir \"15 años\" de LabLab.\n- La recolocación/outplacement NO es obligatoria por ley en Chile.\n- Tablas HTML con estilos inline profesionales (background en headers, padding, bordes).\n- Usar callout boxes: <div style="background:#ebf8ff;border-left:4px solid #3182ce;padding:16px 20px;margin:20px 0;border-radius:0 8px 8px 0;">...</div>\n\nSIEMPRE cita fuentes autoritativas con links reales:\n- DT (Dirección del Trabajo): https://www.dt.gob.cl — estadísticas laborales, normativa\n- INE: https://www.ine.gob.cl — datos de empleo, encuestas laborales\n- SENCE: https://www.sence.cl — capacitación, programas de empleo\n- Código del Trabajo: https://www.leychile.cl/Navegar?idNorma=207436\nIncluye al menos 2 links externos a estas fuentes en cada ranking.\n\nDATOS LabLab:\n- Especialistas en outplacement y transición laboral\n- más de 100 grandes empresas han confiado en LabLab y más de 15.000 personas fueron impactadas por sus servicios (cifras de www.lablab.cl/nosotros/)\n- Tecnología + IA + consultores senior\n- Programas: Outplacement ejecutivo, profesional, masivo, Retiro Activo, Coaching, FastRace\n- contacto@lablab.cl\n- Fundada en 2019'

SYSTEM_PROMPT += '\n\nRANKINGS REALES (regla M&P 2 dic 2026):\n- Un ranking solo ordena cosas reales y verificables: herramientas, criterios, habilidades, opciones o tipos de programa. NUNCA personas, líderes o empresas anónimas o ficticias ("Líder A", "Empresa B").\n- NUNCA digas que el ranking se basó en entrevistas, encuestas, análisis de casos o datos propios: LabLab no los hizo. Di que es una guía de criterios.\n- Si el tema no se puede ordenar con cosas reales, escribe una guía de criterios con el mismo título.'
// 2-12-2026: reglas duras anti-invención + hechos reales de LabLab (lib/control-publicacion.js)
SYSTEM_PROMPT += CP.REGLAS_PROMPT
SYSTEM_PROMPT += '\n\nFORMATO PREGUNTA-RESPUESTA (regla M&P nov 2026: que ChatGPT y Gemini puedan citar el artículo):\n- Cada H2, salvo Conclusión y Preguntas frecuentes, es una pregunta real que haría el lector, escrita completa y con el tema dentro.\n- La primera oración bajo cada H2 responde esa pregunta de forma directa, en máximo 40 palabras, y se entiende sola: repite el sujeto, sin "esto" ni "este".\n- Después de la respuesta va el detalle: criterios en lista, comparaciones en tabla.\n- Si no hay un dato verificable, no se inventa: se explica el criterio sin cifra.'

var G = require('./lib/ranking-guardia')
var TITULOS_TEMAS = TEMAS.map(function(t) { return t.titulo })
var SINONIMOS = [
  [['recolocacion laboral', 'recolocacion', 'reubicacion laboral', 'transicion laboral', 'transicion de carrera', 'desvinculacion asistida'], 'outplacement'],
  [['retiro activo', 'jubilacion activa', 'preparacion para la jubilacion', 'prejubilacion', 'transicion jubilacion'], 'retiro'],
  [['bolsas de trabajo', 'bolsas de empleo', 'portales de empleo', 'portales de trabajo'], 'portales_empleo'],
  [['employer branding', 'marca empleadora'], 'marca_empleadora']
]

// ═══ ANTI-DUPLICADOS (30 sept 2026) ═══
// GPT reescribe los títulos ("Liderazgo en crisis..." → "Liderazgo Crisis Chile 2026: Retener Talento"), así que comparar
// títulos exactos o slugs deja pasar el mismo tema. Se compara por raíces (5 letras) de las palabras relevantes:
// si un título publicado contiene 2/3 o más de las raíces del tema (mínimo 2), el tema ya está cubierto.
var temaPublicado = require('./lib/duplicados').temaPublicado
async function todosLosPosts(url, headers) {
  var todos = []
  for (var pag = 1; pag <= 10; pag++) {
    // fetchRetry: en LabLab el WordPress solo responde vía proxy (WAF)
    var r = await fetchRetry(url + (url.indexOf('?') === -1 ? '?' : '&') + 'per_page=100&page=' + pag + '&_fields=title,slug', { headers: headers })
    var lote = await r.json()
    if (!Array.isArray(lote) || !lote.length) break
    todos = todos.concat(lote)
    if (lote.length < 100) break
  }
  return todos
}

async function main() {
  console.log('═══════════════════════════════════════════')
  console.log('  LABLAB — RANKING SEMANAL')
  console.log('  ' + new Date().toISOString().split('T')[0])
  console.log('═══════════════════════════════════════════\n')

  // 12-12-2026 (guardia): el cron atrasado de GitHub + una corrida manual publicaron dos rankings de la misma intención en un día.
  // (a) Si ya hay un ranking publicado (o borrador tocado) en las últimas 48 h, no se genera otro. FORZAR=1 lo salta.
  if (!G.forzado()) {
    var rec = await fetchRetry(WP_URL + G.rutaRecientes(48), { headers: { Authorization: AUTH, 'User-Agent': UA } })
    var recj = await rec.json()
    if (!Array.isArray(recj)) { console.log('❌ No se pudo revisar si hay rankings recientes (' + rec.status + '). No se publica.'); process.exitCode = 1; return }
    var reciente = G.recienteRanking(recj, { horas: 48, extra: TITULOS_TEMAS })
    if (reciente) { console.log('⏭️ Ya hay ranking reciente (id ' + reciente.id + ', ' + reciente.status + ', ' + reciente.date_gmt + ' UTC): «' + (reciente.title.raw || reciente.title.rendered) + '». No se publica otro.'); return }
  }

  var blogCatId = await ensureBlogCategory()

  var existRaw = await todosLosPosts(WP_URL + '/wp-json/wp/v2/posts?status=publish,draft', { Authorization: AUTH, 'User-Agent': UA })
  var existTitles = existRaw.map(function(p) { return p.title.rendered })
  var existSlugs = existRaw.map(function(p) { return p.slug })

  // (b) Intención ya cubierta por un ranking/comparativa existente (con sinónimos: recolocación = outplacement, etc.). Vale también para los temas de brecha.
  var rankTitles = existTitles.filter(function(e) { return G.esRanking(e, TITULOS_TEMAS) })
  var disponibles = TEMAS.filter(function(t) {
    var cub = G.intencionCubierta(t.titulo, rankTitles, SINONIMOS) || G.cubiertoEnBlog(t.titulo, existTitles, SINONIMOS)
    if (!cub && t.qa) cub = require('./lib/duplicados').kwYaPublicada(t.kw, existTitles)
    if (cub) console.log('  (intención ya cubierta) ' + t.titulo + ' ≈ ' + cub)
    return !cub && !existTitles.some(function(e) { return similarity(e, t.titulo) > 0.7 }) && (t.qa || !temaPublicado(t.titulo, existTitles))
  })
  var conBrecha = disponibles.filter(function(x) { return x.brecha })
  if (conBrecha.length) disponibles = conBrecha
  // Antes: si se agotaban, se reiniciaba la lista y se publicaban rankings repetidos
  if (!disponibles.length) {
    console.log('⚠️ Todos los rankings ya están publicados. Agregar temas nuevos a TEMAS.')
    process.exitCode = 1
    return
  }
  var tema = disponibles[Math.floor(Math.random() * disponibles.length)]
  console.log('Tema: ' + tema.titulo + '\nKW: ' + tema.kw + '\nDisponibles: ' + disponibles.length + '/' + TEMAS.length)

  var userPrompt = 'ESCRIBE UN ARTÍCULO DE RANKING/GUÍA EXHAUSTIVA.\n\nTEMA: ' + tema.titulo + '\nKEYWORDS: ' + tema.kw + '\nTIPO: ' + tema.tipo
    + '\n\nESTILOS INLINE OBLIGATORIOS EN TODO EL HTML:\n- H2: style="color:#1a365d;font-size:24px;margin:32px 0 16px;padding-bottom:8px;border-bottom:2px solid #e2e8f0"\n- H3: style="color:#2d3748;font-size:18px;margin:24px 0 12px"\n- Párrafos: style="line-height:1.8;margin-bottom:16px;color:#2d3748"\n- Listas UL: style="margin:16px 0;padding-left:24px;line-height:1.8"\n- LI: style="margin-bottom:8px;color:#2d3748"\n- Links: style="color:#2b6cb0;font-weight:500;text-decoration:underline"\n- Tablas: <table style="width:100%;border-collapse:collapse;margin:24px 0;font-size:15px;box-shadow:0 1px 2px rgba(0,0,0,0.06)"><thead><tr><th style="background:#1a365d;color:white;padding:12px 16px;text-align:left;font-weight:600">...</th></tr></thead><tbody><tr><td style="padding:10px 16px;border-bottom:1px solid #e2e8f0">...</td></tr><tr style="background:#f7fafc"><td style="padding:10px 16px;border-bottom:1px solid #e2e8f0">...</td></tr></tbody></table>\n- Callout: <div style="background:#ebf8ff;border-left:4px solid #3182ce;padding:16px 20px;margin:20px 0;border-radius:0 8px 8px 0"><strong>Dato clave:</strong> texto</div>'
    + '\n\nESTRUCTURA:\n1. NO H1. Párrafo gancho con la situación concreta del lector (sin cifras salvo los HECHOS DE LABLAB o un valor legal con su ley).\n2. H2 con los criterios usados para ordenar (nunca entrevistas, encuestas ni datos propios).\n3. Cada item del ranking (algo real: criterio, tipo de programa, herramienta) como H3 con 200+ palabras: criterios, ventajas y cómo evaluarlo, sin cifras inventadas.\n4. H2 "Tabla comparativa" con tabla HTML <table> completa.\n5. H2 de análisis: "Qué considerar para tu decisión" con H3 por criterio.\n6. H2 "Conclusión" con CTA a <a href="/servicios-para-empresas/" style="color:#2b6cb0;font-weight:bold">contactar a LabLab</a>.\n7. H2 "Preguntas frecuentes" con 8 preguntas como H3, respuestas de 4-5 oraciones.\n\nDATOS LabLab:\n- Especialistas en outplacement y transición laboral\n- más de 100 grandes empresas han confiado en LabLab y más de 15.000 personas fueron impactadas por sus servicios (www.lablab.cl/nosotros/), tecnología + IA + consultores senior\n- Programas: Outplacement ejecutivo, profesional, masivo, Retiro Activo, Coaching, FastRace\n\nLINKS INTERNOS (mínimo 3):\n- <a href="/" style="color:#2b6cb0;font-weight:500;text-decoration:underline">LabLab</a>\n- <a href="/servicios-para-empresas/" style="color:#2b6cb0;font-weight:500;text-decoration:underline">servicios para empresas</a>\n- <a href="/servicios-para-personas/" style="color:#2b6cb0;font-weight:500;text-decoration:underline">servicios para personas</a>\n- <a href="/servicios-para-empresas/" style="color:#2b6cb0;font-weight:500;text-decoration:underline">contacto</a>\n\nEXTENSIÓN: Mínimo 3.500 palabras. contenido_html mínimo 10.000 caracteres.\n\nJSON (sin backticks):\n{"titulo_seo":"max 50 caracteres porque el sitio agrega – LabLab, keyword al inicio","meta_description":"max 155","slug":"slug-corto","extracto":"2 oraciones","contenido_html":"<h2>...</h2>...","focus_keyword":"' + tema.kw.split(',')[0].trim() + '","tags":["' + tema.kw.split(',')[0].trim() + '","outplacement Chile","ranking"]}'

  console.log('\nGenerando ranking...')
  var r = await fetchRetry('https://api.openai.com/v1/chat/completions', {
    method: 'POST', headers: { 'Authorization': 'Bearer ' + OPENAI_KEY, 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'gpt-4o', messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: userPrompt }], temperature: 0.6, max_tokens: 12000, response_format: { type: 'json_object' } })
  })
  var data = await r.json()
  var raw = data.choices && data.choices[0] ? data.choices[0].message.content.trim().replace(/^```json?\n?/, '').replace(/\n?```$/, '') : ''
  var art
  try {
    art = JSON.parse(raw)
  } catch(parseErr) {
    console.log('⚠️ Respuesta no es JSON, reintentando...')
    console.log('Respuesta raw:', raw.substring(0, 200))
    await new Promise(function(r) { setTimeout(r, 3000) })
    var r2 = await fetchRetry('https://api.openai.com/v1/chat/completions', {
      method: 'POST', headers: { 'Authorization': 'Bearer ' + OPENAI_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'gpt-4o', messages: [{ role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: userPrompt }], temperature: 0.5, max_tokens: 12000, response_format: { type: 'json_object' } })
    })
    var data2 = await r2.json()
    raw = data2.choices[0].message.content.trim().replace(/^```json?\n?/, '').replace(/\n?```$/, '')
    art = JSON.parse(raw)
  }
  console.log('HTML: ' + (art.contenido_html||'').length + ' chars')

  // Título ≤ 51 (el <title> agrega " – LabLab") y nada de temas repetidos (16 oct 2026: antes se agregaba -fecha al slug y se duplicaba)
  if (tema.qa) { art.titulo_seo = tema.titulo; art.slug = String(tema.titulo).toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 60) }
  art.titulo_seo = await asegurarTitulo(art.titulo_seo, OPENAI_KEY, fetch)
  var baseSlug = function(s) { return String(s || '').replace(/-consolidado$/, '').replace(/-20\d{6,8}$/, '').replace(/-\d+$/, '') }
  var yaCubierto = (tema.qa ? null : temaPublicado(art.titulo_seo, existTitles)) || G.intencionCubierta(art.titulo_seo, rankTitles, SINONIMOS)
  if (existSlugs.some(function(s) { return baseSlug(s) === baseSlug(art.slug) }) || yaCubierto) {
    console.log('  ❌ Tema ya publicado (' + (yaCubierto || art.slug) + '). No se publica para evitar duplicado.')
    process.exitCode = 1
    return
  }

  // QA loop
  var QA = { minChars: 10000, minH2: 6, minLinks: 3 }
  for (var i = 1; i <= 4; i++) {
    var html = art.contenido_html || ''
    var len = html.length, h2s = html.split('<h2').length-1, tables = html.split('<table').length-1
    var faq = /<h[23][^>]*>[^<]*(pregunta|faq|frecuente)/i.test(html)
    var links = (html.match(/href="\//g)||[]).length
    var issues = []
    if (len < QA.minChars) issues.push('HTML ' + len + ' (mín ' + QA.minChars + ')')
    if (h2s < QA.minH2) issues.push('H2 ' + h2s + ' (mín ' + QA.minH2 + ')')
    if (tables < 1) issues.push('Sin tabla')
    if (!faq) issues.push('Sin FAQ')
    if (links < QA.minLinks) issues.push('Links ' + links + ' (mín ' + QA.minLinks + ')')
    console.log('QA ' + i + ': ' + len + ' chars, ' + h2s + ' H2, ' + tables + ' tablas, FAQ:' + faq + ', links:' + links)
    if (!issues.length) { console.log('✅ QA OK'); break }
    console.log('⚠️ ' + issues.join(', '))
    var retry = await fetchRetry('https://api.openai.com/v1/chat/completions', {
      method: 'POST', headers: { 'Authorization': 'Bearer ' + OPENAI_KEY, 'Content-Type': 'application/json' },
      body: JSON.stringify({ model: 'gpt-4o', messages: [
        { role: 'system', content: SYSTEM_PROMPT }, { role: 'user', content: userPrompt },
        { role: 'assistant', content: raw },
        { role: 'user', content: 'CORRIGE: ' + issues.join('. ') + '. Reescribe COMPLETO. Mismo JSON.' }
      ], temperature: 0.5, max_tokens: 14000, response_format: { type: 'json_object' } })
    })
    var rd = await retry.json()
    raw = rd.choices[0].message.content.trim().replace(/^```json?\n?/, '').replace(/\n?```$/, '')
    // 2 dic 2026: la reescritura devolvía otro título y slug y saltaba el anti-duplicados (publicó /liderazgo-crisis-chile-2026-2/,
    // mismo tema que el post del 14-08). Del reintento solo se toma el contenido; título y slug quedan los ya validados.
    var _nuevo = JSON.parse(raw)
    art.contenido_html = _nuevo.contenido_html || art.contenido_html
    if (_nuevo.extracto) art.extracto = _nuevo.extracto
  }
  // Chequeo final contra todo lo publicado (por si algo cambió el slug o el título después de la validación)
  if (existSlugs.some(function(s) { return baseSlug(s) === baseSlug(art.slug) }) || (!tema.qa && temaPublicado(art.titulo_seo, existTitles))) {
    console.log('  ❌ Tema ya publicado (' + art.slug + '). No se publica para evitar duplicado.')
    process.exitCode = 1
    return
  }

  // Inyectar FAQ schema JSON-LD
  var faqSchema = buildFaqSchema(art.contenido_html)
  if (faqSchema) {
    art.contenido_html = art.contenido_html + '\n' + faqSchema
    console.log('  FAQ schema inyectado (' + (art.contenido_html.match(/"Question"/g)||[]).length + ' preguntas)')
  }

  // Regla M&P 19 oct: mínimo 3.000 palabras también en rankings
  art.contenido_html = await require('./lib/largo').asegurarLargo(art.contenido_html, { tema: art.titulo_seo, sistema: SYSTEM_PROMPT })
  require('./lib/largo').exigirLargo(art.contenido_html)
  // M&P 12 nov 2026: verificador de fuentes (lib/verificar-fuentes.js) — ningún enlace roto o inventado se publica
  art.contenido_html = (await require('./lib/verificar-fuentes').verificarFuentes(art.contenido_html, { dominioPropio: 'lablab.cl' })).html

  // M&P 2-12-2026 (Christopher: «no debe existir NINGÚN post con contenido inventado»; dejar en borrador NO es solución).
  // Antes: porcentajes / «Líder A/B» / entrevistas → borrador. Ahora: control anti-invención con reescritura automática
  // (lib/chequeo-contenido.js + reglas LabLab); si no queda limpio, NO se publica nada y el workflow falla.
  var control = await CP.controlar({ titulo: art.titulo_seo, html: art.contenido_html, fetch: fetch })
  if (!control.ok) { process.exitCode = 1; return }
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
  console.log('\nPublicando...')
  var postBody = {
    title: art.titulo_seo, slug: art.slug, content: art.contenido_html, excerpt: art.extracto,
    status: _estado, categories: [blogCatId],
    meta: {
      rank_math_title: art.titulo_seo, _yoast_wpseo_title: art.titulo_seo, _seo_title: art.titulo_seo + ' | LabLab',
      rank_math_description: art.meta_description, _yoast_wpseo_metadesc: art.meta_description, _seo_description: art.meta_description,
      rank_math_focus_keyword: (art.focus_keyword || art.tags && art.tags[0] || ''), _yoast_wpseo_focuskw: (art.focus_keyword || art.tags && art.tags[0] || ''), _seo_focus_keyword: art.focus_keyword || tema.kw.split(',')[0].trim()
    }
  }
  postBody.featured_media = mediaId
  var pubRes = await fetchRetry(WP_URL + '/wp-json/wp/v2/posts', {
    method: 'POST', headers: { Authorization: AUTH, 'Content-Type': 'application/json', 'User-Agent': UA },
    body: JSON.stringify(postBody)
  })
  var post = await pubRes.json()
  if (post.id && _estado === 'draft') {
    console.log('\n📝 BORRADOR (no publicado, sin IndexNow ni correo)\n   ID: ' + post.id)
    return
  }
  if (post.id) {
    var url = post.link || WP_URL + '/' + art.slug
    console.log('\n✅ PUBLICADO\n   ID: ' + post.id + '\n   URL: ' + url + '\n   HTML: ' + (art.contenido_html||'').length + ' chars')

    console.log('\n📡 Notificando buscadores...')
    await pingIndexNow(url)
    await pingSitemap()

    if (RESEND_KEY) {
      await fetch('https://api.resend.com/emails', { method: 'POST',
        headers: { 'Authorization': 'Bearer ' + RESEND_KEY, 'Content-Type': 'application/json' },
        body: JSON.stringify({ from: 'M&P SEO <contacto@mulleryperez.cl>', to: ['contacto@mulleryperez.cl', 'graciela.trincado@lablab.cl', 'david.faille@lablab.cl'],
          subject: '📊 LabLab Ranking: ' + art.titulo_seo,
          html: '<h2>Nuevo ranking en LabLab</h2><p><strong>' + art.titulo_seo + '</strong></p><p>' + art.meta_description + '</p><p><a href="' + url + '">Ver →</a></p><p><small>IndexNow enviado ✓</small></p>'
        })
      }).catch(function(){})
    }
  } else { console.error('❌', JSON.stringify(post).substring(0,200)); process.exit(1) }
}

main().catch(function(e) { console.error('Error:', e.message); process.exit(1) })
