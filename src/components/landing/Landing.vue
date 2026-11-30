<template>
  <!-- La landing de comerciocity.com desde el 13/11/2026 (misión `landing-nueva`): la propuesta A del informe
       `20261113-landing-redes-y-campana` («qué es, cuánto sale, probalo») con el bloque antes/ahora de la B, la frase
       1 y el estilo «contraste» de la maqueta. El 29/11/2026 Lucas pidió volver al estilo claro y aireado de la versión anterior
       (ver landing.css). El orden:

          1. Barra de la promo (fondo oscuro de marca) + encabezado pegado arriba con la navegación a las secciones
             (Funciones, Soluciones, Casos de éxito, Precios) + hero del SISTEMA DE GESTIÓN con la notebook.
          2. Franja de clientes: una sola cinta con los logos y las reseñas de Google.
          3. Funciones (#funciones).
          4. Un sistema, tres partes (#soluciones).
          5. Antes y ahora (cuatro videos).
          6. Robotito (animación del recorrido «cargar el pago de un cliente»).
          7. Testimonios en video (#casos-de-exito).
          8. Precios (#precios).
          9. Cómo arrancás.
         10. Preguntas frecuentes.
         11. Cierre y pie.
         Y la barra fija de abajo (un solo botón: WhatsApp) desde que el botón del hero sale de la pantalla.

       Misión `landing-gestion-ordenada` (30/11/2026): la promo pasó a fondo oscuro, el encabezado ganó los links a las
       secciones, el hero habla sólo de gestión y apareció la sección Funciones.

       Reemplaza al recorrido anterior (`recorrido/Recorrido.vue`), que sigue en el repo sin montar: volver a la página
       anterior es cambiar el componente en `views/Home.vue`.

       La medición es la misma: cada sección vista manda `scroll_bloque_visible` con su id (el píxel lo traduce a
       `ViewContent`), con el mismo criterio de «vista» que tenía Recorrido.vue; el botón de WhatsApp emite
       `cta_demo_tocado` (desde el 29/11/2026 no hay botón de la prueba: el único camino es escribir por WhatsApp). -->
  <div ref="raiz" class="lnd">
    <!-- La barra de la promo: fondo oscuro de marca, para que no se confunda con el encabezado blanco de abajo. No es
         parte del encabezado pegado: al bajar se va con la página. -->
    <p class="lnd-promo">
      <span class="lnd-promo__corto"><b class="lnd-promo__pildora">50 % off</b> los primeros 3 meses · {{ promo.prueba }}</span>
      <span class="lnd-promo__largo">
        <b class="lnd-promo__pildora">50 % off</b> {{ promo.descuento.replace('50 % de descuento ', '') }} · Probalo
        {{ promo.prueba }}, sin tarjeta
      </span>
    </p>
    <header class="lnd-encabezado">
      <div class="lnd-encabezado__dentro">
        <a class="lnd-encabezado__logo" href="/" aria-label="ComercioCity, inicio">
          <img :src="logotipo" alt="ComercioCity" width="320" height="74" />
        </a>
        <!-- Los links llevan a las secciones por su id. El click se resuelve a mano (ir_a_seccion) porque el scroll de
             la página vive en <main class="sitio-scroller">, no en el documento; el href queda para abrir en otra
             pestaña o sin JavaScript. -->
        <nav class="lnd-nav" aria-label="Secciones de la página">
          <a
            v-for="enlace in enlaces"
            :key="enlace.destino"
            :href="'#' + enlace.destino"
            @click="ir_a_seccion($event, enlace.destino)"
          >{{ enlace.etiqueta }}</a>
        </nav>
        <a
          class="lnd-encabezado__wa"
          aria-label="¿Dudas? Escribinos por WhatsApp"
          :href="cta_url"
          target="_blank"
          rel="noopener noreferrer"
          @click="emitir_evento('cta_demo_tocado', { desde: 'encabezado' })"
        >
          <icono-whatsapp color="#4ade80" />
          <span>¿Dudas? Escribinos</span>
        </a>
      </div>
    </header>

    <landing-hero :cta_url="cta_url" :emitir_evento="emitir_evento" />
    <prueba-social :emitir_evento="emitir_evento" />
    <funciones />
    <tres-partes />
    <antes-ahora :emitir_evento="emitir_evento" />
    <seccion-robotito />
    <testimonios :emitir_evento="emitir_evento" />
    <precios :cta_url="cta_url" :emitir_evento="emitir_evento" />
    <como-arrancas />
    <preguntas :emitir_evento="emitir_evento" />
    <cierre :cta_url="cta_url" :emitir_evento="emitir_evento" />

    <barra-fija :cta_url="cta_url" :visible="barra_visible && !cierre_visible" :emitir_evento="emitir_evento" />
  </div>
</template>

<script>
import './landing.css'
import IconoWhatsapp from './IconoWhatsapp.vue'
import LandingHero from './LandingHero.vue'
import PruebaSocial from './PruebaSocial.vue'
import Funciones from './Funciones.vue'
import TresPartes from './TresPartes.vue'
import AntesAhora from './AntesAhora.vue'
import SeccionRobotito from './SeccionRobotito.vue'
import Testimonios from './Testimonios.vue'
import Precios from './Precios.vue'
import ComoArrancas from './ComoArrancas.vue'
import Preguntas from './Preguntas.vue'
import Cierre from './Cierre.vue'
import BarraFija from './BarraFija.vue'
import { PROMO } from './datos'
import logotipo from '../../assets/marca/logotipo-comerciocity-oscuro.png'

/** Escalones del observador de secciones (ver `seccion_vista`): los mismos que Recorrido.vue. */
const UMBRALES = [0, 0.05, 0.1, 0.15, 0.2, 0.25, 0.3, 0.4, 0.5, 0.6, 0.75, 1]

/**
 * Los links del encabezado: `destino` es el id de la sección (existe en su componente: Funciones, TresPartes,
 * Testimonios y Precios) y viaja en el evento `nav_tocado`.
 */
const ENLACES = [
  { destino: 'funciones', etiqueta: 'Funciones' },
  { destino: 'soluciones', etiqueta: 'Soluciones' },
  { destino: 'casos-de-exito', etiqueta: 'Casos de éxito' },
  { destino: 'precios', etiqueta: 'Precios' },
]

export default {
  name: 'Landing',

  components: {
    IconoWhatsapp,
    LandingHero,
    PruebaSocial,
    Funciones,
    TresPartes,
    AntesAhora,
    SeccionRobotito,
    Testimonios,
    Precios,
    ComoArrancas,
    Preguntas,
    Cierre,
    BarraFija,
  },

  props: {
    /** URL del WhatsApp (texto precargado + referencia de la visita), armada por Home.vue. */
    cta_url: { type: String, required: true },
    /** Bus de eventos de Home.vue: emitir_evento(nombre, payload). */
    emitir_evento: { type: Function, default: function () {} },
  },

  data() {
    return {
      promo: PROMO,
      enlaces: ENLACES,
      logotipo,
      /** La barra fija se muestra cuando los botones del hero ya no están a la vista. */
      barra_visible: false,
      /** El cierre ya tiene su propio botón: mientras se ve, la barra flotante se esconde (sería el mismo botón dos veces). */
      cierre_visible: false,
      observador_secciones: null,
      observador_hero: null,
      observador_cierre: null,
    }
  },

  mounted() {
    this.observar_secciones()
    this.observar_botones_del_hero()
    this.observar_cierre()
  },

  beforeUnmount() {
    if (this.observador_secciones) {
      this.observador_secciones.disconnect()
      this.observador_secciones = null
    }
    if (this.observador_hero) {
      this.observador_hero.disconnect()
      this.observador_hero = null
    }
    if (this.observador_cierre) {
      this.observador_cierre.disconnect()
      this.observador_cierre = null
    }
  },

  methods: {
    /**
     * Lleva a una sección desde el encabezado. Con `scrollIntoView` el navegador respeta el `scroll-margin-top` de la
     * sección (así el encabezado pegado no le tapa el título) y busca solo el contenedor que scrollea. Con
     * «reducir movimiento» el salto es directo.
     *
     * @param {Event} evento Click del link (se frena el salto nativo del href).
     * @param {string} destino Id de la sección.
     * @returns {void}
     */
    ir_a_seccion(evento, destino) {
      this.emitir_evento('nav_tocado', { destino: destino })
      const seccion = document.getElementById(destino)
      if (!seccion || typeof seccion.scrollIntoView !== 'function') {
        return
      }
      evento.preventDefault()
      const sin_movimiento = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
      seccion.scrollIntoView({ behavior: sin_movimiento ? 'auto' : 'smooth', block: 'start' })
    },

    /**
     * Marca `cierre_visible` mientras el botón del cierre (o el pie, que viene justo después) está en pantalla.
     *
     * @returns {void}
     */
    observar_cierre() {
      const raiz = this.$refs.raiz
      const cierre = raiz && raiz.querySelector('.lnd-cierre__acciones')
      if (!cierre || typeof IntersectionObserver === 'undefined') {
        return
      }
      const self = this
      self.observador_cierre = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          self.cierre_visible = entrada.isIntersecting
        })
      })
      self.observador_cierre.observe(cierre)
    },

    /**
     * Reporta qué secciones vio el visitante, una vez por sección (`scroll_bloque_visible` → `ViewContent`). Las
     * secciones se marcan con `data-seccion="<id>"` en su raíz.
     *
     * @returns {void}
     */
    observar_secciones() {
      if (typeof IntersectionObserver === 'undefined') {
        return
      }
      const self = this
      self.observador_secciones = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          if (!entrada.isIntersecting || !self.seccion_vista(entrada)) {
            return
          }
          self.observador_secciones.unobserve(entrada.target)
          self.emitir_evento('scroll_bloque_visible', { bloque_id: entrada.target.getAttribute('data-seccion') })
        })
      }, { threshold: UMBRALES })

      const raiz = self.$refs.raiz
      if (!raiz) {
        return
      }
      raiz.querySelectorAll('[data-seccion]').forEach(function (nodo) {
        self.observador_secciones.observe(nodo)
      })
    },

    /**
     * ¿El visitante VIO esta sección? La mitad de la sección, o la mitad de la pantalla tapada por ella: lo que
     * ocurra con la más chica de las dos. Es el criterio de Recorrido.vue (desde el 13/10/2026): un
     * `threshold: 0.5` a secas nunca dispara en una sección más alta que dos pantallas.
     *
     * @param {IntersectionObserverEntry} entrada
     * @returns {boolean}
     */
    seccion_vista(entrada) {
      const alto_seccion = entrada.boundingClientRect.height
      if (!alto_seccion) {
        return false
      }
      const referencia = Math.min(window.innerHeight || alto_seccion, alto_seccion)
      return entrada.intersectionRect.height / referencia >= 0.5
    },

    /**
     * La barra fija aparece cuando los botones del hero salieron de la pantalla (para arriba). Sin
     * IntersectionObserver se muestra siempre.
     *
     * @returns {void}
     */
    observar_botones_del_hero() {
      const raiz = this.$refs.raiz
      const botones = raiz && raiz.querySelector('.lnd-hero__acciones')
      if (!botones || typeof IntersectionObserver === 'undefined') {
        this.barra_visible = true
        return
      }
      const self = this
      self.observador_hero = new IntersectionObserver(function (entradas) {
        entradas.forEach(function (entrada) {
          /* Solo cuando los botones quedaron ARRIBA: en una pantalla baja (un teléfono acostado) los
             botones pueden arrancar debajo del borde y la barra no tiene que aparecer de entrada. */
          self.barra_visible = !entrada.isIntersecting && entrada.boundingClientRect.top < 0
        })
      })
      self.observador_hero.observe(botones)
    },
  },
}
</script>
