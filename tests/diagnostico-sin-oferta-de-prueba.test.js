/* Misión diagnostico-sin-oferta-de-prueba (Lucas, 11/12/2026): a quien completa el diagnóstico no se le
 * ofrece la prueba gratuita; lo contacta Lucas por WhatsApp. La ruta /prueba sigue existiendo (la cubre
 * `diagnostico.test.js`). */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'

const RAIZ = new URL('../', import.meta.url)
const leer = (ruta) => readFile(new URL(ruta, RAIZ), 'utf8')

/** Todo lo que sería ofrecer la prueba: el enlace, los textos y el pase de datos al alta. */
const OFERTA_DE_PRUEBA = /\/prueba\b|prueba grat|probalo|7 días|prueba gratis|gratuit|para_la_prueba|a_la_prueba/i

test('ninguna pantalla del diagnóstico ofrece la prueba gratuita', async () => {
  const carpeta = 'src/components/diagnostico/'
  const archivos = (await readdir(new URL(carpeta, RAIZ))).filter((n) => /\.(vue|js)$/.test(n))
  const rutas = archivos.map((n) => carpeta + n).concat('src/views/Diagnostico.vue')
  for (const ruta of rutas) {
    const hallado = (await leer(ruta)).match(OFERTA_DE_PRUEBA)
    assert.equal(hallado, null, ruta + ' todavía ofrece la prueba: ' + (hallado && hallado[0]))
  }
})

test('el cierre del tibio dice que lo vamos a contactar por WhatsApp', async () => {
  const fuente = await leer('src/components/diagnostico/datos.js')
  const datos = await import('data:text/javascript;base64,' + Buffer.from(fuente).toString('base64'))
  assert.equal(datos.CIERRES.tibio, 'Te vamos a escribir por WhatsApp para ver tu caso.')
})

test('el tibio conserva el botón de WhatsApp como única acción', async () => {
  const resultado = await leer('src/components/diagnostico/Resultado.vue')
  const bloque = resultado.match(/<div v-else-if="resultado === 'tibio'"[\s\S]*?<\/div>/)
  assert.ok(bloque, 'Falta el bloque de acciones del tibio')
  assert.match(bloque[0], /:href="cta_url"/)
  assert.match(bloque[0], /Hablar por WhatsApp/)
  assert.doesNotMatch(bloque[0], /router-link/)
})
