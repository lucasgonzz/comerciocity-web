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
 * 🔴 Mercado Libre NO va en la tienda: el posicionamiento dice que hoy no se habilita a clientes nuevos.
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
    texto: 'Con tus mismos precios y tu mismo stock, sin cargar nada dos veces.',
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
 *     máximo por sucursal con sugerencias de movimiento; alerta de artículos bajo el mínimo).
 *   - precios_proveedor → general/importacion-con-ia.md y listado/precios.md (importación del Excel con el cálculo del precio
 *     de venta; margen de ganancia; varias listas de precios; historial de cambios por lista).
 *   - cuentas_corrientes → vender/cuenta-corriente-y-cobros.md y compras/cuenta-corriente-de-proveedores.md (pago de varias
 *     compras juntas con un solo recibo; los recordatorios de cobro por WhatsApp REQUIEREN el paquete Agentes de IA).
 *   - reportes → reportes/los-reportes.md (Estado de Resultados, Gráficos de ingresos, gastos y sucursales, Tesorería).
 * Nada de Mercado Libre (no se habilita a clientes nuevos). Si una viñeta deja de ser cierta, se saca.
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
      'Mínimo y máximo por sucursal, con sugerencias de reposición',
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
  { titulo: 'Cargás tus productos', texto: 'Importás tu Excel o el PDF del proveedor. Si preferís que lo hagamos nosotros, está la implementación asistida (opcional).' },
  { titulo: 'Lo usás con tus datos', texto: 'Gestión, tienda y agentes. Antes de que termine, te llamamos.' },
]

/**
 * Las preguntas frecuentes. 🔴 Respuestas tomadas del posicionamiento del agente de leads (que es lo que
 * el agente contesta por WhatsApp: la página no puede decir otra cosa), con sus límites. Si una respuesta
 * deja de ser cierta, se saca la pregunta.
 *
 * `historia: true` agrega debajo de la respuesta el video de la historia (pieza 02 de la serie pizarra).
 */
export const PREGUNTAS = [
  {
    clave: 'cargar',
    pregunta: '¿Tengo que cargar todo yo?',
    respuesta: 'No. Podés importar tu Excel o el PDF de tu proveedor y listo: el sistema es gratis y lo ponés en marcha vos. Si preferís que lo hagamos nosotros, está la implementación asistida, opcional y de pago único (USD 400): migramos y limpiamos tu información y tu catálogo, sin límite de productos, y cargamos las fotos disponibles en internet o en el material que nos pases. Cuando importás tus datos se borran los de ejemplo.',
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
    respuesta: 'Lucas, el fundador, lo cuenta en tres minutos: del quiosco familiar en Gualeguay a una plataforma donde la gestión, la tienda y los agentes comparten la misma información.',
    historia: true,
  },
]

// ---------------------------------------------------------------------------------------
// Los planes. Movidos tal cual desde recorrido/SeccionPrecio.vue (13/11/2026).
// ---------------------------------------------------------------------------------------

/**
 * Las TRES mensualidades (Lucas, 20/11/2026): se quitó Plus y Empresa pasó a operaciones ilimitadas; los importes,
 * los usuarios y el excedente de Inicial e Intermedio no cambian. Cómo se armaron originalmente (3/11/2026, cuatro
 * planes; el de Plus y los cortes de Empresa quedan como historia, ya no se publican):
 *
 * - LA REFERENCIA. Contagram (contagram.com, leído el 3/11/2026): es el único competidor que
 *   corta sus planes por OPERACIONES (ventas + compras + gastos) y no por comprobantes de
 *   venta, y es lo que Lucas pidió copiar. Sus planes, sin IVA: Inicial $58.900 (0 a 100
 *   operaciones, 1 usuario, excedente $800), Intermedio $89.900 (101 a 250, 2 usuarios,
 *   $600), Plus $209.900 (251 a 500, 2 usuarios, $200), Empresa $276.900 (501 a 3.000,
 *   3 usuarios, $80); usuario adicional $32.000. Dux y Contabilium se miraron el mismo día
 *   para ubicarse (`00-precios-contagram-y-guion.md` §2b del programa): cortan por
 *   comprobantes de venta y no son la referencia.
 * - EL PRECIO. 5 % menos que el número que publica Contagram (su neto, sin IVA), y ese es el
 *   precio FINAL nuestro: no se le suma IVA (esquema A, elegido por Lucas el 3/11/2026).
 *   Inicial $58.900 × 0,95 = $55.955 → $55.900; Intermedio $85.405 → $85.400; Plus $199.405 →
 *   $199.400; Empresa $263.055 → $263.000. Se redondea siempre para abajo, a la centena, para
 *   que la diferencia nunca quede por debajo del 5 % (como se hizo el 26/10 con Dux).
 *   Excedentes: $760 / $570 / $190 / $76. Usuario extra: $32.000 × 0,95 = $30.400.
 * - LO QUE SE VE. La mitad: $27.950 / $42.700 / $99.700 / $131.500, porque los primeros tres
 *   meses tienen el 50 % de descuento y Lucas pidió mostrar ya ese número, sin decir cuánto
 *   queda después (`mensual` queda acá como referencia y es lo que dice el manual de precios).
 * - LOS NOMBRES Y LOS CORTES. Los de Contagram: Inicial, Intermedio, Plus y Empresa; 0-100,
 *   101-250, 251-500 y 501-3.000. Más de 3.000, a medida.
 * - USUARIOS. 1 / 2 / 2 / 3 incluidos, como Contagram.
 */
export const PLANES = [
  {
    clave: 'inicial',
    nombre: 'Inicial',
    limite: 'Hasta 100 operaciones por mes',
    mensual: 55900,
    promocional: 27950,
    usuarios: 1,
    excedente: 760,
    para: 'Para el comercio que arranca o atiende con un solo mostrador.',
  },
  {
    clave: 'intermedio',
    nombre: 'Intermedio',
    limite: 'De 101 a 250 operaciones por mes',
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
    limite: 'Operaciones ilimitadas',
    mensual: 263000,
    promocional: 131500,
    usuarios: 3,
    /* Sin excedente: Empresa no tiene tope de operaciones (Lucas, 20/11/2026). */
    excedente: null,
    para: 'Para distribuidoras, mayoristas y negocios con varias sucursales.',
  },
]

/**
 * La implementación asistida: servicio OPCIONAL, pago único, que NO es parte de las mensualidades ni del sistema
 * gratis (Lucas, 20/11/2026; reemplaza lo de «implementación gratis» del manual anterior). El monto está en dólares.
 * 🔴 Lo que se promete es lo que dictó Lucas, sin restricciones agregadas: no inventar topes ni letra chica acá.
 */
export const IMPLEMENTACION = {
  precio_usd: 400,
  /** Cómo se dice el pago. */
  pago: 'Pago único',
  incluye: [
    'Migración y limpieza de tu información y tu catálogo, sin límite de productos.',
    'Carga de las fotos que haya disponibles en internet o en el material que nos pases.',
    'Aceptamos tus Excel, PDF y las webs de tus proveedores.',
    'Modificaciones gratis de por vida.',
  ],
}

/** Cada usuario adicional, por mes, en cualquier plan (Contagram $32.000 × 0,95 → $30.400). */
export const USUARIO_EXTRA = 30400

/** El punto de miles de Argentina: 27.950. */
const FORMATO_PESOS = new Intl.NumberFormat('es-AR', { maximumFractionDigits: 0 })

/**
 * @param {number} monto
 * @returns {string} "$27.950"
 */
export function formatear_pesos(monto) {
  return '$' + FORMATO_PESOS.format(monto)
}

/** Lo que incluye la mensualidad, con las palabras de Lucas (26/10/2026 y 3/11/2026). */
export const INCLUYE = [
  { icono: 'bi-laptop', texto: 'Acceso al sistema desde cualquier dispositivo.' },
    { icono: 'bi-bag-check', texto: 'La tienda online de tu negocio funcionando 24/7.', etiqueta: 'si sumás Tienda' },
  { icono: 'bi-stars', texto: 'El sistema de agentes, con los tokens para usarlo.', etiqueta: 'si sumás Agentes' },
  { icono: 'bi-whatsapp', texto: 'Soporte por WhatsApp de por vida.' },
  { icono: 'bi-sliders', texto: 'Desarrollo de funcionalidades a medida, gratis de por vida si contratás la implementación asistida (opcional, USD 400 pago único).' },
  { icono: 'bi-arrow-repeat', texto: 'Actualizaciones constantes de la plataforma.' },
]

