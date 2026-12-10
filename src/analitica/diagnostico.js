/**
 * El diagnóstico de `/diagnostico` (misión `formulario-calificacion-leads`): todo lo que se puede
 * decidir sin DOM ni Vue. Las pantallas (`components/diagnostico/`) son la cara; acá viven la cuenta,
 * el body que viaja al admin y la interpretación de cada respuesta del contrato (C1-C4 del plan).
 *
 * 🔴 La clasificación NO existe en el front: el admin recibe las seis respuestas, calcula si el lead
 * es calificado / tibio / descalificado y lo devuelve. Esta web sólo lo muestra. Por eso el body nunca
 * lleva `resultado`: el admin responde 422 ante cualquier clave que no esté en su lista blanca.
 *
 * 🔴 Sin `import.meta.env` a propósito: este módulo se importa tal cual desde `tests/diagnostico.test.js`
 * con `node --test`, que no pasa por Vite. Las URLs llegan por parámetro desde `config.js`.
 */

import { etiqueta_dia, leer_cookie_meta, normalizar_dias, normalizar_whatsapp, url_de_origen } from './agenda-demo'
import { limpiar_atribucion, obtener_atribucion } from './atribucion-whatsapp'
import { LINEAS_DE_ORGANIZACION, PARA_ARRANCAR_USD_RESPALDO, PREGUNTAS, RECOMENDACIONES } from '../components/diagnostico/datos'

/** Las claves de las seis respuestas, en orden. Es la lista blanca de `respuestas` en C1. */
export const PREGUNTAS_CLAVES = PREGUNTAS.map(function (pregunta) { return pregunta.clave })

/** Versión del cuestionario que se manda al admin (para comparar si algún día cambian las preguntas). */
export const VERSION_CUESTIONARIO = 'v1'

/** Los tres resultados que puede devolver el admin. */
export const RESULTADOS = ['calificado', 'tibio', 'descalificado']

/** Dónde se guardan los datos de contacto para precargar el alta de la prueba (sólo esta pestaña). */
export const CLAVE_CONTACTO_PRUEBA = 'cc_diagnostico_contacto'

/** Formato de las cookies `_fbp` / `_fbc` que acepta el admin. */
const RE_COOKIE_META = /^fb\.\d\.\d+\.[A-Za-z0-9_\-.]+$/
/** Un `event_id` de Meta válido: el mismo criterio que `meta-pixel.js`. */
const RE_EVENT_ID = /^[A-Za-z0-9_\-.:]{1,120}$/
const RE_FECHA = /^\d{4}-\d{2}-\d{2}$/
const RE_INICIO = /^\d{4}-\d{2}-\d{2} ([01]\d|2[0-3]):[0-5]\d$/
/** Las franjas del modo sin calendario: las dos que acepta C3. */
const FRANJAS = ['manana', 'tarde']

// ---------------------------------------------------------------------------------------
// Precio
// ---------------------------------------------------------------------------------------

/**
 * El «para arrancar» en dólares que muestra la pregunta del presupuesto. Si el admin no lo informa
 * (un admin anterior a esta misión, un 0, un texto) se usa el respaldo, que coincide con su default.
 *
 * @param {*} contrato El JSON de `GET landing/precios`.
 * @returns {number}
 */
export function leer_para_arrancar_usd(contrato) {
  const implementaciones = contrato && typeof contrato === 'object' ? contrato.implementaciones : null
  const valor = implementaciones && typeof implementaciones === 'object' ? implementaciones.para_arrancar_usd : null
  return typeof valor === 'number' && isFinite(valor) && valor > 0 ? valor : PARA_ARRANCAR_USD_RESPALDO
}

// ---------------------------------------------------------------------------------------
// Teclado
// ---------------------------------------------------------------------------------------

/**
 * La opción que elige una tecla: A → 0, B → 1… (mayúscula o minúscula). Cualquier otra cosa, o una
 * letra más allá de la cantidad de opciones, no elige nada.
 *
 * @param {*} tecla `event.key`.
 * @param {number} cantidad Cuántas opciones tiene la pregunta.
 * @returns {number|null} El índice, o null.
 */
export function tecla_a_opcion(tecla, cantidad) {
  if (typeof tecla !== 'string' || !/^[a-zA-Z]$/.test(tecla)) {
    return null
  }
  const indice = tecla.toLowerCase().charCodeAt(0) - 97
  return indice < cantidad ? indice : null
}

/**
 * Aplica una elección al estado de las respuestas SÓLO si viene de la pregunta del paso actual.
 *
 * Con la transición «out-in» la pregunta saliente sigue montada unos ms con sus botones y su teclado:
 * si guardáramos con la clave de la pregunta del paso (la nueva), una elección tardía de la vieja
 * quedaría en la casilla equivocada y el admin respondería 422. Por eso cada elección viaja con la clave
 * de la pregunta que la emitió y acá se compara contra la del paso. No muta lo recibido.
 *
 * @param {object} respuestas Lo respondido hasta ahora: `{clave: slug}`.
 * @param {number} paso El paso actual (0 a 5 son preguntas, 6 es el contacto).
 * @param {{clave: string, valor: string}|null} eleccion Lo que emitió la pregunta.
 * @returns {{aceptada: boolean, respuestas: object}} `respuestas` es una copia (con la elección si se aceptó).
 */
export function aplicar_eleccion(respuestas, paso, eleccion) {
  const actuales = Object.assign({}, respuestas || {})
  const clave_del_paso = PREGUNTAS_CLAVES[paso]
  if (!eleccion || typeof eleccion.valor !== 'string' || eleccion.valor === '' ||
      !clave_del_paso || eleccion.clave !== clave_del_paso) {
    return { aceptada: false, respuestas: actuales }
  }
  actuales[clave_del_paso] = eleccion.valor
  return { aceptada: true, respuestas: actuales }
}

/**
 * A qué opción va el foco con una flecha. Al entrar a la pregunta el foco está en el título (no en una
 * opción): la primera flecha tiene que caer en la opción de partida (la elegida o la A) y no saltarla.
 *
 * @param {{indice: number, hay_foco: boolean, cantidad: number, tecla: string}} datos
 *   `indice` es la opción de partida o en foco; `hay_foco` si el foco ya está en una opción.
 * @returns {number|null} El índice destino, o null si la tecla no es una flecha.
 */
export function siguiente_foco(datos) {
  const { indice, hay_foco, cantidad, tecla } = datos
  const adelante = tecla === 'ArrowDown' || tecla === 'ArrowRight'
  const atras = tecla === 'ArrowUp' || tecla === 'ArrowLeft'
  if (!adelante && !atras) {
    return null
  }
  if (!hay_foco) {
    return indice
  }
  return (indice + (adelante ? 1 : -1) + cantidad) % cantidad
}

// ---------------------------------------------------------------------------------------
// Recomendación
// ---------------------------------------------------------------------------------------

/**
 * Lo que se le devuelve a quien completa: qué le conviene ordenar primero, según su problema principal
 * y cómo se organiza hoy. Es lo mismo para los tres resultados (también el descalificado se va con algo útil).
 *
 * @param {{problema?: string, organizacion?: string}} respuestas
 * @returns {{titular: string, parrafos: string[]}}
 */
export function recomendacion_para(respuestas) {
  const r = respuestas || {}
  const base = RECOMENDACIONES[r.problema]
  const parrafos = []
  if (base) {
    parrafos.push(base.texto)
  }
  if (LINEAS_DE_ORGANIZACION[r.organizacion]) {
    parrafos.push(LINEAS_DE_ORGANIZACION[r.organizacion])
  }
  return {
    titular: 'Lo primero que te conviene ordenar: ' + (base ? base.tema : 'lo que más te quita tiempo'),
    parrafos: parrafos,
  }
}

// ---------------------------------------------------------------------------------------
// El envío (C1)
// ---------------------------------------------------------------------------------------

/**
 * Un texto de una línea: sin espacios de más.
 *
 * @param {*} texto
 * @returns {string}
 */
function limpiar_texto(texto) {
  return String(texto === undefined || texto === null ? '' : texto).trim().replace(/\s+/g, ' ')
}

/**
 * El body del `POST landing/diagnostico` con EXACTAMENTE las claves de C1 (el admin responde 422 ante
 * cualquier otra, arriba o dentro de `respuestas`/`atribucion`). Lo opcional vacío no viaja.
 *
 * @param {object} respuestas Las seis respuestas (`{clave: slug}`); lo que no sea de las seis claves se descarta.
 * @param {{nombre: string, negocio: string, whatsapp: string, email?: string, sitio_web?: string}} contacto
 * @param {{atribucion?: object, fbp?: string|null, fbc?: string|null, event_source_url?: string|null,
 *   abierto_hace_ms?: number}} [extras]
 * @returns {object}
 */
export function armar_body_diagnostico(respuestas, contacto, extras) {
  const r = respuestas || {}
  const c = contacto || {}
  const e = extras || {}

  /* Sólo las seis claves del catálogo: una clave de más (p. ej. `resultado`) es un 422. */
  const respuestas_limpias = {}
  PREGUNTAS_CLAVES.forEach(function (clave) {
    if (typeof r[clave] === 'string') {
      respuestas_limpias[clave] = r[clave]
    }
  })

  const normalizado = normalizar_whatsapp(c.whatsapp)
  const body = {
    respuestas: respuestas_limpias,
    nombre: limpiar_texto(c.nombre),
    negocio: limpiar_texto(c.negocio),
    /* Ya con el +549: el admin lo vuelve a normalizar, pero así no depende de adivinar el 15 igual que acá. */
    whatsapp: normalizado ? '+549' + normalizado : String(c.whatsapp || '').trim(),
    sitio_web: String(c.sitio_web || ''),
    abierto_hace_ms: Math.max(0, Math.round(Number(e.abierto_hace_ms) || 0)),
    version: VERSION_CUESTIONARIO,
  }

  const email = String(c.email || '').trim()
  if (email) {
    body.email = email
  }

  /* La atribución pasa otra vez por la lista blanca de la landing (la misma del admin). */
  const atribucion = limpiar_atribucion(e.atribucion && typeof e.atribucion === 'object' ? e.atribucion : {})
  if (Object.keys(atribucion).length) {
    body.atribucion = atribucion
  }

  ;['fbp', 'fbc'].forEach(function (clave) {
    if (typeof e[clave] === 'string' && RE_COOKIE_META.test(e[clave]) && e[clave].length <= 255) {
      body[clave] = e[clave]
    }
  })
  if (typeof e.event_source_url === 'string' && e.event_source_url) {
    body.event_source_url = e.event_source_url
  }
  return body
}

/**
 * Los eventos de Meta que trajo el admin, sólo del nombre pedido y con un `event_id` válido. Sin id
 * no se manda nada: un evento sin id contaría doble contra la API de Conversiones.
 *
 * @param {*} lista `meta_eventos` del 201.
 * @param {string} nombre 'Lead' (envío) o 'Schedule' (reserva).
 * @returns {Array<{nombre: string, event_id: string}>}
 */
function eventos_de(lista, nombre) {
  const resultado = []
  ;(Array.isArray(lista) ? lista : []).forEach(function (evento) {
    if (evento && evento.nombre === nombre && typeof evento.event_id === 'string' && RE_EVENT_ID.test(evento.event_id)) {
      resultado.push({ nombre: nombre, event_id: evento.event_id })
    }
  })
  return resultado
}

/**
 * La respuesta del envío (C1) a lo que necesita la pantalla.
 *
 * @param {{status: number, cuerpo?: *, motivo?: string}} res Lo que devuelve `pedir_json`.
 * @returns {{tipo: 'enviado', uuid: string, resultado: string, meta_eventos: Array, ensayo: boolean}
 *   | {tipo: 'campos', errores: object} | {tipo: 'limite'} | {tipo: 'red'} | {tipo: 'error'}}
 */
export function interpretar_envio(res) {
  const status = res ? res.status : 0
  const cuerpo = res ? res.cuerpo : null
  if (status === 0) {
    return { tipo: 'red' }
  }
  if (status === 201) {
    if (cuerpo && typeof cuerpo === 'object' && typeof cuerpo.uuid === 'string' && cuerpo.uuid &&
        RESULTADOS.indexOf(cuerpo.resultado) !== -1) {
      return {
        tipo: 'enviado',
        uuid: cuerpo.uuid,
        resultado: cuerpo.resultado,
        meta_eventos: eventos_de(cuerpo.meta_eventos, 'Lead'),
        ensayo: cuerpo.ensayo === true,
      }
    }
    return { tipo: 'error' }
  }
  if (status === 422) {
    const errores = cuerpo && typeof cuerpo.errores === 'object' && cuerpo.errores ? cuerpo.errores : {}
    return { tipo: 'campos', errores: errores }
  }
  if (status === 429) {
    return { tipo: 'limite' }
  }
  return { tipo: 'error' }
}

/**
 * Qué eventos del bus emite la página tras interpretar la respuesta del envío (función pura).
 *
 *  - `calificado`: `diagnostico_completo` (→ SubmitApplication) y después `diagnostico_calificado` (→ Lead
 *    con el id del admin).
 *  - `tibio`: sólo `diagnostico_completo`.
 *  - `descalificado`, un ensayo o cualquier respuesta que no sea un envío: nada.
 *
 * @param {{tipo: string, uuid?: string, resultado?: string, meta_eventos?: Array, ensayo?: boolean}|null} r
 *   Salida de `interpretar_envio`.
 * @returns {Array<{nombre: string, payload: object}>} Los eventos a emitir, en orden.
 */
export function eventos_del_envio(r) {
  if (!r || r.tipo !== 'enviado' || r.ensayo === true) {
    return []
  }
  const eventos = []
  if (r.resultado === 'calificado' || r.resultado === 'tibio') {
    eventos.push({ nombre: 'diagnostico_completo', payload: { uuid: r.uuid, resultado: r.resultado } })
  }
  if (r.resultado === 'calificado') {
    eventos.push({ nombre: 'diagnostico_calificado', payload: { meta_eventos: r.meta_eventos } })
  }
  return eventos
}

// ---------------------------------------------------------------------------------------
// Turnos y reserva con Lucas (C2 y C3)
// ---------------------------------------------------------------------------------------

/**
 * La reunión ya reservada que informa el admin (`reservado`), o null si no tiene la forma del contrato.
 *
 * @param {*} reservado
 * @returns {{texto: string, estado: string, meet_url: string|null}|null}
 */
function leer_reservado(reservado) {
  if (!reservado || typeof reservado !== 'object' || typeof reservado.texto !== 'string' || !reservado.texto) {
    return null
  }
  return {
    texto: reservado.texto,
    estado: reservado.estado === 'a_coordinar' ? 'a_coordinar' : 'agendada',
    meet_url: meet_seguro(reservado.meet_url),
  }
}

/**
 * El link de la videollamada sólo si es http(s): nunca se pinta un `javascript:` que mande el servidor.
 *
 * @param {*} url
 * @returns {string|null}
 */
function meet_seguro(url) {
  return typeof url === 'string' && /^https?:\/\/[^\s]+$/i.test(url) ? url : null
}

/**
 * La etiqueta del chip de día en el modo franjas. Acá «Mañana» también es una franja (10 a 13 h),
 * así que el día de mañana se rotula sólo con su fecha («Jue 10/12») para no confundir.
 *
 * @param {string} fecha `YYYY-MM-DD`
 * @param {string} hoy `YYYY-MM-DD` en la zona de la agenda.
 * @returns {{titulo: string, detalle: string, accesible: string}}
 */
function etiqueta_dia_franjas(fecha, hoy) {
  const etiqueta = etiqueta_dia(fecha, hoy)
  if (etiqueta.titulo !== 'Mañana') {
    return etiqueta
  }
  return { titulo: etiqueta.detalle, detalle: '', accesible: etiqueta.accesible.replace(/^Mañana, /, '') }
}

/**
 * Los días del modo franjas (sin calendario conectado): por cada día sus franjas válidas (mañana / tarde).
 *
 * @param {*} dias
 * @param {string} hoy `YYYY-MM-DD` en la zona de la agenda.
 * @returns {Array<{fecha: string, titulo: string, detalle: string, accesible: string, franjas: Array<{clave: string, texto: string}>}>}
 */
function normalizar_dias_franjas(dias, hoy) {
  const vistos = {}
  const resultado = []
  ;(Array.isArray(dias) ? dias : []).forEach(function (dia) {
    if (!dia || typeof dia !== 'object' || !RE_FECHA.test(dia.fecha || '') || vistos[dia.fecha]) {
      return
    }
    const franjas = (Array.isArray(dia.franjas) ? dia.franjas : []).filter(function (franja) {
      return franja && FRANJAS.indexOf(franja.clave) !== -1 && typeof franja.texto === 'string' && franja.texto
    }).map(function (franja) {
      return { clave: franja.clave, texto: franja.texto }
    })
    if (!franjas.length) {
      return
    }
    vistos[dia.fecha] = true
    resultado.push(Object.assign({ fecha: dia.fecha, franjas: franjas }, etiqueta_dia_franjas(dia.fecha, hoy)))
  })
  return resultado.sort(function (a, b) { return a.fecha < b.fecha ? -1 : 1 })
}

/**
 * La respuesta de `GET landing/diagnostico/{uuid}/turnos` (C2).
 *
 * @param {{status: number, cuerpo?: *}} res
 * @param {string} hoy `YYYY-MM-DD` en la zona de la agenda.
 * @returns {{tipo: 'calendario', dias: Array, duracion_minutos: number|null}
 *   | {tipo: 'franjas', dias: Array} | {tipo: 'reservado', reservado: object}
 *   | {tipo: 'no_disponible'} | {tipo: 'error'}}
 */
export function interpretar_turnos_reunion(res, hoy) {
  const status = res ? res.status : 0
  const cuerpo = res ? res.cuerpo : null
  if (status === 404) {
    return { tipo: 'no_disponible' }
  }
  if (status !== 200 || !cuerpo || typeof cuerpo !== 'object') {
    return { tipo: 'error' }
  }
  const reservado = leer_reservado(cuerpo.reservado)
  if (reservado) {
    return { tipo: 'reservado', reservado: reservado }
  }
  if (cuerpo.modo === 'calendario') {
    return {
      tipo: 'calendario',
      dias: normalizar_dias(cuerpo.dias, hoy),
      duracion_minutos: typeof cuerpo.duracion_minutos === 'number' && cuerpo.duracion_minutos > 0 ? cuerpo.duracion_minutos : null,
    }
  }
  if (cuerpo.modo === 'franjas') {
    return { tipo: 'franjas', dias: normalizar_dias_franjas(cuerpo.dias, hoy) }
  }
  return { tipo: 'error' }
}

/**
 * Las cookies de Meta (`fbp`/`fbc`) que acepta el admin, sólo si tienen el formato correcto.
 *
 * @param {object} extras
 * @returns {object} Un objeto con las claves que pasaron (puede quedar vacío).
 */
function cookies_validas(extras) {
  const salida = {}
  ;['fbp', 'fbc'].forEach(function (clave) {
    if (typeof extras[clave] === 'string' && RE_COOKIE_META.test(extras[clave]) && extras[clave].length <= 255) {
      salida[clave] = extras[clave]
    }
  })
  return salida
}

/**
 * El body del `POST landing/diagnostico/{uuid}/reserva` (C3): `{inicio}` en modo calendario o
 * `{dia, franja}` en modo franjas, más las cookies de Meta y la URL de origen. Nada más: el admin
 * tiene lista blanca estricta.
 *
 * @param {{inicio?: string, dia?: string, franja?: string}} eleccion Lo que eligió el visitante.
 * @param {{fbp?: string|null, fbc?: string|null, event_source_url?: string|null}} [extras]
 * @returns {object}
 */
export function armar_body_reserva(eleccion, extras) {
  const el = eleccion || {}
  const e = extras || {}
  const body = {}
  if (typeof el.inicio === 'string' && RE_INICIO.test(el.inicio)) {
    body.inicio = el.inicio
  } else {
    if (typeof el.dia === 'string' && RE_FECHA.test(el.dia)) {
      body.dia = el.dia
    }
    if (FRANJAS.indexOf(el.franja) !== -1) {
      body.franja = el.franja
    }
  }
  Object.assign(body, cookies_validas(e))
  if (typeof e.event_source_url === 'string' && e.event_source_url) {
    body.event_source_url = e.event_source_url
  }
  return body
}

/**
 * La respuesta de la reserva (C3).
 *
 * @param {{status: number, cuerpo?: *}} res
 * @param {string} hoy `YYYY-MM-DD` en la zona de la agenda.
 * @returns {object} `{tipo: 'reservada', estado, texto_turno, meet_url, meta_eventos}` | `{tipo: 'turno_tomado', turnos}`
 *   | `{tipo: 'ya_reservado', reservado}` | `{tipo: 'no_disponible'}` | `{tipo: 'limite'}` | `{tipo: 'red'}` | `{tipo: 'error'}`
 */
export function interpretar_reserva_reunion(res, hoy) {
  const status = res ? res.status : 0
  const cuerpo = res ? res.cuerpo : null
  if (status === 0) {
    return { tipo: 'red' }
  }
  if (status === 201) {
    if (cuerpo && typeof cuerpo === 'object' && (cuerpo.estado === 'agendada' || cuerpo.estado === 'a_coordinar') &&
        cuerpo.turno && typeof cuerpo.turno.texto === 'string' && cuerpo.turno.texto) {
      return {
        tipo: 'reservada',
        estado: cuerpo.estado,
        texto_turno: cuerpo.turno.texto,
        meet_url: meet_seguro(cuerpo.meet_url),
        meta_eventos: eventos_de(cuerpo.meta_eventos, 'Schedule'),
      }
    }
    return { tipo: 'error' }
  }
  if (status === 409 && cuerpo && typeof cuerpo === 'object') {
    if (cuerpo.codigo === 'turno_tomado') {
      /* Los turnos frescos vienen en el mismo 409: el selector se refresca sin otro pedido. */
      return { tipo: 'turno_tomado', turnos: interpretar_turnos_reunion({ status: 200, cuerpo: cuerpo.turnos }, hoy) }
    }
    if (cuerpo.codigo === 'ya_reservado') {
      return { tipo: 'ya_reservado', reservado: leer_reservado(cuerpo.reservado) }
    }
  }
  if (status === 404) {
    return { tipo: 'no_disponible' }
  }
  if (status === 429) {
    return { tipo: 'limite' }
  }
  return { tipo: 'error' }
}

// ---------------------------------------------------------------------------------------
// Navegador: cookies de Meta, URL de origen y contacto para la prueba
// ---------------------------------------------------------------------------------------

/**
 * Lo que el navegador aporta a los dos pedidos (envío y reserva): la atribución de la campaña, las
 * cookies del píxel y la URL de origen. Fuera del navegador devuelve un objeto vacío.
 *
 * @returns {{atribucion?: object, fbp?: string|null, fbc?: string|null, event_source_url?: string|null}}
 */
export function leer_extras_del_navegador() {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return {}
  }
  let cookies = ''
  try {
    cookies = document.cookie
  } catch (_) { /* Cookies bloqueadas: los campos de Meta simplemente no viajan. */ }
  return {
    atribucion: obtener_atribucion(),
    fbp: leer_cookie_meta(cookies, '_fbp'),
    fbc: leer_cookie_meta(cookies, '_fbc'),
    event_source_url: url_de_origen(window.location),
  }
}

/**
 * Deja el contacto en el `sessionStorage` de esta pestaña para que el alta de la prueba gratuita (`/prueba`)
 * lo precargue (lo lee y borra `Prueba.vue`). Nunca tira: con el almacenamiento bloqueado no pasa nada.
 *
 * @param {{nombre?: string, negocio?: string, whatsapp?: string, email?: string}} contacto
 * @returns {boolean} true si quedó guardado.
 */
export function guardar_contacto_para_la_prueba(contacto) {
  const c = contacto || {}
  try {
    window.sessionStorage.setItem(CLAVE_CONTACTO_PRUEBA, JSON.stringify({
      nombre: limpiar_texto(c.nombre),
      negocio: limpiar_texto(c.negocio),
      whatsapp: String(c.whatsapp || '').trim(),
      email: String(c.email || '').trim(),
    }))
    return true
  } catch (_) {
    return false
  }
}
