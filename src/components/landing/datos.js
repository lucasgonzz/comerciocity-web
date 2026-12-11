/**
 * Los datos de la landing (misión `landing-nueva`, 13/11/2026): todo lo que la página AFIRMA vive acá,
 * con de dónde sale cada cosa, para que un cambio de oferta se haga en un solo lugar.
 *
 * 🔴 REGLA: nada de lo que está acá es redacción libre. Cada promesa salió de una fuente verificable
 * (el posicionamiento del agente de leads, `agentes/lead/recursos/posicionamiento.md` del repo de
 * conocimiento; el guion de la prueba en `analitica/prueba.js`; el admin de producción) o de un registro
 * real (las capturas del chat son cuadros de los reels de Lucas, con datos de la demo). Si algo deja de
 * ser cierto, se cambia acá y no en el componente. Lo que no se pudo verificar quedó afuera de la página.
 *
 * Usan este módulo: los componentes de `components/landing/` y `recorrido/SeccionPrecio.vue` (que sigue
 * en el repo sin montar: la landing anterior se recupera cambiando una línea de `views/Home.vue`).
 */

/**
 * La promoción vigente: la misma que la página anterior mostraba en el bloque de precio (Lucas,
 * 3/11/2026, programa «Prueba gratuita de 7 días»). La barra de arriba, la línea de precio del hero y la
 * sección de precios la leen de acá. Sin mes ni fecha de vencimiento: la promo no tiene uno.
 */
export const PROMO = {
  /** El descuento, como se dice en la página. */
  descuento: '50 % de descuento los primeros 3 meses',
  /** Versión corta, para la barra de arriba en un teléfono. */
  descuento_corto: '50 % off los primeros 3 meses',
  /** La prueba. */
  prueba: '7 días gratis',
  /**
   * Al lado de una cifra. 🔴 La cifra que se muestra YA ES la del descuento (decisión de Lucas del 3/11/2026,
   * ver PLANES): «$27.950 · 50 % off» se leería como que todavía falta descontar la mitad. Por eso, junto a un
   * monto, se dice «con» el descuento.
   */
  junto_al_precio: 'con el 50 % de descuento de los primeros 3 meses',
}

/**
 * El rótulo de los logos. 🔴 SIN NÚMERO: la maqueta decía «Más de 60 negocios» y era falso (admin de
 * producción, 13/11/2026: 50 clientes reales activos, sin DEMO, el registro de Lucas, Scrap Free, las
 * pruebas gratuitas ni los ensayos). Y el 26/10/2026 Lucas ya había pedido sacar el número de la página
 * («son pocos negocios, prefiero que no diga el número», ver recorrido/SeccionClientes.vue). Si decide
 * ponerlo, el número verificado es «Más de 40».
 */
export const NEGOCIOS_QUE_LO_USAN = 'Ferreterías, corralones y distribuidoras que ya lo usan'

/**
 * La ficha de Google. Desde el 30/11/2026 (Lucas) la página muestra SÓLO las estrellas y el link a la ficha: ni la cantidad de
 * reseñas ni el promedio en número (la ficha tiene pocas y prefiere no decirlo). Por eso acá queda únicamente el enlace.
 */
export const GOOGLE = {
  perfil: 'https://maps.app.goo.gl/xQqz5B2BurGHxXyU7',
}

/**
 * Las reseñas de Google que corren en la cinta de clientes, TEXTUALES (copiadas de `recorrido/SeccionResenas.vue`, que a su
 * vez las copió de la ficha real el 11/9/2026: con su ortografía, sus signos y sus emojis). 🔴 No se redactan ni se
 * «mejoran», y no se inventa un negocio: `negocio` es lo que se muestra debajo de las estrellas. Innovate Materiales y Secure
 * Point son el nombre del comercio tal como firman; Elkri ticon y Sergio Srebernich no dicen negocio, así que va el nombre
 * de la persona como figura en Google.
 *
 * @type {Array<{autor: string, negocio: string, estrellas: number, texto: string}>}
 */
export const RESENAS_GOOGLE = [
  {
    autor: 'Innovate Materiales',
    negocio: 'Innovate Materiales',
    estrellas: 5,
    texto:
      'Excelente el programa, súper completo y la atención de Lucas un 10! Enseñan súper ' +
      'claro a usarlo, paciencia extra a los emprendedores que tenemos todo desordenado🤭, ' +
      'incluso fueron adaptando muchas cosas que pedíamos específicas para nuestro rubro! ' +
      'Todo personalizado, ya vamos 1 año y sigue igual la atención y el soporte cuando no ' +
      'entendes algo! Realmente el negocio no habría progresado sin el orden que no dio ' +
      'esto! Fue una decisión acertada😃',
  },
  {
    autor: 'Elkri ticon',
    negocio: 'Elkri ticon',
    estrellas: 5,
    texto:
      'Lo estoy usando en mi local hace varios años, me ayudo mucho a ordenar un montón de ' +
      'datos sueltos, llevo al día el stock, devoluciones, facturación, compras. ' +
      'Aparte, Lucas(genio), siempre estuvo ayudándonos desde el principio hasta que le ' +
      'agarramos la mano. Siempre sumando también nuevas herramientas que le hemos ' +
      'solicitado, y respondiendo siempre en las complicaciones y dudas que han aparecido. ' +
      'Aparte de varias herramientas más.',
  },
  {
    autor: 'Sergio Srebernich',
    negocio: 'Sergio Srebernich',
    estrellas: 5,
    texto:
      'Excelente Sistema!! Me cambio la vida para mejor!! Ya que en esta bendita económica ' +
      'variable que tenemos, @ComercioCity me lo soluciono! Muy recomendable.',
  },
  {
    autor: 'Secure Point - Del Viso -',
    negocio: 'Secure Point, Del Viso',
    estrellas: 5,
    texto:
      'Muy buen sistema de gestión financiera, muy sencillo de entender y usar ! Lo ' +
      'recomendamos!!',
  },
]

/**
 * Las tres partes. Fuente: posicionamiento §1 (gestión, ARCA, cuentas corrientes, listas de
 * proveedores), el bloque de la tienda propia (mismos precios y stock) y el de los agentes.
 * Mercado Libre SÍ va en la tienda: desde el 11/12/2026 (decisión de Lucas) se publica desde el mismo sistema, también a clientes nuevos.
 */
export const PARTES = [
  {
    clave: 'gestion',
    etiqueta: 'Gestión',
    color: 'azul',
    titulo: 'Tu mostrador',
    texto: 'Ventas, facturas de ARCA, stock por sucursal, cuentas corrientes y las listas de tus proveedores.',
  },
  {
    clave: 'tienda',
    etiqueta: 'Tienda online',
    color: 'naranja',
    titulo: 'Tu local abierto las 24 horas',
    texto: 'Con tus mismos precios y tu mismo stock, sin cargar nada dos veces. Y publicás en Mercado Libre desde el mismo sistema.',
  },
  {
    clave: 'agentes',
    etiqueta: 'Agentes de IA',
    color: 'verde',
    titulo: 'Tu equipo, por WhatsApp',
    texto: 'Le mandás un audio o una foto y lo carga. Atiende a tus clientes con tu stock real, a cualquier hora.',
  },
]

/**
 * Las funciones de la sección «Lo que usás todos los días» (misión `landing-gestion-ordenada`, 30/11/2026). Son CINCO por
 * ahora (la recomendación del Coordinador; Lucas elige entre 15 propuestas y las cambia acá, sin tocar el componente: se
 * reemplaza la entrada y se mantiene la `clave`, que además elige el ícono en `Funciones.vue`).
 *
 * 🔴 Cada viñeta está respaldada por el manual del sistema (`manual_sistema/`), no es redacción libre:
 *   - arca → vender/facturacion.md (se factura al guardar la venta; A, B y C según el cliente; notas de crédito; si ARCA
 *     rechaza, la venta queda guardada y se reintenta desde «problemas al facturar»).
 *   - stock → listado/stock-y-depositos.md y alertas/alertas.md (movimientos entre depósitos con «Mover stock»; mínimo y
 *     máximo por sucursal; alerta de artículos bajo el mínimo).
 *   - precios_proveedor → general/importacion-con-ia.md y listado/precios.md (importación del Excel con el cálculo del precio
 *     de venta; margen de ganancia; varias listas de precios; historial de cambios por lista).
 *   - cuentas_corrientes → vender/cuenta-corriente-y-cobros.md y compras/cuenta-corriente-de-proveedores.md (pago de varias
 *     compras juntas con un solo recibo; los recordatorios de cobro por WhatsApp REQUIEREN el paquete Agentes de IA).
 *   - reportes → reportes/los-reportes.md (Estado de Resultados, Gráficos de ingresos, gastos y sucursales, Tesorería).
 * Mercado Libre no es una de estas cinco (va en la tarjeta de la tienda; Lucas, 11/12/2026). Si una viñeta deja de ser cierta, se saca.
 */
export const FUNCIONES = [
  {
    clave: 'arca',
    titulo: 'Facturación electrónica con ARCA',
    texto: 'Al guardar la venta sale la factura, sin entrar a la web de ARCA.',
    puntos: [
      'Factura A, B o C según el cliente que tengas cargado',
      'Notas de crédito desde el mismo sistema',
      'Si ARCA rechaza un comprobante, la venta no se pierde: queda para reintentar',
    ],
  },
  {
    clave: 'stock',
    titulo: 'Stock por sucursal y depósito',
    texto: 'Sabés cuánto hay en cada lugar y movés la mercadería entre ellos.',
    puntos: [
      'Traslados de stock entre depósitos y sucursales',
      'Mínimo y máximo por sucursal',
      'Aviso de los artículos que quedaron bajo el mínimo',
    ],
  },
  {
    clave: 'precios_proveedor',
    titulo: 'Precios al día con las listas de tus proveedores',
    texto: 'Importás el Excel de tu proveedor y se actualizan costos y precios de venta.',
    puntos: [
      'Tu margen aplicado sobre el costo de cada artículo',
      'Varias listas de precios, por ejemplo mayorista y minorista',
      'Historial de cambios de precio por lista',
    ],
  },
  {
    clave: 'cuentas_corrientes',
    titulo: 'Cuentas corrientes de clientes y proveedores',
    texto: 'Saldos al día de lo que te deben y de lo que debés.',
    puntos: [
      'Pagos parciales, y varias compras juntas con un solo recibo',
      'Pantalla de ventas sin cobrar, filtrada por antigüedad',
      'Recordatorios de cobro por WhatsApp, con el paquete de Agentes de IA',
    ],
  },
  {
    clave: 'reportes',
    titulo: 'Reportes de ganancia',
    texto: 'Sabés a dónde va cada peso: ventas, costos, gastos y resultado.',
    puntos: [
      'Estado de Resultados del período',
      'Gráficos de ingresos, gastos y ventas por sucursal',
      'Tesorería: el estado de cada una de tus cajas',
    ],
  },
]

/**
 * El antes y el ahora: los cuatro casos del reel «antes y ahora» de Lucas (reel-03), cada uno con UN video vertical que
 * muestra primero el «antes» (Lucas en blanco y negro) y después el «ahora» (Lucas en color y la conversación real con el
 * asistente, con datos de la demo). Los mp4 están en `public/videos/antes-ahora/` (mismo origen, ~1 MB c/u) y el póster de
 * cada uno es un cuadro del video en `src/assets/landing/aa-<clave>.webp`. Los textos describen EXACTAMENTE lo que se ve y se
 * dice en cada video (revisados cuadro por cuadro el 30/11/2026):
 *   - factura: manda la foto de la factura de Ferretera del Sur y el asistente crea la compra para revisar.
 *   - stock: pregunta cuántas duchas quedan y en qué sucursal; el asistente da el total y el de cada sucursal.
 *   - deudas: pregunta quiénes deben más de $200.000 hace más de 20 días y le pide que les mande un recordatorio de pago.
 *   - ventas: manda un audio y el asistente contesta cuánto se vendió ayer, en cuántas ventas y el ticket promedio.
 */
export const ANTES_AHORA = [
  {
    clave: 'factura',
    video: '/videos/antes-ahora/factura.mp4',
    titulo: 'La factura del proveedor',
    antes: 'cargabas la compra ítem por ítem.',
    ahora: 'le mandás la foto de la factura y te deja la compra lista para revisar.',
    parte: 'Agente de IA',
  },
  {
    clave: 'stock',
    video: '/videos/antes-ahora/stock.mp4',
    titulo: 'El stock de cada sucursal',
    antes: 'tenías que llamar a alguien para que fuera a contar.',
    ahora: 'le preguntás y te dice cuántas quedan en total y en cada sucursal.',
    parte: 'Gestión + agente',
  },
  {
    clave: 'deudas',
    video: '/videos/antes-ahora/deudas.mp4',
    titulo: 'Quién te debe',
    antes: 'abrías el cuaderno y buscabas cuenta por cuenta.',
    ahora: 'le preguntás quién te debe más de $200.000 y le pedís que les mande el recordatorio de pago.',
    parte: 'Agente de IA',
  },
  {
    clave: 'ventas',
    video: '/videos/antes-ahora/ventas.mp4',
    titulo: 'Cómo te fue ayer',
    antes: 'sacabas tres reportes para saber cuánto vendiste.',
    ahora: 'le mandás un audio y te contesta cuánto vendiste ayer.',
    parte: 'Agente de IA',
  },
]

/**
 * Los testimonios que se ven de entrada (desde el 30/11/2026, cuatro: Ferretotal, Fénix, San Blas y San Cayetano, con el
 * mejor video de este último). Los ids son los de `recorrido/testimonios.js`, que sigue siendo la fuente de los videos y las
 * miniaturas: el titular es el título de ese clip, no una cita redactada por nosotros. La portada de cada uno es el cuadro de
 * la persona hablando, en `src/assets/testimonios/portada-<negocio>-<nn>.webp`.
 */
export const TESTIMONIOS_DESTACADOS = ['ferretotal', 'fenix', 'san-blas', 'san-cayetano']

/** Cómo arrancás. Fuente: el guion de bienvenida de la prueba (`analitica/prueba.js`) y el posicionamiento. */
export const PASOS = [
  { titulo: 'Creás tu cuenta', texto: 'Dos minutos, sin tarjeta. Entrás al sistema completo.' },
  { titulo: 'Cargás tus productos', texto: 'Arrancás con datos de ejemplo de tu rubro. Tus productos, precios y fotos los cargamos nosotros con la implementación (pago único).' },
  { titulo: 'Lo usás con tus datos', texto: 'Gestión, tienda y agentes. Antes de que termine, te llamamos.' },
]

/**
 * Las preguntas frecuentes. 🔴 Respuestas tomadas del posicionamiento del agente de leads (que es lo que
 * el agente contesta por WhatsApp: la página no puede decir otra cosa), con sus límites. Si una respuesta
 * deja de ser cierta, se saca la pregunta.
 *
 * El video de la historia (pieza 02) está RETIRADO de la landing (2/12/2026): decía que la implementación es gratis.
 * Hasta que se regrabe, la pregunta «quienes» es sólo texto (manifiesto landing-manifest.json, `retired`).
 */
export const PREGUNTAS = [
  {
    clave: 'cargar',
    pregunta: '¿Tengo que cargar todo yo?',
    respuesta: 'No. Lo ponemos en marcha nosotros con la implementación, de pago único en pesos (ver «Lo que cuesta»): migramos y limpiamos tu información y tu catálogo, sin límite de productos, y cargamos las fotos disponibles en internet o en el material que nos pases. Al cargar tus datos se reemplazan los de ejemplo.',
  },
  {
    clave: 'nunca',
    pregunta: '¿Sirve si nunca usé un sistema?',
    respuesta: 'Sí. Martín te escribe desde el primer día, Robotito te señala en la pantalla dónde tocar y tenés tutoriales en video adentro del sistema. En Ferretería San Cayetano lo cuentan en uno de sus videos: «La primera vez que trabajo con un sistema».',
  },
  {
    clave: 'despues',
    pregunta: '¿Qué pasa cuando terminan los 7 días?',
    respuesta: 'Antes de que termine te llama alguien del equipo para ver cómo seguís. Si contratás, seguís en el mismo sistema con tus datos. Si no, se cierra y no pagás nada: nunca te pedimos tarjeta.',
  },
  {
    clave: 'arca',
    pregunta: '¿Factura con ARCA?',
    respuesta: 'Sí, emite factura electrónica de ARCA desde el mismo sistema. Vos decidís qué se factura y cuándo: nada se factura solo. Para conectarlo delegás la facturación a ComercioCity en la web de ARCA, y te guiamos paso a paso.',
  },
  {
    clave: 'ia',
    pregunta: '¿Quién controla lo que hace la IA?',
    /* Fuente: manual_sistema/ia/asistente.md («¿Cuánta confianza le tenés?»). 🔴 NO decir «nada se registra
       sin confirmar»: en Resuelto (de fábrica) hace solo lo simple y la compra por foto de la factura la carga
       directo, y en Directo carga en el acto. */
    respuesta: 'Vos elegís cuánta confianza le tenés: que pregunte antes de todo, que resuelva solo lo simple (así viene) o que haga las cargas directo. Lo que emite un comprobante ante ARCA o borra algo te lo pregunta siempre. Antes de mandarle un mensaje a tus clientes te muestra a quiénes y el texto exacto. Y las respuestas del agente de WhatsApp pueden quedar para que las apruebes antes de enviarlas.',
  },
  {
    clave: 'internet',
    pregunta: '¿Funciona si se corta internet?',
    respuesta: 'El mostrador sigue vendiendo: cada computadora guarda los artículos y las ventas se suben solas cuando vuelve la conexión, sin duplicarse. Hace falta tener prendido el modo sin conexión y haber entrado antes con internet en esa computadora. La factura se emite cuando vuelve internet.',
  },
  {
    clave: 'quienes',
    pregunta: '¿Quiénes están detrás de ComercioCity?',
    respuesta: 'Lucas, el fundador: del quiosco familiar en Gualeguay a una plataforma donde la gestión, la tienda y los agentes comparten la misma información. La implementación la hacemos nosotros, de pago único en pesos (ver «Lo que cuesta»).',
  },
]

// ---------------------------------------------------------------------------------------
// Los precios: la OFERTA VIGENTE v2 (26/11/2026), todo en pesos y precio final, sin IVA.
// ---------------------------------------------------------------------------------------

/*
 * 🔴 FUENTE ÚNICA = el admin: `GET https://api-admin.comerciocity.com/api/landing/precios` (público, contrato v2 de
 * `PreciosVigentesSettings`). `Precios.vue` lo pide al montarse y, si responde bien, usa SUS cifras (ver
 * `precios_desde_admin` más abajo); si falla o tarda más de 4 segundos, la página se queda con estas, que son las de los
 * valores por defecto del admin al 30/11/2026. Si Lucas cambia un precio en el admin, el respaldo de acá se actualiza a mano
 * cuando haya un momento: la página igual muestra lo del admin.
 */

/**
 * Las TRES mensualidades de gestión (oferta v2): se miden por operaciones (ventas + compras + gastos). `mensual` es el abono
 * lleno; `promocional` es lo que se MUESTRA, con el 50 % de descuento de los primeros 3 meses (Lucas, 3/11/2026: mostrar ya
 * ese número). Empresa no tiene tope de operaciones ni excedente.
 */
export const PLANES = [
  {
    clave: 'inicial',
    nombre: 'Inicial',
    limite: 'De 0 a 200 operaciones por mes',
    mensual: 55900,
    promocional: 27950,
    usuarios: 1,
    excedente: 760,
    para: 'Para el comercio que arranca o atiende con un solo mostrador.',
  },
  {
    clave: 'intermedio',
    nombre: 'Intermedio',
    limite: 'De 201 a 600 operaciones por mes',
    mensual: 85400,
    promocional: 42700,
    usuarios: 2,
    excedente: 570,
    para: 'Para el negocio con movimiento todos los días y un vendedor más.',
    destacado: true,
  },
  {
    clave: 'empresa',
    nombre: 'Empresa',
    limite: 'Operaciones ilimitadas (desde 601)',
    mensual: 182700,
    promocional: 91350,
    usuarios: 3,
    /* Sin excedente: Empresa no tiene tope de operaciones (Lucas, 20/11/2026). */
    excedente: null,
    para: 'Para distribuidoras, mayoristas y negocios con varias sucursales.',
  },
]

/** Cada usuario adicional, por mes, en cualquier plan. */
export const USUARIO_EXTRA = 19000

/** La tienda online: una mensualidad, sin descuento. */
export const TIENDA = {
  mensual: 24900,
}

/**
 * Los paquetes de Agentes de IA (incluyen el agente de WhatsApp), por mes. Se cotizan con el dólar y se actualizan: por eso
 * la página aclara «montos en pesos, se actualizan con la cotización del dólar».
 */
export const AGENTES = [
  { clave: 'inicial', nombre: 'Inicial', mensual: 20100 },
  { clave: 'pro', nombre: 'Pro', mensual: 60300 },
  { clave: 'max', nombre: 'Max', mensual: 140700 },
]

/**
 * La implementación asistida: servicio de pago único en pesos (única vía de carga: desde el 02/12/2026 no hay implementación gratis), que NO es parte de las mensualidades.
 * Desde el 03/12/2026 (misión `embudo-prueba-y-reunion-lucas`) la landing NO publica un precio por producto ni un combo: muestra
 * sólo «Inversión mínima: USD N (hoy $X)» (no reembolsable) y dice que el total depende de lo que necesite el negocio y se ve en la reunión.
 * 🔴 Lo que se promete es lo que dictó Lucas, sin restricciones agregadas: no inventar topes ni letra chica.
 */
export const IMPLEMENTACION = {
  /** Con cuánto se arranca, en pesos (al dólar de referencia de la oferta). Respaldo de `implementaciones.para_arrancar` del admin. */
  para_arrancar: 628400,
  /** Lo mismo en dólares (la «inversión mínima»); respaldo de `implementaciones.para_arrancar_usd` del admin. */
  para_arrancar_usd: 400,
  /** Sólo para compatibilidad con el contrato anterior (ya no se muestran): precio por producto. */
  precio: 628400,
  /** Sólo para compatibilidad con el contrato anterior (ya no se muestran): las tres juntas, con el descuento ya aplicado. */
  las_tres: 1319640,
  /** Sólo para compatibilidad con el contrato anterior (ya no se muestran): descuento de las tres juntas, en %. */
  descuento: 30,
  /** Sólo para compatibilidad con el contrato anterior: con cuánto se arrancaba, en %. */
  anticipo: 50,
  /** Cómo se dice el pago. */
  pago: 'Pago único',
  incluye: [
    'Migración y limpieza de tu información y tu catálogo, sin límite de productos.',
    'Carga de las fotos que haya disponibles en internet o en el material que nos pases.',
    'Trabajamos con tus Excel, PDF y las webs de tus proveedores.',
  ],
}

/**
 * Traduce lo que devuelve el admin (`GET landing/precios`, contrato v2) a las cifras que muestra la landing, con la misma
 * forma que las constantes de arriba. Devuelve null si la respuesta no es una v2 completa y válida (sin tocar nada: la página
 * se queda con el respaldo local).
 *
 * @param {object|null} contrato Cuerpo JSON de la respuesta.
 * @returns {{planes: Array, usuario_extra: number, tienda: {mensual: number}, agentes: Array, implementacion: object,
 *   descuento: {porcentaje: number, meses: number}}|null}
 */
export function precios_desde_admin(contrato) {
  const numero = function (valor) {
    return typeof valor === 'number' && isFinite(valor) && valor >= 0
  }
  try {
    if (!contrato || contrato.version !== 2 || !contrato.gestion || !Array.isArray(contrato.gestion.planes)) {
      return null
    }
    const gestion = contrato.gestion
    if (gestion.planes.length < 3 || !numero(gestion.usuario_extra)) {
      return null
    }
    const bienvenida = gestion.descuento_bienvenida || {}
    const porcentaje = numero(bienvenida.porcentaje) ? bienvenida.porcentaje : 0
    const meses = numero(bienvenida.meses) ? bienvenida.meses : 0
    const con_descuento = porcentaje > 0 && meses > 0

    const planes = gestion.planes.map(function (plan, indice) {
      if (!plan || !numero(plan.abono) || !numero(plan.usuarios) || typeof plan.nombre !== 'string') {
        throw new Error('plan inválido')
      }
      const respaldo = PLANES[indice] || {}
      const limite = plan.hasta === null || plan.hasta === undefined
        ? 'Operaciones ilimitadas (desde ' + plan.desde + ')'
        : 'De ' + plan.desde + ' a ' + plan.hasta + ' operaciones por mes'
      return {
        clave: plan.clave || respaldo.clave,
        nombre: plan.nombre,
        limite: limite,
        mensual: plan.abono,
        promocional: con_descuento ? Math.round(plan.abono * (100 - porcentaje) / 100) : plan.abono,
        usuarios: plan.usuarios,
        excedente: numero(plan.excedente) && plan.excedente > 0 ? plan.excedente : null,
        para: respaldo.para || '',
        destacado: !!respaldo.destacado,
      }
    })

    if (!contrato.tienda || !numero(contrato.tienda.mensualidad)) {
      return null
    }
    if (!contrato.agentes || !Array.isArray(contrato.agentes.paquetes) || !contrato.agentes.paquetes.length) {
      return null
    }
    const agentes = contrato.agentes.paquetes.map(function (paquete) {
      if (!paquete || !numero(paquete.mensualidad) || typeof paquete.nombre !== 'string') {
        throw new Error('paquete inválido')
      }
      return { clave: paquete.clave, nombre: paquete.nombre, mensual: paquete.mensualidad }
    })

    const impl = contrato.implementaciones
    if (!impl || !Array.isArray(impl.items) || !impl.items.length) {
      return null
    }
    const primero = impl.items[0]
    if (!primero || !numero(primero.precio)) {
      return null
    }
    const tres_juntos = impl.tres_juntos || {}
    const implementacion = Object.assign({}, IMPLEMENTACION, {
      /* «Para arrancar» sale del admin; si el endpoint todavía no lo trae (versión anterior) o viene vacío (null = se usa un
         porcentaje), queda el respaldo. Un monto de 0 tampoco sirve para mostrar. */
      para_arrancar: numero(impl.para_arrancar) && impl.para_arrancar > 0 ? impl.para_arrancar : IMPLEMENTACION.para_arrancar,
      /* «Inversión mínima» en dólares: del admin si es un número > 0; si falta o no sirve, 400. */
      para_arrancar_usd: numero(impl.para_arrancar_usd) && impl.para_arrancar_usd > 0 ? impl.para_arrancar_usd : IMPLEMENTACION.para_arrancar_usd,
      precio: primero.precio,
      las_tres: numero(tres_juntos.precio) ? tres_juntos.precio : IMPLEMENTACION.las_tres,
      descuento: numero(tres_juntos.descuento_porcentaje) ? tres_juntos.descuento_porcentaje : IMPLEMENTACION.descuento,
      anticipo: numero(impl.anticipo_porcentaje) ? impl.anticipo_porcentaje : IMPLEMENTACION.anticipo,
    })

    return {
      planes: planes,
      usuario_extra: gestion.usuario_extra,
      tienda: { mensual: contrato.tienda.mensualidad },
      agentes: agentes,
      implementacion: implementacion,
      descuento: { porcentaje: porcentaje, meses: meses },
    }
  } catch (error) {
    return null
  }
}

/** El punto de miles de Argentina: 27.950. */
const FORMATO_PESOS = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })

/**
 * @param {number} monto
 * @returns {string} "$27.950"
 */
export function formatear_pesos(monto) {
  return '$' + FORMATO_PESOS.format(monto)
}

/** Lo que incluye la mensualidad, con las palabras de Lucas (26/10/2026 y 3/11/2026). La usa el recorrido anterior (sin montar). */
export const INCLUYE = [
  { icono: 'bi-laptop', texto: 'Acceso al sistema desde cualquier dispositivo.' },
    { icono: 'bi-bag-check', texto: 'La tienda online de tu negocio funcionando 24/7.', etiqueta: 'si sumás Tienda' },
  { icono: 'bi-stars', texto: 'El sistema de agentes, con los tokens para usarlo.', etiqueta: 'si sumás Agentes' },
  { icono: 'bi-whatsapp', texto: 'Soporte por WhatsApp de por vida.' },
  { icono: 'bi-sliders', texto: 'Desarrollo de funcionalidades a medida, gratis de por vida si contratás la implementación (pago único).' },
  { icono: 'bi-arrow-repeat', texto: 'Actualizaciones constantes de la plataforma.' },
]

