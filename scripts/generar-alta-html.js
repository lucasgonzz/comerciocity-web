/**
 * Genera `alta.html` al cerrar el build (misión alta-cliente-sin-prueba, ronda 2, 14/12/2026).
 *
 * Por qué existe: WhatsApp y los demás rastreadores no corren JavaScript, así que la vista previa de
 * `comerciocity.com/prueba` sale de los meta de `index.html` (que ofrecen «probalo 7 días gratis»).
 * `/prueba` es ahora el alta de un cliente nuevo y no puede decir eso. Este plugin copia el
 * `dist/index.html` ya construido (con sus scripts y estilos) cambiando sólo los meta de la vista
 * previa; Apache sirve esa copia en `/instalacion` y `/prueba` (ver `public/.htaccess`). El resto de las rutas sigue
 * con `index.html`.
 *
 * Si algún meta esperado no está en `index.html`, se tira un error y el build FALLA: nunca se
 * escribe un `alta.html` a medias.
 */
import { readFileSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

/** Título y descripción neutros de la vista previa del alta. */
export const TITULO_ALTA = 'Creá tu sistema ComercioCity'
export const DESCRIPCION_ALTA =
  'Completá tus datos y elegí cómo trabaja tu negocio: en unos minutos tenés tu sistema ComercioCity listo para empezar.'
/* Desde la ronda 3 (14/12/2026) la URL que se reparte es /instalacion; /prueba sigue sirviendo el mismo alta.html. */
export const URL_ALTA = 'https://comerciocity.com/instalacion'

/**
 * Reemplaza en un html la primera etiqueta que cumple `patron` por `nueva`; si no la encuentra, tira
 * un error que nombra lo que faltó.
 *
 * @param {string} html
 * @param {RegExp} patron Sin bandera `g`.
 * @param {string} nueva Etiqueta completa de reemplazo.
 * @param {string} nombre Cómo se llama lo que se busca (para el mensaje de error).
 * @returns {string}
 */
function reemplazar_o_fallar(html, patron, nueva, nombre) {
  if (!patron.test(html)) {
    throw new Error('alta.html: no se encontró ' + nombre + ' en index.html; no se genera el archivo')
  }
  return html.replace(patron, function () { return nueva })
}

/**
 * Arma el html del alta a partir del de la página principal.
 *
 * @param {string} html Contenido de `index.html`.
 * @returns {string} El html con título, descripción, og:* , twitter:* y canonical del alta.
 */
export function generar_alta_html(html) {
  let alta = String(html)
  const meta = (atributo, clave, contenido) =>
    '<meta ' + atributo + '="' + clave + '" content="' + contenido + '" />'
  const patron_meta = (atributo, clave) =>
    new RegExp('<meta\\s+' + atributo + '="' + clave.replace(/[:]/g, ':') + '"\\s+content="[^"]*"\\s*/>')

  alta = reemplazar_o_fallar(alta, /<title>[\s\S]*?<\/title>/, '<title>' + TITULO_ALTA + '</title>', 'title')
  alta = reemplazar_o_fallar(alta, patron_meta('name', 'description'), meta('name', 'description', DESCRIPCION_ALTA), 'meta description')
  alta = reemplazar_o_fallar(alta, patron_meta('property', 'og:title'), meta('property', 'og:title', TITULO_ALTA), 'og:title')
  alta = reemplazar_o_fallar(alta, patron_meta('property', 'og:description'), meta('property', 'og:description', DESCRIPCION_ALTA), 'og:description')
  alta = reemplazar_o_fallar(alta, patron_meta('property', 'og:url'), meta('property', 'og:url', URL_ALTA), 'og:url')
  alta = reemplazar_o_fallar(alta, patron_meta('name', 'twitter:title'), meta('name', 'twitter:title', TITULO_ALTA), 'twitter:title')
  alta = reemplazar_o_fallar(alta, patron_meta('name', 'twitter:description'), meta('name', 'twitter:description', DESCRIPCION_ALTA), 'twitter:description')
  alta = reemplazar_o_fallar(alta, /<link rel="canonical" href="[^"]*" \/>/, '<link rel="canonical" href="' + URL_ALTA + '" />', 'link canonical')
  return alta
}

/**
 * Plugin de Vite: al cerrar el build escribe `<outDir>/alta.html` desde `<outDir>/index.html`.
 *
 * @returns {import('vite').Plugin}
 */
export function plugin_alta_html() {
  let raiz = process.cwd()
  let salida = 'dist'
  return {
    name: 'comerciocity-alta-html',
    apply: 'build',
    configResolved(config) {
      raiz = config.root
      salida = config.build.outDir
    },
    closeBundle() {
      const carpeta = resolve(raiz, salida)
      const index = readFileSync(resolve(carpeta, 'index.html'), 'utf8')
      writeFileSync(resolve(carpeta, 'alta.html'), generar_alta_html(index))
    },
  }
}
