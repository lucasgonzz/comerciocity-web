/* Misión formulario-calificacion-leads · tests de aceptación de la landing (CA18 y CA19).
 *
 * Contrato con admin-api (PLAN §2, C1-C4): lista blanca estricta, así que cualquier clave de más
 * en el body da 422. Estos tests fijan las formas que la implementación tiene que producir.
 *
 * Formas que el PLAN deja abiertas y que acá se fijan (la implementación las sigue):
 *  - `res` de las funciones `interpretar_*` es lo que devuelve `pedir_json`: `{status, cuerpo, motivo?}`.
 *  - `interpretar_envio(res)` → `{tipo:'enviado', uuid, resultado, meta_eventos, ensayo}` |
 *    `{tipo:'campos', errores}` (422) | `{tipo:'limite'}` (429) | `{tipo:'red'}` (status 0) | `{tipo:'error'}`.
 *  - `interpretar_turnos_reunion(res, hoy)` → `{tipo:'calendario', dias, duracion_minutos}` |
 *    `{tipo:'franjas', dias}` | `{tipo:'reservado', reservado}` | `{tipo:'no_disponible'}` (404) | `{tipo:'error'}`.
 *  - `armar_body_reserva(eleccion, extras)`: `eleccion` = `{inicio}` (calendario) o `{dia, franja}` (franjas).
 *  - `interpretar_reserva_reunion(res, hoy)` → `{tipo:'reservada', estado, texto_turno, meet_url, meta_eventos}` |
 *    `{tipo:'turno_tomado', turnos}` | `{tipo:'ya_reservado'}` | `{tipo:'no_disponible'}` | `{tipo:'limite'}` | `{tipo:'red'}` | `{tipo:'error'}`.
 *  - `recomendacion_para(respuestas)` → `{titular, parrafos:[...]}` (el tema, y la línea de `organizacion` si la hay).
 *  - `datos.js` exporta `PREGUNTAS = [{clave, texto, opciones:[{valor, texto}]}]` y `PARA_ARRANCAR_USD_RESPALDO`.
 *
 * Cada test carga el módulo adentro: si falta, falla ESE test con el motivo real (módulo inexistente).
 */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const RAIZ = new URL('../', import.meta.url)

/**
 * Importa un módulo de `src/` reescribiendo sus imports relativos (que Vite resuelve sin extensión
 * y Node no) a URLs absolutas con `.js`. Mismo criterio que el harness de `meta-pixel.test.js`.
 *
 * @param {string} ruta Ruta relativa a la raíz del proyecto, ej. 'src/analitica/diagnostico.js'.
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

const diagnostico = () => cargar('src/analitica/diagnostico.js')
const datos = () => cargar('src/components/diagnostico/datos.js')

const RESPUESTAS = {
  tipo_negocio: 'ferreteria', personas: 'de_4_a_10', organizacion: 'excel',
  plazo: 'este_mes', presupuesto: 'si', problema: 'stock',
}
const CONTACTO = { nombre: '  Raúl  ', negocio: 'Ferretería Benítez', whatsapp: '3444 62-2139', email: 'raul@x.com', sitio_web: '' }
const HOY = '2026-12-10'

// ---------------------------------------------------------------------------------------
// CA18 · la ruta es lazy y el router no arrastra la vista a la Home
// ---------------------------------------------------------------------------------------

test('ruta lazy: /diagnostico se carga con import() dinámico y el router no importa la vista de forma estática', async () => {
  const router = await readFile(new URL('src/router/index.js', RAIZ), 'utf8')
  const bloque = router.match(/\{[^{}]*path:\s*'\/diagnostico'[^{}]*\}/)
  assert.ok(bloque, 'Falta la ruta con path: \'/diagnostico\' en src/router/index.js')
  assert.match(bloque[0], /component:\s*\(\)\s*=>\s*import\(\s*'\.\.\/views\/Diagnostico\.vue'\s*\)/,
    'El componente de /diagnostico tiene que ser lazy: () => import(\'../views/Diagnostico.vue\')')
  assert.equal(/^import\s+\w+\s+from\s+'\.\.\/views\/Diagnostico\.vue'/m.test(router), false,
    'Un import estático de Diagnostico.vue suma su peso al chunk de la Home')
  /* Las rutas existentes no se tocan. */
  assert.match(router, /path:\s*'\/prueba\/:uuid\?'/)
  assert.match(router, /path:\s*'\/demo'/)
})

// ---------------------------------------------------------------------------------------
// CA19 · armar_body_diagnostico (C1)
// ---------------------------------------------------------------------------------------

const CLAVES_C1 = ['respuestas', 'nombre', 'negocio', 'whatsapp', 'email', 'atribucion', 'fbp', 'fbc',
  'event_source_url', 'sitio_web', 'abierto_hace_ms', 'version']

test('armar_body_diagnostico produce solo claves de C1, sin resultado, con el whatsapp en +549 y el nombre limpio', async () => {
  const { armar_body_diagnostico } = await diagnostico()
  const body = armar_body_diagnostico(RESPUESTAS, CONTACTO, {
    atribucion: { utm_source: 'facebook', campaign_id: '1202001', ad_id: '1202002', fbclid: 'abc' },
    fbp: 'fb.1.1700000000.123456', fbc: 'fb.1.1700000000.AbCd',
    event_source_url: 'https://comerciocity.com/diagnostico', abierto_hace_ms: 41000.4,
  })
  Object.keys(body).forEach(function (clave) {
    assert.ok(CLAVES_C1.includes(clave), 'Clave fuera del contrato C1: ' + clave)
  })
  assert.equal('resultado' in body, false, 'El front nunca manda el resultado: lo calcula el admin')
  ;['respuestas', 'nombre', 'negocio', 'whatsapp', 'sitio_web', 'abierto_hace_ms', 'version'].forEach(function (clave) {
    assert.ok(clave in body, 'Falta la clave obligatoria ' + clave)
  })
  assert.deepEqual(body.respuestas, RESPUESTAS)
  assert.equal(body.nombre, 'Raúl')
  assert.equal(body.negocio, 'Ferretería Benítez')
  assert.equal(body.whatsapp, '+5493444622139')
  assert.equal(body.email, 'raul@x.com')
  assert.equal(body.version, 'v1')
  assert.equal(body.sitio_web, '')
  assert.equal(body.abierto_hace_ms, 41000)
  assert.equal(body.fbp, 'fb.1.1700000000.123456')
  assert.equal(body.event_source_url, 'https://comerciocity.com/diagnostico')
})

test('armar_body_diagnostico filtra la atribución por la lista blanca y las respuestas a las 6 claves del cuestionario', async () => {
  const { armar_body_diagnostico } = await diagnostico()
  const body = armar_body_diagnostico(
    Object.assign({}, RESPUESTAS, { resultado: 'calificado', extra: 'x' }),
    CONTACTO,
    { atribucion: { utm_source: 'facebook', ad_id: '1202002', gclid: 'no', resultado: 'calificado', utm_term: '', campaign_name: 'Camp 1' }, abierto_hace_ms: 5000 },
  )
  assert.deepEqual(Object.keys(body.respuestas).sort(), Object.keys(RESPUESTAS).sort())
  assert.deepEqual(body.atribucion, { utm_source: 'facebook', ad_id: '1202002', campaign_name: 'Camp 1' })
})

test('armar_body_diagnostico no manda lo opcional vacío y descarta cookies de Meta con formato inválido', async () => {
  const { armar_body_diagnostico } = await diagnostico()
  const body = armar_body_diagnostico(RESPUESTAS, Object.assign({}, CONTACTO, { email: '  ' }),
    { atribucion: {}, fbp: 'basura', fbc: null, abierto_hace_ms: -20 })
  assert.equal('atribucion' in body, false)
  assert.equal('fbp' in body, false)
  assert.equal('fbc' in body, false)
  assert.equal('event_source_url' in body, false)
  assert.ok(body.email === undefined || body.email === '', 'Sin mail no viaja un mail inventado')
  assert.equal(body.abierto_hace_ms, 0, 'Nunca negativo')
})

test('armar_body_diagnostico conserva el honeypot tal cual quedó (el admin lo usa para descartar bots)', async () => {
  const { armar_body_diagnostico } = await diagnostico()
  const body = armar_body_diagnostico(RESPUESTAS, Object.assign({}, CONTACTO, { sitio_web: 'http://spam.test' }), { abierto_hace_ms: 9000 })
  assert.equal(body.sitio_web, 'http://spam.test')
})

// ---------------------------------------------------------------------------------------
// CA19 · interpretar_envio (C1: 201 / 422 / 429 / red)
// ---------------------------------------------------------------------------------------

test('interpretar_envio mapea el 201 con uuid, resultado y solo el Lead con id válido', async () => {
  const { interpretar_envio } = await diagnostico()
  const ok = interpretar_envio({ status: 201, cuerpo: {
    uuid: '6f1b7f0e-0b5e-4b87-a2d7-1f2c3d4e5f60', resultado: 'calificado', ensayo: false,
    meta_eventos: [{ nombre: 'Lead', event_id: 'cc-lead-12-web-lead' }, { nombre: 'Schedule', event_id: 'cc-lead-12-web-schedule' },
      { nombre: 'Lead', event_id: 'id inválido' }],
  } })
  assert.equal(ok.tipo, 'enviado')
  assert.equal(ok.uuid, '6f1b7f0e-0b5e-4b87-a2d7-1f2c3d4e5f60')
  assert.equal(ok.resultado, 'calificado')
  assert.equal(ok.ensayo, false)
  assert.deepEqual(ok.meta_eventos, [{ nombre: 'Lead', event_id: 'cc-lead-12-web-lead' }])
})

test('interpretar_envio acepta los tres resultados, marca el ensayo y rechaza un 201 sin uuid o con resultado desconocido', async () => {
  const { interpretar_envio } = await diagnostico()
  ;['calificado', 'tibio', 'descalificado'].forEach(function (resultado) {
    const r = interpretar_envio({ status: 201, cuerpo: { uuid: 'u-1', resultado: resultado, meta_eventos: [], ensayo: true } })
    assert.equal(r.tipo, 'enviado')
    assert.equal(r.resultado, resultado)
    assert.equal(r.ensayo, true)
    assert.deepEqual(r.meta_eventos, [])
  })
  assert.equal(interpretar_envio({ status: 201, cuerpo: { resultado: 'tibio' } }).tipo, 'error')
  assert.equal(interpretar_envio({ status: 201, cuerpo: { uuid: 'u-1', resultado: 'vip' } }).tipo, 'error')
  assert.equal(interpretar_envio({ status: 201, cuerpo: null }).tipo, 'error')
})

test('interpretar_envio traduce 422 a campos, 429 a limite, la red caída a red y lo demás a error', async () => {
  const { interpretar_envio } = await diagnostico()
  const campos = interpretar_envio({ status: 422, cuerpo: { errores: { whatsapp: ['El WhatsApp no es válido.'] } } })
  assert.equal(campos.tipo, 'campos')
  assert.deepEqual(campos.errores, { whatsapp: ['El WhatsApp no es válido.'] })
  assert.equal(interpretar_envio({ status: 429, cuerpo: { mensaje: 'Probá más tarde.' } }).tipo, 'limite')
  assert.equal(interpretar_envio({ status: 0, motivo: 'red' }).tipo, 'red')
  assert.equal(interpretar_envio({ status: 0, motivo: 'tiempo' }).tipo, 'red')
  assert.equal(interpretar_envio({ status: 500, cuerpo: null }).tipo, 'error')
})

// ---------------------------------------------------------------------------------------
// CA19 · turnos y reserva con Lucas (C2 y C3)
// ---------------------------------------------------------------------------------------

test('interpretar_turnos_reunion: modo calendario reusa la normalización de la agenda y trae la duración', async () => {
  const { interpretar_turnos_reunion } = await diagnostico()
  const r = interpretar_turnos_reunion({ status: 200, cuerpo: { modo: 'calendario', duracion_minutos: 45,
    dias: [{ fecha: '2026-12-10', horarios: [{ hora: '10:00', hasta: '10:45' }, { hora: '10:30', hasta: '11:15' }] }] } }, HOY)
  assert.equal(r.tipo, 'calendario')
  assert.equal(r.duracion_minutos, 45)
  assert.equal(r.dias.length, 1)
  assert.equal(r.dias[0].fecha, '2026-12-10')
  assert.equal(r.dias[0].horarios.length, 2)
  assert.equal(r.dias[0].horarios[0].hora, '10:00')
})

test('interpretar_turnos_reunion: modo franjas, ya reservado, 404 y respuestas rotas', async () => {
  const { interpretar_turnos_reunion } = await diagnostico()
  const franjas = interpretar_turnos_reunion({ status: 200, cuerpo: { modo: 'franjas', dias: [
    { fecha: '2026-12-10', franjas: [{ clave: 'manana', texto: 'Mañana (10 a 13 h)' }, { clave: 'tarde', texto: 'Tarde (14 a 18 h)' }] },
  ] } }, HOY)
  assert.equal(franjas.tipo, 'franjas')
  assert.equal(franjas.dias[0].fecha, '2026-12-10')
  assert.deepEqual(franjas.dias[0].franjas.map(f => f.clave), ['manana', 'tarde'])

  const reservado = interpretar_turnos_reunion({ status: 200, cuerpo: { modo: 'calendario', dias: [],
    reservado: { texto: 'jueves 10/12 a las 10:00', estado: 'agendada', meet_url: 'https://meet.google.com/abc-defg-hij' } } }, HOY)
  assert.equal(reservado.tipo, 'reservado')
  assert.equal(reservado.reservado.texto, 'jueves 10/12 a las 10:00')
  assert.equal(reservado.reservado.estado, 'agendada')

  assert.equal(interpretar_turnos_reunion({ status: 404, cuerpo: { codigo: 'no_disponible' } }, HOY).tipo, 'no_disponible')
  assert.equal(interpretar_turnos_reunion({ status: 200, cuerpo: { modo: 'otro', dias: [] } }, HOY).tipo, 'error')
  assert.equal(interpretar_turnos_reunion({ status: 200, cuerpo: null }, HOY).tipo, 'error')
  assert.equal(interpretar_turnos_reunion({ status: 0, motivo: 'red' }, HOY).tipo, 'error')
})

test('armar_body_reserva: calendario manda inicio; franjas manda dia y franja; nada más que lo del contrato C3', async () => {
  const { armar_body_reserva } = await diagnostico()
  const extras = { fbp: 'fb.1.1700000000.123456', fbc: 'fb.1.1700000000.AbCd', event_source_url: 'https://comerciocity.com/diagnostico', otro: 'x' }
  const calendario = armar_body_reserva({ inicio: '2026-12-10 10:00', resultado: 'calificado' }, extras)
  assert.equal(calendario.inicio, '2026-12-10 10:00')
  assert.equal('dia' in calendario, false)
  assert.equal('franja' in calendario, false)
  const franjas = armar_body_reserva({ dia: '2026-12-10', franja: 'tarde' }, extras)
  assert.equal(franjas.dia, '2026-12-10')
  assert.equal(franjas.franja, 'tarde')
  assert.equal('inicio' in franjas, false)
  const permitidas = ['inicio', 'dia', 'franja', 'fbp', 'fbc', 'event_source_url']
  ;[calendario, franjas].forEach(function (body) {
    Object.keys(body).forEach(function (clave) {
      assert.ok(permitidas.includes(clave), 'Clave fuera del contrato C3: ' + clave)
    })
  })
  assert.equal(calendario.fbp, 'fb.1.1700000000.123456')
  assert.equal(calendario.event_source_url, 'https://comerciocity.com/diagnostico')
  const sin_extras = armar_body_reserva({ dia: '2026-12-11', franja: 'manana' }, { fbp: 'basura' })
  assert.deepEqual(sin_extras, { dia: '2026-12-11', franja: 'manana' })
})

test('interpretar_reserva_reunion: el 201 agendada trae turno, Meet y solo el Schedule con id válido', async () => {
  const { interpretar_reserva_reunion } = await diagnostico()
  const r = interpretar_reserva_reunion({ status: 201, cuerpo: {
    estado: 'agendada', turno: { texto: 'jueves 10/12 a las 10:00' }, meet_url: 'https://meet.google.com/abc-defg-hij',
    meta_eventos: [{ nombre: 'Schedule', event_id: 'cc-lead-12-web-schedule' }, { nombre: 'Lead', event_id: 'cc-lead-12-web-lead' },
      { nombre: 'Schedule', event_id: 'inválido!' }],
  } }, HOY)
  assert.equal(r.tipo, 'reservada')
  assert.equal(r.estado, 'agendada')
  assert.equal(r.texto_turno, 'jueves 10/12 a las 10:00')
  assert.equal(r.meet_url, 'https://meet.google.com/abc-defg-hij')
  assert.deepEqual(r.meta_eventos, [{ nombre: 'Schedule', event_id: 'cc-lead-12-web-schedule' }])
})

test('interpretar_reserva_reunion: a_coordinar sin Meet, y un meet_url que no es http(s) se descarta', async () => {
  const { interpretar_reserva_reunion } = await diagnostico()
  const coordinar = interpretar_reserva_reunion({ status: 201, cuerpo: { estado: 'a_coordinar', turno: { texto: 'jueves 10/12 por la tarde' },
    meet_url: null, meta_eventos: [] } }, HOY)
  assert.equal(coordinar.tipo, 'reservada')
  assert.equal(coordinar.estado, 'a_coordinar')
  assert.equal(coordinar.meet_url, null)
  assert.deepEqual(coordinar.meta_eventos, [])
  const raro = interpretar_reserva_reunion({ status: 201, cuerpo: { estado: 'agendada', turno: { texto: 'x' }, meet_url: 'javascript:alert(1)' } }, HOY)
  assert.equal(raro.meet_url, null)
})

test('interpretar_reserva_reunion: 409 turno_tomado trae los turnos frescos; ya_reservado, 404, 429 y red', async () => {
  const { interpretar_reserva_reunion } = await diagnostico()
  const tomado = interpretar_reserva_reunion({ status: 409, cuerpo: { codigo: 'turno_tomado', turnos: {
    modo: 'calendario', duracion_minutos: 45, dias: [{ fecha: '2026-12-11', horarios: [{ hora: '11:00', hasta: '11:45' }] }] } } }, HOY)
  assert.equal(tomado.tipo, 'turno_tomado')
  assert.ok(tomado.turnos, 'Trae los turnos para refrescar el selector sin otro pedido')
  assert.equal(interpretar_reserva_reunion({ status: 409, cuerpo: { codigo: 'ya_reservado', reservado: { texto: 'x', estado: 'agendada' } } }, HOY).tipo, 'ya_reservado')
  assert.equal(interpretar_reserva_reunion({ status: 404, cuerpo: { codigo: 'no_disponible' } }, HOY).tipo, 'no_disponible')
  assert.equal(interpretar_reserva_reunion({ status: 429, cuerpo: null }, HOY).tipo, 'limite')
  assert.equal(interpretar_reserva_reunion({ status: 0, motivo: 'tiempo' }, HOY).tipo, 'red')
  assert.equal(interpretar_reserva_reunion({ status: 500, cuerpo: null }, HOY).tipo, 'error')
})

// ---------------------------------------------------------------------------------------
// CA19 · teclado, recomendación y precio
// ---------------------------------------------------------------------------------------

test('tecla_a_opcion: la letra elige (mayúscula o minúscula) y fuera de rango o de una letra es null', async () => {
  const { tecla_a_opcion } = await diagnostico()
  assert.equal(tecla_a_opcion('a', 4), 0)
  assert.equal(tecla_a_opcion('b', 4), 1)
  assert.equal(tecla_a_opcion('B', 4), 1)
  assert.equal(tecla_a_opcion('d', 4), 3)
  assert.equal(tecla_a_opcion('E', 4), null)
  assert.equal(tecla_a_opcion('f', 6), 5)
  assert.equal(tecla_a_opcion('f', 5), null)
  assert.equal(tecla_a_opcion('Enter', 4), null)
  assert.equal(tecla_a_opcion('ab', 4), null)
  assert.equal(tecla_a_opcion('', 4), null)
  assert.equal(tecla_a_opcion('1', 4), null)
  assert.equal(tecla_a_opcion(undefined, 4), null)
})

test('recomendacion_para: stock + la línea de Excel; «otro» no suma línea; cada problema tiene su tema', async () => {
  const { recomendacion_para } = await diagnostico()
  const r = recomendacion_para({ problema: 'stock', organizacion: 'excel' })
  assert.equal(r.titular, 'Lo primero que te conviene ordenar: el stock')
  assert.equal(r.parrafos.length, 2)
  assert.match(r.parrafos[0], /Cargá tus artículos con el stock real y que cada venta y cada compra lo muevan solas/)
  assert.match(r.parrafos[1], /Como usás Excel, el primer paso es importar esas planillas: no arrancás de cero\./)

  const sin_linea = recomendacion_para({ problema: 'plata', organizacion: 'otro' })
  assert.equal(sin_linea.titular, 'Lo primero que te conviene ordenar: la plata')
  assert.equal(sin_linea.parrafos.length, 1)

  const temas = { stock: 'el stock', plata: 'la plata', automatizar: 'las tareas que repetís', informacion: 'la información',
    facturacion: 'la facturación', vender_online: 'el catálogo para vender online' }
  Object.keys(temas).forEach(function (problema) {
    assert.equal(recomendacion_para({ problema: problema, organizacion: 'papel' }).titular, 'Lo primero que te conviene ordenar: ' + temas[problema])
  })
  assert.match(recomendacion_para({ problema: 'facturacion', organizacion: 'sistema_limitado' }).parrafos[1], /ya no te deja crecer/)
  assert.match(recomendacion_para({ problema: 'facturacion', organizacion: 'sistema_conforme' }).parrafos[1], /compará punto por punto/)
  assert.match(recomendacion_para({ problema: 'facturacion', organizacion: 'papel' }).parrafos[1], /trabajás en papel/)
})

test('leer_para_arrancar_usd: respaldo 400 si no hay dato o no sirve; usa el del admin si es un número > 0', async () => {
  const { leer_para_arrancar_usd } = await diagnostico()
  assert.equal(leer_para_arrancar_usd(null), 400)
  assert.equal(leer_para_arrancar_usd(undefined), 400)
  assert.equal(leer_para_arrancar_usd({}), 400)
  assert.equal(leer_para_arrancar_usd({ implementaciones: {} }), 400)
  assert.equal(leer_para_arrancar_usd({ implementaciones: { para_arrancar_usd: null } }), 400)
  assert.equal(leer_para_arrancar_usd({ implementaciones: { para_arrancar_usd: 0 } }), 400)
  assert.equal(leer_para_arrancar_usd({ implementaciones: { para_arrancar_usd: -5 } }), 400)
  assert.equal(leer_para_arrancar_usd({ implementaciones: { para_arrancar_usd: '450' } }), 400)
  assert.equal(leer_para_arrancar_usd({ implementaciones: { para_arrancar_usd: 450 } }), 450)
})

// ---------------------------------------------------------------------------------------
// CA19 · los slugs de datos.js SON el contrato con el admin
// ---------------------------------------------------------------------------------------

const CATALOGO = {
  tipo_negocio: ['distribuidora', 'ferreteria', 'supermercado', 'autopartes', 'otro'],
  personas: ['solo_yo', 'de_2_a_3', 'de_4_a_10', 'mas_de_10'],
  organizacion: ['excel', 'sistema_limitado', 'sistema_conforme', 'papel', 'otro'],
  plazo: ['este_mes', 'uno_a_dos_meses', 'sin_fecha'],
  presupuesto: ['si', 'ver_que_incluye', 'mas_barato'],
  problema: ['stock', 'plata', 'automatizar', 'informacion', 'facturacion', 'vender_online'],
}

test('datos.js: las 6 preguntas, en orden, con exactamente los slugs del catálogo del admin', async () => {
  const { PREGUNTAS, PARA_ARRANCAR_USD_RESPALDO } = await datos()
  assert.equal(PARA_ARRANCAR_USD_RESPALDO, 400)
  assert.deepEqual(PREGUNTAS.map(p => p.clave), Object.keys(CATALOGO))
  PREGUNTAS.forEach(function (pregunta) {
    assert.deepEqual(pregunta.opciones.map(o => o.valor), CATALOGO[pregunta.clave], 'Slugs de ' + pregunta.clave)
    assert.ok(pregunta.texto && pregunta.texto.length > 5, 'Texto de ' + pregunta.clave)
    pregunta.opciones.forEach(function (opcion) {
      assert.ok(opcion.texto && opcion.texto.trim(), 'Texto de la opción ' + opcion.valor)
    })
  })
})

test('PREGUNTAS_CLAVES de diagnostico.js coincide con las claves de datos.js y con el catálogo', async () => {
  const { PREGUNTAS_CLAVES } = await diagnostico()
  const { PREGUNTAS } = await datos()
  assert.deepEqual(PREGUNTAS_CLAVES, Object.keys(CATALOGO))
  assert.deepEqual(PREGUNTAS_CLAVES, PREGUNTAS.map(p => p.clave))
})
