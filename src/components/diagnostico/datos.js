/**
 * Los datos fijos del diagnóstico de `/diagnostico` (misión `formulario-calificacion-leads`).
 *
 * 🔴 Los `valor` de cada opción SON el contrato con el admin (C1 del plan): el admin tiene una lista
 * blanca estricta con exactamente estos slugs y responde 422 ante cualquier otro. Si se cambia uno acá
 * hay que cambiarlo en `CuestionarioCatalogo` del admin-api en el mismo release. El texto sí se puede
 * pulir libremente: al admin nunca viaja.
 *
 * La clasificación (calificado / tibio / descalificado) NO existe en esta web: la calcula el admin,
 * para que nadie pueda falsear el resultado desde el navegador.
 *
 * Sin imports a propósito: lo cargan los tests con `node --test`, que no pasa por Vite.
 */

/**
 * Lo que dice la pregunta del precio si el admin no contesta a tiempo (`GET landing/precios` →
 * `implementaciones.para_arrancar_usd`). Es el valor por defecto del admin.
 */
export const PARA_ARRANCAR_USD_RESPALDO = 400

/** Marca que se reemplaza por el monto en USD dentro del texto de la pregunta del presupuesto. */
export const MARCA_MONTO = '{monto}'

/**
 * Las seis preguntas, en el orden en que se muestran. La séptima pantalla (contacto) no es una pregunta.
 *
 * @type {Array<{clave: string, texto: string, ayuda?: string, opciones: Array<{valor: string, texto: string}>}>}
 */
export const PREGUNTAS = [
  {
    clave: 'tipo_negocio',
    texto: '¿Qué tipo de negocio tenés?',
    opciones: [
      { valor: 'distribuidora', texto: 'Distribuidora / mayorista' },
      { valor: 'ferreteria', texto: 'Ferretería' },
      { valor: 'supermercado', texto: 'Supermercado' },
      { valor: 'autopartes', texto: 'Autopartes / repuestos' },
      { valor: 'otro', texto: 'Otro' },
    ],
  },
  {
    clave: 'personas',
    texto: '¿Cuántas personas trabajan en el negocio, contándote a vos?',
    opciones: [
      { valor: 'solo_yo', texto: 'Solo yo' },
      { valor: 'de_2_a_3', texto: '2 a 3' },
      { valor: 'de_4_a_10', texto: '4 a 10' },
      { valor: 'mas_de_10', texto: 'Más de 10' },
    ],
  },
  {
    clave: 'organizacion',
    texto: '¿Cómo te estás organizando hoy?',
    opciones: [
      { valor: 'excel', texto: 'Uso archivos de Excel' },
      { valor: 'sistema_limitado', texto: 'Tengo un sistema que ya no me permite crecer' },
      { valor: 'sistema_conforme', texto: 'Tengo un sistema con el que estoy conforme, pero quiero ver alternativas' },
      { valor: 'papel', texto: 'Papel y lápiz' },
      { valor: 'otro', texto: 'Otro' },
    ],
  },
  {
    clave: 'plazo',
    texto: '¿Para cuándo querés tenerlo funcionando?',
    opciones: [
      { valor: 'este_mes', texto: 'Este mes' },
      { valor: 'uno_a_dos_meses', texto: 'En 1 o 2 meses' },
      { valor: 'sin_fecha', texto: 'Sin fecha, estoy mirando' },
    ],
  },
  {
    clave: 'presupuesto',
    /* El monto lo completa `texto_de_pregunta` con el que informa el admin. */
    texto: 'La puesta en marcha arranca en USD ' + MARCA_MONTO + ' más una mensualidad. ¿Está dentro de lo que pensás invertir?',
    opciones: [
      { valor: 'si', texto: 'Sí' },
      { valor: 'ver_que_incluye', texto: 'Necesito ver qué incluye' },
      { valor: 'mas_barato', texto: 'No, busco algo más barato' },
    ],
  },
  {
    clave: 'problema',
    texto: '¿Cuál es tu principal problema hoy?',
    opciones: [
      { valor: 'stock', texto: 'Control de stock' },
      { valor: 'plata', texto: 'Control de la plata (pagos, gastos, cobros)' },
      { valor: 'automatizar', texto: 'Automatizar procesos para ahorrar tiempo' },
      { valor: 'informacion', texto: 'Tener toda la información en un solo lugar' },
      { valor: 'facturacion', texto: 'Facturación electrónica' },
      { valor: 'vender_online', texto: 'Vender online' },
    ],
  },
]

/**
 * El texto de una pregunta listo para mostrar: reemplaza la marca del monto por el valor vigente.
 *
 * @param {{texto: string}} pregunta Una entrada de `PREGUNTAS`.
 * @param {number} monto_usd El «para arrancar» en dólares (ver `leer_para_arrancar_usd`).
 * @returns {string}
 */
export function texto_de_pregunta(pregunta, monto_usd) {
  return String(pregunta.texto).split(MARCA_MONTO).join(String(monto_usd))
}

/**
 * Qué se ordena primero según el problema principal: el tema va en el titular y el texto
 * es la recomendación. Los textos son los del plan de la misión; el sentido no se cambia.
 *
 * @type {Object<string, {tema: string, texto: string}>}
 */
export const RECOMENDACIONES = {
  stock: {
    tema: 'el stock',
    texto: 'Cargá tus artículos con el stock real y que cada venta y cada compra lo muevan solas. Así sabés qué reponer sin contar a mano.',
  },
  plata: {
    tema: 'la plata',
    texto: 'Que cada cobro, pago y gasto quede en su caja, y las cuentas corrientes de clientes y proveedores al día. Así sabés cuánto tenés y cuánto te deben.',
  },
  automatizar: {
    tema: 'las tareas que repetís',
    texto: 'Empezá por lo que hacés todos los días: actualizar precios con las listas de tus proveedores, armar pedidos y cargar ventas. Es lo que más horas te devuelve.',
  },
  informacion: {
    tema: 'la información',
    texto: 'Juntá artículos, clientes, proveedores, ventas y caja en un mismo lugar, con los números a mano desde el celular.',
  },
  facturacion: {
    tema: 'la facturación',
    texto: 'Que cada venta salga facturada en ARCA desde el mismo lugar donde la cargás, sin pasar datos de un sistema a otro.',
  },
  vender_online: {
    tema: 'el catálogo para vender online',
    texto: 'Primero artículos, precios y stock al día; después la tienda online conectada, así lo que vendés por internet descuenta del mismo stock.',
  },
}

/** Una línea extra según cómo se organiza hoy el negocio. `otro` no suma línea. */
export const LINEAS_DE_ORGANIZACION = {
  excel: 'Como usás Excel, el primer paso es importar esas planillas: no arrancás de cero.',
  sistema_limitado: 'Como tu sistema ya no te deja crecer, conviene pasar tus datos y no cargar todo de nuevo.',
  sistema_conforme: 'Si tu sistema hoy te sirve, compará punto por punto con lo que te falta: así ves si el cambio vale la pena.',
  papel: 'Como hoy trabajás en papel, empezá por la lista de artículos y precios; lo demás se suma después.',
}

/** La frase de cierre de la pantalla de resultado, según el resultado que calculó el admin. */
export const CIERRES = {
  calificado: 'Elegí un horario y lo vemos juntos con Lucas en una videollamada.',
  tibio: 'Probalo 7 días gratis con tus datos o escribinos por WhatsApp.',
  descalificado: 'Si querés conocer más, en comerciocity.com tenés cómo funciona y los precios.',
}
