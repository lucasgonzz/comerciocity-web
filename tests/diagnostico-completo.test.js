/* Misión diagnosticos-admin · pieza landing: evento `SubmitApplication` al completar el diagnóstico.
 *
 * Con ~USD 100/semana hay 1-3 `Lead` calificados por semana: Meta no puede optimizar con eso. Se agrega un
 * evento más arriba del embudo: el diagnóstico terminado con resultado calificado o tibio. Los descalificados
 * no cuentan (no hay que entrenar a Meta hacia ellos).
 *
 * Criterios cubiertos (PLAN CA1-CA4):
 *  CA1 calificado/tibio → UN SubmitApplication con eventID `diag-<uuid>` antes del Lead.
 *  CA2 descalificado → ni SubmitApplication ni Lead.
 *  CA3 ensayo → nada.
 *  CA4 el Lead del calificado y el Schedule siguen igual.
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const RAIZ = new URL('../', import.meta.url)

/**
 * Importa un módulo de `src/` reescribiendo sus imports relativos a URLs absolutas con `.js`
 * (mismo criterio que tests/diagnostico-ronda2.test.js).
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

/**
 * Un localStorage mínimo en memoria (el píxel lo consulta para saber si el navegador es de ensayo).
 *
 * @returns {object}
 */
function almacen() {
  const datos = {}
  return {
    getItem: (k) => (Object.prototype.hasOwnProperty.call(datos, k) ? datos[k] : null),
    setItem: (k, v) => { datos[k] = String(v) },
    removeItem: (k) => { delete datos[k] },
  }
}

/**
 * Corre `cuerpo(pixel, llamadas)` con un `window` falso y el píxel iniciado.
 *
 * @param {Function} cuerpo Recibe el módulo del píxel y el arreglo de llamadas a `fbq`.
 * @returns {Promise<void>}
 */
async function con_pixel(cuerpo) {
  const llamadas = []
  globalThis.window = { fbq: (...args) => llamadas.push(args), location: { search: '' }, localStorage: almacen() }
  globalThis.document = {}
  try {
    const pixel = await cargar_pixel()
    assert.equal(pixel.iniciar_pixel(), true)
    llamadas.length = 0
    await cuerpo(pixel, llamadas)
  } finally {
    delete globalThis.window
    delete globalThis.document
  }
}

const UUID = '3f2b8c1e-5d4a-4e6f-9a7b-1c2d3e4f5a6b'

// ---------------------------------------------------------------------------------------
// Mapeo del píxel (CA1, CA2)
// ---------------------------------------------------------------------------------------

test('diagnostico_completo manda UN SubmitApplication con eventID diag-<uuid> y el resultado (calificado y tibio)', async () => {
  await con_pixel(function (pixel, llamadas) {
    pixel.registrar_evento('diagnostico_completo', { uuid: UUID, resultado: 'calificado' })
    assert.deepEqual(llamadas, [
      ['track', 'SubmitApplication', { content_name: 'diagnostico', resultado: 'calificado' }, { eventID: 'diag-' + UUID }],
    ])
    llamadas.length = 0
    pixel.registrar_evento('diagnostico_completo', { uuid: UUID, resultado: 'tibio' })
    assert.deepEqual(llamadas, [
      ['track', 'SubmitApplication', { content_name: 'diagnostico', resultado: 'tibio' }, { eventID: 'diag-' + UUID }],
    ])
  })
})

test('diagnostico_completo no convierte con descalificado, uuid ausente/raro ni resultado desconocido', async () => {
  await con_pixel(function (pixel, llamadas) {
    /* Control positivo: si esto no sale, el resto no probaría nada. */
    pixel.registrar_evento('diagnostico_completo', { uuid: UUID, resultado: 'tibio' })
    assert.equal(llamadas.length, 1)
    llamadas.length = 0
    pixel.registrar_evento('diagnostico_completo', { uuid: UUID, resultado: 'descalificado' })
    pixel.registrar_evento('diagnostico_completo', { uuid: UUID, resultado: 'otro' })
    pixel.registrar_evento('diagnostico_completo', { uuid: UUID })
    pixel.registrar_evento('diagnostico_completo', { resultado: 'calificado' })
    pixel.registrar_evento('diagnostico_completo', { uuid: 'id inválido', resultado: 'calificado' })
    pixel.registrar_evento('diagnostico_completo', {})
    pixel.registrar_evento('diagnostico_completo')
    assert.deepEqual(llamadas, [])
  })
})

// ---------------------------------------------------------------------------------------
// Decisión pura (CA1-CA4)
// ---------------------------------------------------------------------------------------

test('eventos_del_envio: calificado emite completo y después el Lead; tibio sólo completo; descalificado nada', async () => {
  const { eventos_del_envio } = await cargar('src/analitica/diagnostico.js')
  const lead = [{ nombre: 'Lead', event_id: 'cc-lead-9-web-lead' }]

  assert.deepEqual(
    eventos_del_envio({ tipo: 'enviado', uuid: UUID, resultado: 'calificado', meta_eventos: lead, ensayo: false }),
    [
      { nombre: 'diagnostico_completo', payload: { uuid: UUID, resultado: 'calificado' } },
      { nombre: 'diagnostico_calificado', payload: { meta_eventos: lead } },
    ],
  )
  assert.deepEqual(
    eventos_del_envio({ tipo: 'enviado', uuid: UUID, resultado: 'tibio', meta_eventos: [], ensayo: false }),
    [{ nombre: 'diagnostico_completo', payload: { uuid: UUID, resultado: 'tibio' } }],
  )
  assert.deepEqual(
    eventos_del_envio({ tipo: 'enviado', uuid: UUID, resultado: 'descalificado', meta_eventos: [], ensayo: false }),
    [],
  )
})

test('eventos_del_envio: un ensayo y las respuestas que no son un envío no emiten nada', async () => {
  const { eventos_del_envio } = await cargar('src/analitica/diagnostico.js')
  assert.deepEqual(eventos_del_envio({ tipo: 'enviado', uuid: UUID, resultado: 'calificado', meta_eventos: [], ensayo: true }), [])
  assert.deepEqual(eventos_del_envio({ tipo: 'red' }), [])
  assert.deepEqual(eventos_del_envio({ tipo: 'campos', errores: {} }), [])
  assert.deepEqual(eventos_del_envio(null), [])
})

// ---------------------------------------------------------------------------------------
// De punta a punta sobre el píxel (CA1-CA4)
// ---------------------------------------------------------------------------------------

/**
 * Reproduce lo que hace Index.vue: emite al píxel cada evento que decide `eventos_del_envio`
 * (marcando antes la sesión de ensayo si corresponde).
 *
 * @param {object} pixel Módulo del píxel.
 * @param {Function} eventos_del_envio La función pura.
 * @param {object} r Salida de `interpretar_envio`.
 * @returns {void}
 */
function emitir_como_index(pixel, eventos_del_envio, r) {
  if (r.ensayo) {
    pixel.marcar_sesion_de_ensayo()
  }
  eventos_del_envio(r).forEach(function (evento) {
    pixel.registrar_evento(evento.nombre, evento.payload)
  })
}

test('envío calificado: SubmitApplication una vez y luego el Lead del admin; tibio sólo SubmitApplication', async () => {
  const { eventos_del_envio } = await cargar('src/analitica/diagnostico.js')
  await con_pixel(function (pixel, llamadas) {
    emitir_como_index(pixel, eventos_del_envio, {
      tipo: 'enviado', uuid: UUID, resultado: 'calificado', ensayo: false,
      meta_eventos: [{ nombre: 'Lead', event_id: 'cc-lead-9-web-lead' }],
    })
    assert.deepEqual(llamadas, [
      ['track', 'SubmitApplication', { content_name: 'diagnostico', resultado: 'calificado' }, { eventID: 'diag-' + UUID }],
      ['track', 'Lead', { content_name: 'diagnostico' }, { eventID: 'cc-lead-9-web-lead' }],
    ])
    llamadas.length = 0
    emitir_como_index(pixel, eventos_del_envio, { tipo: 'enviado', uuid: UUID, resultado: 'tibio', ensayo: false, meta_eventos: [] })
    assert.deepEqual(llamadas, [
      ['track', 'SubmitApplication', { content_name: 'diagnostico', resultado: 'tibio' }, { eventID: 'diag-' + UUID }],
    ])
  })
})

test('envío descalificado o de ensayo: no sale nada; el Schedule del turno sigue igual', async () => {
  const { eventos_del_envio } = await cargar('src/analitica/diagnostico.js')
  await con_pixel(function (pixel, llamadas) {
    emitir_como_index(pixel, eventos_del_envio, { tipo: 'enviado', uuid: UUID, resultado: 'descalificado', ensayo: false, meta_eventos: [] })
    assert.deepEqual(llamadas, [])
    /* Contact del pie no sale en /diagnostico (ronda 2): el clic sigue sin nombre en la tabla. */
    pixel.registrar_evento('diagnostico_whatsapp_tocado', { resultado: 'sin_clasificar' })
    assert.deepEqual(llamadas, [])
    /* Schedule intacto. */
    pixel.registrar_evento('diagnostico_turno', { meta_eventos: [{ nombre: 'Schedule', event_id: 'cc-lead-9-web-schedule' }] })
    assert.deepEqual(llamadas, [
      ['track', 'Schedule', { content_name: 'diagnostico' }, { eventID: 'cc-lead-9-web-schedule' }],
    ])
  })
  await con_pixel(function (pixel, llamadas) {
    emitir_como_index(pixel, eventos_del_envio, {
      tipo: 'enviado', uuid: UUID, resultado: 'calificado', ensayo: true,
      meta_eventos: [{ nombre: 'Lead', event_id: 'cc-lead-9-web-lead' }],
    })
    assert.deepEqual(llamadas, [])
  })
})

test('Index.vue delega la decisión en eventos_del_envio y ya no emite diagnostico_calificado por su cuenta', async () => {
  const fuente = await readFile(new URL('src/components/diagnostico/Index.vue', RAIZ), 'utf8')
  assert.match(fuente, /eventos_del_envio\(/)
  assert.doesNotMatch(fuente, /emitir_evento\('diagnostico_calificado'/)
})
