/**
 * Lo que la web lee del entorno en tiempo de BUILD (Vite reemplaza `import.meta.env.VITE_*`
 * por su valor al compilar: no hay forma de cambiarlo después sin volver a buildear).
 *
 * Las variables viven en el `.env` de la raíz del repo, que NO se commitea; el molde
 * con la explicación de cada una está en `.env.example`.
 */

import { unir_url } from './analitica/agenda-demo'

/**
 * Id del píxel de Meta (solo dígitos, lo da Events Manager). VACÍO a propósito en el molde:
 * mientras no tenga valor, la web no carga `fbevents.js` ni define `fbq` -- cero pedidos a
 * Facebook y cero cookies. Lucas lo pega el día que la campaña arranca.
 */
/* El simulador no puede contaminar la medición aunque el .env tenga el píxel productivo. */
export const META_PIXEL_ID = String(import.meta.env.VITE_PRUEBA_MOCK || '').trim() === '1'
  ? '' : String(import.meta.env.VITE_META_PIXEL_ID || '').trim()

/** Endpoint público: no lleva credenciales. Si falla, el enlace normal sigue disponible. */
export const WHATSAPP_REFERENCIAS_URL = String(import.meta.env.VITE_WHATSAPP_REFERENCIAS_URL ||
  'https://api-admin.comerciocity.com/api/landing/whatsapp-referencias').trim()

/**
 * Base de la API del admin para la agenda de la demo (misión `demo-autogestionada-landing`).
 * Pública y sin credenciales, como la de las referencias. Las dos rutas de la agenda se
 * arman sobre esta base; para probar contra un admin local se pisa con
 * `VITE_ADMIN_API_BASE=http://localhost:8000/api` (o el que corresponda) en el `.env`.
 */
export const ADMIN_API_BASE = String(import.meta.env.VITE_ADMIN_API_BASE ||
  'https://api-admin.comerciocity.com/api').trim()

/**
 * GET: los precios vigentes (oferta v2) que muestra la sección «Lo que cuesta» (misión `landing-gestion-ordenada`). Es público y
 * sin credenciales; si falla o tarda más de 4 segundos, la landing se queda con el respaldo de `landing/datos.js`. Para probar
 * contra otro admin se pisa con `VITE_LANDING_PRECIOS_URL` en el `.env`.
 */
export const LANDING_PRECIOS_URL = String(import.meta.env.VITE_LANDING_PRECIOS_URL ||
  'https://api-admin.comerciocity.com/api/landing/precios').trim()

/** GET: los turnos libres que ofrece el admin (contrato §3 del plan). */
export const AGENDA_TURNOS_URL = unir_url(ADMIN_API_BASE, '/landing/agenda/turnos')

/** POST: la reserva de la demo (contrato §3 del plan). */
export const AGENDA_RESERVAS_URL = unir_url(ADMIN_API_BASE, '/landing/agenda/reservas')

/**
 * Base de la API del diagnóstico de calificación (misión `formulario-calificacion-leads`):
 * POST el cuestionario (`landing/diagnostico`), y bajo `/{uuid}/turnos` (GET) y `/{uuid}/reserva` (POST)
 * la videollamada con Lucas. Se arma sobre la misma base del admin que la agenda, así que para probar
 * contra un admin local alcanza con `VITE_ADMIN_API_BASE`.
 */
export const DIAGNOSTICO_URL = unir_url(ADMIN_API_BASE, '/landing/diagnostico')

/* `MOSTRAR_PRECIO` (el interruptor `VITE_MOSTRAR_PRECIO` del bloque de precio) se retiró el
   26/10/2026: Lucas decidió publicar el precio (era la decisión D2 del plan del 13/10/2026) y
   la sección se renderiza siempre. */

/**
 * El scroll guiado (un gesto, una sección: scroll-snap obligatorio + avance-guiado.js) y las
 * secciones pinneadas que se recorren con el scroll (la de clientes, el cierre).
 *
 * APAGADO desde el 26/10/2026 por pedido de Lucas: "quiero que quede con un scroll normal,
 * que el usuario se pueda desplazar con normalidad dentro de la página". No se borró nada:
 * el controlador, el snap y los pines siguen enteros en el código, y poner esto en `true`
 * los vuelve a prender tal cual estaban (Home.vue, Recorrido.vue y SeccionClientes.vue
 * leen esta constante). Es una constante y no una variable del `.env` porque es una
 * decisión de diseño de la página, no de entorno.
 */
export const SCROLL_GUIADO = false
