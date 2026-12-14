/* Misión alta-cliente-sin-prueba, ronda 2: el WhatsApp de /prueba no ofrece probar nada y la vista previa
 * del link (meta de index.html, que ven los crawlers sin JS) sale de un alta.html neutro que Apache sirve
 * en /prueba. Tests en rojo antes de la implementación. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const RAIZ = new URL('../', import.meta.url)
const leer = (ruta) => readFile(new URL(ruta, RAIZ), 'utf8')

/** Las etiquetas meta/title de un html, como un solo texto (para buscar palabras prohibidas). */
function metas_de(html) {
  const cabeza = html.slice(0, html.indexOf('</head>'))
  return (cabeza.match(/<title>[\s\S]*?<\/title>|<meta[\s\S]*?\/>|<link rel="canonical"[^>]*>/g) || []).join('\n')
}

test('RONDA2-1: los botones de WhatsApp de /prueba llevan un texto propio sin «probar»', async () => {
  const vue = await leer('src/views/Prueba.vue')
  const llamadas = vue.match(/armar_url_whatsapp\([^)]*\)/g) || []
  assert.ok(llamadas.length >= 2, 'Prueba.vue arma el link de WhatsApp en dos lugares')
  llamadas.forEach((llamada) => assert.match(llamada, /TEXTO_CTA_ALTA/, 'falta el texto propio en ' + llamada))
  const { TEXTO_CTA_ALTA, TEXTO_CTA } = await import('../src/analitica/atribucion-whatsapp.js')
  assert.equal(TEXTO_CTA_ALTA, 'Hola, estoy creando mi sistema ComercioCity')
  assert.doesNotMatch(TEXTO_CTA_ALTA, /prob|prueba/i)
  assert.equal(TEXTO_CTA, 'Hola, quiero probar ComercioCity', 'el texto del resto de la landing no cambia')
})

test('RONDA2-2: alta.html se genera del index.html real con meta neutros y og:url /instalacion', async () => {
  const { generar_alta_html } = await import('../scripts/generar-alta-html.js')
  const index = await leer('index.html')
  const alta = generar_alta_html(index)
  /* La URL /prueba es la ruta real (og:url y canonical) y por eso lleva la palabra: se chequea aparte. */
  const metas = metas_de(alta).split('\n').filter((linea) => !/og:url|rel="canonical"/.test(linea)).join('\n')
  assert.doesNotMatch(metas, /gratis|7 días|prueba|prob[aá]/i, 'los meta de alta.html todavía hablan de prueba')
  assert.match(alta, /<title>Creá tu sistema ComercioCity<\/title>/)
  assert.match(alta, /<meta property="og:url" content="https:\/\/comerciocity\.com\/instalacion" \/>/)
  assert.match(alta, /og:title" content="Creá tu sistema ComercioCity"/)
  assert.match(alta, /twitter:title" content="Creá tu sistema ComercioCity"/)
  assert.equal((alta.match(/Completá tus datos y elegí cómo trabaja tu negocio: en unos minutos tenés tu sistema ComercioCity listo para empezar\./g) || []).length, 3)
  /* El resto del documento (scripts, imagen) queda igual. */
  assert.match(alta, /og:image" content="https:\/\/comerciocity\.com\/og-comerciocity\.jpg"/)
})

test('RONDA2-3: si falta un meta, no se genera un alta.html a medias', async () => {
  const { generar_alta_html } = await import('../scripts/generar-alta-html.js')
  const index = await leer('index.html')
  assert.throws(() => generar_alta_html(index.replace(/<meta property="og:url"[^>]*\/>/, '')), /og:url/)
  assert.throws(() => generar_alta_html(index.replace(/<title>[\s\S]*?<\/title>/, '')), /title/)
})

test('RONDA2-4: Apache sirve alta.html sólo en /prueba y /prueba/<uuid>, antes de la regla existente', async () => {
  const reglas = await leer('public/.htaccess')
  /* Las reglas hacia alta.html, con su patrón (Apache lo evalúa sobre la ruta sin la barra inicial). */
  const hacia_alta = [...reglas.matchAll(/^\s*RewriteRule (\^prueba\S*) \/alta\.html \[L\]/gm)]
  assert.ok(hacia_alta.length >= 1, 'Falta la regla de /prueba hacia alta.html')
  const patrones = hacia_alta.map((m) => new RegExp(m[1]))
  const sirve_alta = (ruta) => patrones.some((re) => re.test(ruta))
  const uuid = '3f2b8c1e-9d4a-4e7b-8a61-0c5d2e9f7a13'
  assert.equal(sirve_alta('prueba'), true)
  assert.equal(sirve_alta('prueba/'), true)
  assert.equal(sirve_alta('prueba/' + uuid), true)
  assert.equal(sirve_alta('prueba/' + uuid + '/'), true)
  /* La carpeta real /prueba del hosting tiene api/ y spa/: no se pueden capturar. */
  assert.equal(sirve_alta('prueba/api/x'), false)
  assert.equal(sirve_alta('prueba/spa/index.html'), false)
  assert.equal(sirve_alta('prueba/' + uuid + '/extra'), false)
  assert.equal(sirve_alta('pruebas'), false)
  const primera = Math.min(...hacia_alta.map((m) => m.index))
  const exacta = reglas.indexOf('RewriteRule ^(demo|prueba|diagnostico)/?$ /index.html [L]')
  assert.ok(primera < exacta, 'Las reglas de alta.html tienen que ir antes de la de las rutas exactas')
  assert.ok(reglas.includes('RewriteRule ^alta\\.html$ - [L]'), 'alta.html tiene que quedar exceptuado como index.html')
})

test('RONDA2-5: vite.config.js engancha el generador al cierre del build', async () => {
  const config = await leer('vite.config.js')
  assert.match(config, /generar-alta-html/)
  const generador = await leer('scripts/generar-alta-html.js')
  assert.match(generador, /closeBundle/)
  assert.match(generador, /dist/)
})
