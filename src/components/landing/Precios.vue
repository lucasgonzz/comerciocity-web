<template>
  <!-- Lo que cuesta (oferta vigente v2 del 26/11/2026, todo en pesos y precio final, sin IVA). Tres bloques: 1) el sistema de
       gestión, con sus tres mensualidades por operaciones (en el teléfono, carrusel horizontal con puntos; desde 768 px,
       grilla); 2) «Sumale»: la tienda online y los agentes de IA; 3) la implementación asistida, de pago único (sólo «inversión mínima»: sin precio por producto ni combo).
       La cifra grande de cada mensualidad es la del descuento de los primeros 3 meses y se dice así al lado del monto.

       Las cifras vienen del admin (`GET landing/precios`, fuente única): al montarse se piden y, si responden bien, se usan;
       si falla o tarda más de 4 segundos, queda el respaldo de datos.js (ver `precios_desde_admin`). Es el destino del link
       «Precios» del encabezado. -->
  <section id="precios" class="lnd-seccion" data-seccion="precio">
    <div class="lnd-contenedor">
      <p class="lnd-eyebrow">Precios</p>
      <h2 class="lnd-h2">Lo que cuesta</h2>
      <p class="lnd-badge lnd-badge--prueba">Probalo 7 días gratis, sin tarjeta</p>

      <!-- 1. Gestión -->
      <h3 class="lnd-h3-planes lnd-h3-planes--primero">Sistema de gestión</h3>
      <span v-if="hay_descuento" class="lnd-badge">{{ descuento_texto }}</span>

      <ul ref="carril" class="lnd-planes" aria-label="Planes de gestión" @scroll.passive="al_desplazar">
        <li
          v-for="plan in planes"
          :key="plan.clave"
          class="lnd-plan"
          :class="{ 'lnd-plan--destacado': plan.destacado }"
        >
          <p class="lnd-plan__nombre">{{ plan.nombre }}</p>
          <p class="lnd-plan__ops">{{ plan.limite }}</p>
          <p class="lnd-plan__monto">{{ formatear(plan.promocional) }}<span> /mes</span></p>
          <p v-if="hay_descuento" class="lnd-plan__promo">con el {{ descuento.porcentaje }} % de descuento de los primeros {{ descuento.meses }} meses</p>
          <ul>
            <li>{{ plan.usuarios }} {{ plan.usuarios === 1 ? 'usuario incluido' : 'usuarios incluidos' }}</li>
            <li>Sistema completo, sin módulos aparte</li>
            <li v-if="plan.excedente">Operación extra, {{ formatear(plan.excedente) }}</li>
          </ul>
        </li>
      </ul>
      <div class="lnd-puntos">
        <button
          v-for="(plan, i) in planes"
          :key="plan.clave"
          type="button"
          :aria-label="'Ver el plan ' + plan.nombre"
          :aria-current="i === actual ? 'true' : 'false'"
          @click="ir_a(i)"
        ></button>
      </div>
      <p class="lnd-incluye lnd-incluye--planes">
        Operaciones = ventas, compras y gastos. Usuario adicional, {{ formatear(usuario_extra) }} por mes.
        Las mensualidades incluyen soporte por WhatsApp.
      </p>

      <!-- 2. Sumale: tienda y agentes -->
      <h3 class="lnd-h3-planes">Sumale</h3>
      <div class="lnd-oferta">
        <article class="lnd-oferta__item">
          <p class="lnd-oferta__rotulo">Tienda online</p>
          <h3>Tu local abierto las 24 horas</h3>
          <p class="lnd-oferta__monto">{{ formatear(tienda.mensual) }} <span>por mes</span></p>
          <p>Con tus mismos precios y tu mismo stock, sin cargar nada dos veces. Y publicás en Mercado Libre desde el mismo sistema.</p>
        </article>
        <article class="lnd-oferta__item">
          <p class="lnd-oferta__rotulo">Agentes de IA</p>
          <h3>Tu equipo, por WhatsApp</h3>
          <ul class="lnd-agentes">
            <li v-for="paquete in agentes" :key="paquete.nombre">
              <span>{{ paquete.nombre }}</span>
              <b>{{ formatear(paquete.mensual) }} <i>/mes</i></b>
            </li>
          </ul>
          <p class="lnd-oferta__nota">Incluye el agente de WhatsApp. Montos en pesos, se actualizan con la cotización del dólar.</p>
        </article>
      </div>

      <!-- 3. Implementación -->
      <h3 class="lnd-h3-planes">Implementación asistida</h3>
      <article class="lnd-oferta__item lnd-oferta__item--opcional lnd-impl">
        <!-- Decisión del 03/12/2026: sólo con cuánto se arranca y que el total se ve en la reunión. -->
        <div class="lnd-impl__montos">
          <p class="lnd-oferta__monto">Inversión mínima: USD {{ implementacion.para_arrancar_usd }} <span>(hoy {{ formatear(implementacion.para_arrancar) }}) · {{ implementacion.pago.toLowerCase() }} · no reembolsable</span></p>
          <p class="lnd-impl__anticipo">El total de la implementación depende de lo que necesite tu negocio: lo vemos juntos en la reunión.</p>
        </div>
        <ul>
          <li v-for="linea in implementacion.incluye" :key="linea">{{ linea }}</li>
        </ul>
      </article>

      <p class="lnd-incluye">
        <b>Precios finales, no se suma IVA.</b> La implementación asistida es un servicio aparte, de pago
        único: no forma parte de ningún plan.
      </p>

      <div class="lnd-precios__accion">
        <boton-whatsapp
          desde="precio"
          texto="Consultá tu plan por WhatsApp"
          :cta_url="cta_url"
          :emitir_evento="emitir_evento"
        />
      </div>
    </div>
  </section>
</template>

<script>
import BotonWhatsapp from './BotonWhatsapp.vue'
import { PLANES, PROMO, USUARIO_EXTRA, TIENDA, AGENTES, IMPLEMENTACION, formatear_pesos, precios_desde_admin } from './datos'
import { LANDING_PRECIOS_URL } from '../../config'

/** Cuánto se espera la respuesta del admin antes de quedarse con el respaldo de datos.js. */
const ESPERA_MAXIMA_MS = 4000

export default {
  name: 'Precios',

  components: { BotonWhatsapp },

  props: {
    /** El WhatsApp: el bloque de precio de la página anterior también lo ofrecía (`CtaWhatsApp` con `precio`). */
    cta_url: { type: String, required: true },
    emitir_evento: { type: Function, default: function () {} },
  },

  data() {
    return {
      /* Arrancan con el respaldo local; si el admin responde bien, `aplicar` los reemplaza. */
      planes: PLANES,
      usuario_extra: USUARIO_EXTRA,
      tienda: TIENDA,
      agentes: AGENTES,
      implementacion: IMPLEMENTACION,
      descuento: { porcentaje: 50, meses: 3 },
      /** Índice del plan que se ve en el carrusel del teléfono. */
      actual: 0,
      controlador: null,
      temporizador: null,
    }
  },

  computed: {
    /** ¿Hay una promo de bienvenida vigente (porcentaje y meses mayores a cero)? Sin ella no se muestra ningún texto de descuento. @returns {boolean} */
    hay_descuento() {
      return this.descuento.porcentaje > 0 && this.descuento.meses > 0
    },

    /** El rótulo del descuento (sale de la respuesta del admin, o de PROMO si se usa el respaldo). @returns {string} */
    descuento_texto() {
      if (this.descuento.porcentaje === 50 && this.descuento.meses === 3) {
        return PROMO.descuento
      }
      return this.descuento.porcentaje + ' % de descuento los primeros ' + this.descuento.meses + ' meses'
    },
  },

  mounted() {
    this.pedir_precios()
  },

  beforeUnmount() {
    this.cancelar_pedido()
  },

  methods: {
    formatear: formatear_pesos,

    /**
     * Pide los precios vigentes al admin. Si no llegan en 4 segundos, si la respuesta falla o si no es un contrato v2
     * válido, no se cambia nada: la página se queda con el respaldo local.
     *
     * @returns {void}
     */
    pedir_precios() {
      if (typeof fetch !== 'function' || !LANDING_PRECIOS_URL) {
        return
      }
      const self = this
      self.controlador = typeof AbortController === 'function' ? new AbortController() : null
      self.temporizador = setTimeout(function () {
        if (self.controlador) {
          self.controlador.abort()
        }
      }, ESPERA_MAXIMA_MS)
      fetch(LANDING_PRECIOS_URL, {
        headers: { Accept: 'application/json' },
        signal: self.controlador ? self.controlador.signal : undefined,
      })
        .then(function (respuesta) {
          return respuesta.ok ? respuesta.json() : null
        })
        .then(function (json) {
          const precios = precios_desde_admin(json)
          if (precios) {
            self.aplicar(precios)
          }
        })
        .catch(function () {
          /* Sin red, tiempo agotado o JSON roto: se queda con el respaldo. */
        })
        .then(function () {
          clearTimeout(self.temporizador)
          self.temporizador = null
        })
    },

    /**
     * Reemplaza las cifras de respaldo por las del admin.
     *
     * @param {object} precios Resultado de `precios_desde_admin`.
     * @returns {void}
     */
    aplicar(precios) {
      this.planes = precios.planes
      this.usuario_extra = precios.usuario_extra
      this.tienda = precios.tienda
      this.agentes = precios.agentes
      this.implementacion = precios.implementacion
      /* El descuento vigente es el que devuelve el admin, también si está apagado (porcentaje 0): no se vuelve a 50 %. */
      this.descuento = precios.descuento
    },

    /** Corta el pedido y su temporizador (al desmontar). */
    cancelar_pedido() {
      if (this.temporizador) {
        clearTimeout(this.temporizador)
        this.temporizador = null
      }
      if (this.controlador) {
        this.controlador.abort()
        this.controlador = null
      }
    },

    /** Marca el punto del plan más a la vista. */
    al_desplazar() {
      const carril = this.$refs.carril
      if (!carril || !carril.children.length) {
        return
      }
      const paso = carril.children[0].getBoundingClientRect().width + 12
      this.actual = Math.max(0, Math.min(this.planes.length - 1, Math.round(carril.scrollLeft / paso)))
    },

    /** @param {number} i */
    ir_a(i) {
      const carril = this.$refs.carril
      const tarjeta = carril && carril.children[i]
      if (tarjeta) {
        carril.scrollTo({ left: tarjeta.offsetLeft - carril.children[0].offsetLeft, behavior: 'smooth' })
      }
    },
  },
}
</script>
