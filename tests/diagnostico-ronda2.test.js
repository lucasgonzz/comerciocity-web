/* Misión formulario-calificacion-leads · ronda 2 (correcciones de REVISION-1).
 *
 * Archivo nuevo: los tests de aceptación de c07f366 no se tocan. Acá se fijan tres cosas:
 *  1. Ningún evento que emiten las pantallas del diagnóstico se traduce a una conversión de Meta
 *     (salvo `diagnostico_calificado` y `diagnostico_turno`, que traen el id del admin).
 *  2. Una elección se guarda con la clave de la pregunta que la emitió y se rechaza si ya no es la del paso.
 *  3. La primera flecha dentro de una pregunta cae en la opción A, no en la B.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'

const RAIZ = new URL('../', import.meta.url)

/**
 * Importa un módulo de `src/` reescribiendo sus imports relativos a URLs absolutas con `.js`
 * (mismo criterio que tests/diagnostico.test.js).
 *
 * @param {string} ruta Ruta relativa a la raíz del proyecto.
 * @returns {Promise<object>} El módulo.
 */
async function cargar(ruta) {
  const url_modulo = new URL(ruta, RAIZ)
  let fuente = await readFile(url_modulo, 'utf8')
  fuente = fuente.replace(/from\s+'(\.{1,2}\/[^']+)'/g, function (_, relativa) {
    const destino = new URL(relativa, url_modulo)
    const con_extension = /\.[a-z]+$/.test(destino.pathname) ? destino.href : destino.href + '.js'
    return 'from ' + JSON.stringify(con_extension)
  })
  return import('data:text/javascript;base64,' + Buffer.from(fuente).toString('base64'))
}

/**
 * Carga meta-pixel.js con el píxel prendido y sin salir a la red (mismo harness que meta-pixel.test.js).
 *
 * @returns {Promise<object>} El módulo del píxel.
 */
async function cargar_pixel() {
  let config = await readFile(new URL('src/config.js', RAIZ), 'utf8')
  config = config.replace("from './analitica/agenda-demo'",
    'from ' + JSON.stringify(new URL('src/analitica/agenda-demo.js', RAIZ).href))
    .replaceAll('import.meta.env', '(' + JSON.stringify({ VITE_META_PIXEL_ID: '123456' }) + ')')
  const configuracion = await import('data:text/javascript;base64,' + Buffer.from(config).toString('base64'))
  let fuente = await readFile(new URL('src/analitica/meta-pixel.js', RAIZ), 'utf8')
  fuente = fuente.replace("import { META_PIXEL_ID } from '../config'",
    'const META_PIXEL_ID = ' + JSON.stringify(configuracion.META_PIXEL_ID))
    .replace("import { obtener_atribucion } from './atribucion-whatsapp'", 'const obtener_atribucion = () => ({})')
    .replace("from './ensayo'", 'from ' + JSON.stringify(new URL('src/analitica/ensayo.js', RAIZ).href))
  return import('data:text/javascript;base64,' + Buffer.from(fuente + '\n// ' + Math.random()).toString('base64'))
}

// ---------------------------------------------------------------------------------------
// 1 · eventos del diagnóstico que no convierten
// ---------------------------------------------------------------------------------------

test('ningún evento de src/components/diagnostico/* convierte en Meta salvo diagnostico_calificado y diagnostico_turno', async () => {
  const carpeta = new URL('src/components/diagnostico/', RAIZ)
  const nombres = new Set()
  for (const archivo of await readdir(carpeta)) {
    if (!/\.(vue|js)$/.test(archivo)) {
      continue
    }
    const fuente = await readFile(new URL(archivo, carpeta), 'utf8')
    for (const m of fuente.matchAll(/emitir_evento\(\s*'([a-z_]+)'/g)) {
      nombres.add(m[1])
    }
    for (const m of fuente.matchAll(/\$emit\(\s*'evento'\s*,\s*'([a-z_]+)'/g)) {
      nombres.add(m[1])
    }
  }
  assert.ok(nombres.size >= 3, 'No se encontró ningún evento emitido: el grep de fuente quedó roto')

  const llamadas = []
  globalThis.window = { fbq: (...args) => llamadas.push(args) }
  globalThis.document = {}
  try {
    const pixel = await cargar_pixel()
    assert.equal(pixel.iniciar_pixel(), true)
    const convierten = []
    for (const nombre of nombres) {
      /* `diagnostico_completo` (SubmitApplication, misión diagnosticos-admin) tiene su propio test. */
      if (nombre === 'diagnostico_calificado' || nombre === 'diagnostico_turno' || nombre === 'diagnostico_completo') {
        continue
      }
      llamadas.length = 0
      /* Un payload cargado con todo lo que el píxel sabe leer: igual no tiene que salir nada. */
      pixel.registrar_evento(nombre, { desde: 'diagnostico', seccion: 'x', bloque_id: 'x', resultado: 'tibio',
        meta_eventos: [{ nombre: 'Lead', event_id: 'cc-x-1' }, { nombre: 'Schedule', event_id: 'cc-x-2' }] })
      if (llamadas.length) {
        convierten.push(nombre)
      }
    }
    assert.deepEqual(convierten, [], 'Estos eventos del diagnóstico llegan a Meta: ' + convierten.join(', '))
  } finally {
    delete globalThis.window
    delete globalThis.document
  }
})

test('el link «Escribinos por WhatsApp» del pie no emite cta_demo_tocado', async () => {
  const fuente = await readFile(new URL('src/components/diagnostico/Index.vue', RAIZ), 'utf8')
  assert.equal(/cta_demo_tocado/.test(fuente), false)
  assert.match(fuente, /diagnostico_whatsapp_tocado/)
})

// ---------------------------------------------------------------------------------------
// 2 · la respuesta se guarda con la clave de la pregunta que la emitió
// ---------------------------------------------------------------------------------------

test('aplicar_eleccion guarda con la clave emitida y rechaza la que no es la del paso actual', async () => {
  const { aplicar_eleccion, PREGUNTAS_CLAVES } = await cargar('src/analitica/diagnostico.js')
  assert.equal(typeof aplicar_eleccion, 'function')

  /* Caso feliz: la pregunta del paso 0 elige y se guarda con SU clave. */
  const ok = aplicar_eleccion({}, 0, { clave: PREGUNTAS_CLAVES[0], valor: 'ferreteria' })
  assert.equal(ok.aceptada, true)
  assert.deepEqual(ok.respuestas, { [PREGUNTAS_CLAVES[0]]: 'ferreteria' })

  /* La pregunta saliente (paso 0) emite cuando el paso ya es el 1: se rechaza y no se toca nada. */
  const previas = { [PREGUNTAS_CLAVES[0]]: 'ferreteria' }
  const tarde = aplicar_eleccion(previas, 1, { clave: PREGUNTAS_CLAVES[0], valor: 'supermercado' })
  assert.equal(tarde.aceptada, false)
  assert.deepEqual(tarde.respuestas, { [PREGUNTAS_CLAVES[0]]: 'ferreteria' })
  assert.notEqual(tarde.respuestas, undefined)

  /* Nunca muta lo recibido; sin elección, en el contacto (paso 6) o con clave ajena, rechaza. */
  assert.deepEqual(previas, { [PREGUNTAS_CLAVES[0]]: 'ferreteria' })
  assert.equal(aplicar_eleccion({}, 6, { clave: PREGUNTAS_CLAVES[5], valor: 'stock' }).aceptada, false)
  assert.equal(aplicar_eleccion({}, 2, null).aceptada, false)
  assert.equal(aplicar_eleccion({}, 2, { clave: 'inventada', valor: 'x' }).aceptada, false)
  assert.equal(aplicar_eleccion({}, 2, { clave: PREGUNTAS_CLAVES[2], valor: '' }).aceptada, false)
})

test('Pregunta.vue emite la clave con el valor y se bloquea tras elegir; Index.vue usa aplicar_eleccion', async () => {
  const pregunta = await readFile(new URL('src/components/diagnostico/Pregunta.vue', RAIZ), 'utf8')
  const index = await readFile(new URL('src/components/diagnostico/Index.vue', RAIZ), 'utf8')
  assert.match(pregunta, /\$emit\(\s*'elegir'\s*,\s*\{\s*clave/, 'El evento elegir tiene que llevar la clave de la pregunta')
  assert.match(pregunta, /bloqueada/, 'La pregunta tiene que ignorar entradas una vez elegida')
  assert.match(index, /aplicar_eleccion\(/)
})

// ---------------------------------------------------------------------------------------
// 3 · la primera flecha va a la opción A
// ---------------------------------------------------------------------------------------

test('siguiente_foco: sin foco en una opción, la primera flecha cae en la opción actual (A); después se mueve con vuelta', async () => {
  const { siguiente_foco } = await cargar('src/analitica/diagnostico.js')
  assert.equal(typeof siguiente_foco, 'function')
  /* Foco todavía en el título: ↓ y → van a A (índice 0); si había una elegida, a esa. */
  assert.equal(siguiente_foco({ indice: 0, hay_foco: false, cantidad: 4, tecla: 'ArrowDown' }), 0)
  assert.equal(siguiente_foco({ indice: 0, hay_foco: false, cantidad: 4, tecla: 'ArrowRight' }), 0)
  assert.equal(siguiente_foco({ indice: 2, hay_foco: false, cantidad: 4, tecla: 'ArrowDown' }), 2)
  /* Con foco en una opción, se mueve de a una y da la vuelta. */
  assert.equal(siguiente_foco({ indice: 0, hay_foco: true, cantidad: 4, tecla: 'ArrowDown' }), 1)
  assert.equal(siguiente_foco({ indice: 3, hay_foco: true, cantidad: 4, tecla: 'ArrowDown' }), 0)
  assert.equal(siguiente_foco({ indice: 0, hay_foco: true, cantidad: 4, tecla: 'ArrowUp' }), 3)
  assert.equal(siguiente_foco({ indice: 1, hay_foco: true, cantidad: 4, tecla: 'ArrowLeft' }), 0)
  /* Otra tecla no mueve nada. */
  assert.equal(siguiente_foco({ indice: 1, hay_foco: true, cantidad: 4, tecla: 'x' }), null)
})
