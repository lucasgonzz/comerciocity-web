/* Misión alta-cliente-sin-prueba, ronda 3 (Lucas, 14/12/2026): el alta se abre también en
 * comerciocity.com/instalacion y /instalacion/<uuid>, y /prueba sigue andando (hay links y correos ya
 * repartidos). Tests en rojo antes de la implementación. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const RAIZ = new URL('../', import.meta.url)
const leer = (ruta) => readFile(new URL(ruta, RAIZ), 'utf8')
const UUID = '3f2b8c1e-9d4a-4e7b-8a61-0c5d2e9f7a13'

test('INSTALACION-1: el router resuelve /instalacion/:uuid? a la vista del alta y conserva /prueba/:uuid?', async () => {
  const router = await leer('src/router/index.js')
  /* Cada ruta: su path y el componente que declara en el mismo bloque. */
  const bloques = [...router.matchAll(/\{\s*path: '([^']+)',[\s\S]*?\n  \},/g)].map((m) => m[0])
  const de = (path) => bloques.find((b) => b.includes("path: '" + path + "'"))
  const instalacion = de('/instalacion/:uuid?')
  const prueba = de('/prueba/:uuid?')
  assert.ok(instalacion, 'Falta la ruta /instalacion/:uuid?')
  assert.ok(prueba, 'Se sacó la ruta /prueba/:uuid?')
  assert.match(instalacion, /component: Prueba/)
  assert.match(instalacion, /props: true/)
  assert.match(instalacion, /name: 'Instalacion'/)
  assert.match(prueba, /name: 'Prueba'/)
})

test('INSTALACION-2: la vista no fija /prueba ni el nombre de ruta Prueba: respeta por dónde entró el visitante', async () => {
  const vista = await leer('src/views/Prueba.vue')
  /* Las redirecciones internas (después del alta, volver al formulario) no pueden mandar a Prueba a mano. */
  assert.doesNotMatch(vista, /replace\(\{ name: 'Prueba'/)
  assert.doesNotMatch(vista, /<router-link to="\/prueba"/)
  assert.match(vista, /'Instalacion'/, 'la vista tiene que conocer la ruta Instalacion')
})

/** Las reglas de alta.html del .htaccess, como funciones sobre la ruta sin la barra inicial. */
async function reglas_hacia_alta() {
  const reglas = await leer('public/.htaccess')
  return [...reglas.matchAll(/^\s*RewriteRule (\^\S+) \/alta\.html \[L\]/gm)].map((m) => new RegExp(m[1]))
}

test('INSTALACION-3: Apache sirve alta.html en /instalacion y /instalacion/<uuid>, y nada más bajo ese nombre', async () => {
  const patrones = await reglas_hacia_alta()
  const sirve = (ruta) => patrones.some((re) => re.test(ruta))
  assert.equal(sirve('instalacion'), true)
  assert.equal(sirve('instalacion/'), true)
  assert.equal(sirve('instalacion/' + UUID), true)
  assert.equal(sirve('instalacion/' + UUID + '/'), true)
  assert.equal(sirve('instalacion/api/x'), false)
  assert.equal(sirve('instalacion/' + UUID + '/extra'), false)
  assert.equal(sirve('instalaciones'), false)
  /* /prueba no se tocó. */
  assert.equal(sirve('prueba'), true)
  assert.equal(sirve('prueba/' + UUID), true)
  assert.equal(sirve('prueba/api/x'), false)
  const reglas = await leer('public/.htaccess')
  assert.ok(reglas.includes('RewriteRule ^(demo|prueba|diagnostico)/?$ /index.html [L]'), 'la regla existente cambió')
})

test('INSTALACION-4: alta.html declara og:url y canonical en /instalacion', async () => {
  const { generar_alta_html, URL_ALTA } = await import('../scripts/generar-alta-html.js')
  const alta = generar_alta_html(await leer('index.html'))
  assert.equal(URL_ALTA, 'https://comerciocity.com/instalacion')
  assert.match(alta, /<meta property="og:url" content="https:\/\/comerciocity\.com\/instalacion" \/>/)
  assert.match(alta, /<link rel="canonical" href="https:\/\/comerciocity\.com\/instalacion" \/>/)
  assert.doesNotMatch(alta, /comerciocity\.com\/prueba/)
})
