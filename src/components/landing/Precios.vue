<template>
  <!-- Los precios (Lucas, 20/11/2026), en tres bloques que no se mezclan: 1) el sistema gratis, que lo ponés en marcha
       vos; 2) la implementación asistida, OPCIONAL, USD 400 pago único; 3) las tres mensualidades por operaciones
       (Inicial, Intermedio y Empresa, con las cifras de siempre, datos.js). En el teléfono, las mensualidades van en
       carrusel horizontal con puntos; desde 768 px, grilla. La cifra grande de cada mensualidad es la del descuento de
       los primeros 3 meses, y se dice así al lado del monto. -->
  <section class="lnd-seccion lnd-seccion--alt" data-seccion="precio">
    <div class="lnd-contenedor">
      <p class="lnd-eyebrow">Lo que cuesta</p>
      <h2 class="lnd-h2">Qué es gratis, qué es opcional y qué se paga por mes</h2>

      <div class="lnd-oferta">
        <article class="lnd-oferta__item">
          <p class="lnd-oferta__rotulo">Sistema gratis</p>
          <h3>Lo usás y lo configurás vos</h3>
          <p>
            El sistema de gestión es gratis y autogestionado: lo ponés en marcha por tu cuenta, sin implementación.
          </p>
        </article>
        <article class="lnd-oferta__item lnd-oferta__item--opcional">
          <p class="lnd-oferta__rotulo">Servicio opcional</p>
          <h3>Implementación asistida</h3>
          <p class="lnd-oferta__monto">USD {{ implementacion.precio_usd }} <span>{{ implementacion.pago.toLowerCase() }}</span></p>
          <ul>
            <li v-for="linea in implementacion.incluye" :key="linea">{{ linea }}</li>
          </ul>
        </article>
      </div>

      <h3 class="lnd-h3-planes">Mensualidades</h3>
      <span class="lnd-badge">{{ promo.descuento }}</span>

      <ul ref="carril" class="lnd-planes" aria-label="Planes" @scroll.passive="al_desplazar">
        <li
          v-for="plan in planes"
          :key="plan.clave"
          class="lnd-plan"
          :class="{ 'lnd-plan--destacado': plan.destacado }"
        >
          <p class="lnd-plan__nombre">{{ plan.nombre }}</p>
          <p class="lnd-plan__ops">{{ plan.limite }}</p>
          <p class="lnd-plan__monto">{{ formatear(plan.promocional) }}<span> /mes</span></p>
          <p class="lnd-plan__promo">{{ promo.junto_al_precio }}</p>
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

      <p class="lnd-incluye">
        <b>Precios finales, no se suma IVA.</b> Operaciones = ventas, compras y gastos. Usuario adicional,
        {{ formatear(usuario_extra) }} por mes. La tienda online y los agentes de IA se suman a cualquier plan.
        Las mensualidades incluyen soporte por WhatsApp. La implementación asistida es un servicio aparte, opcional
        y de pago único: no forma parte de ningún plan.
      </p>

      <div class="lnd-precios__accion">
        <botones-prueba
          desde="precio"
          texto_whatsapp="¿Dudas con el plan? Escribinos"
          :cta_url="cta_url"
          :emitir_evento="emitir_evento"
        />
      </div>
    </div>
  </section>
</template>

<script>
import BotonesPrueba from './BotonesPrueba.vue'
import { PLANES, PROMO, USUARIO_EXTRA, IMPLEMENTACION, formatear_pesos } from './datos'

export default {
  name: 'Precios',

  components: { BotonesPrueba },

  props: {
    /** El WhatsApp: el bloque de precio de la página anterior también lo ofrecía (`CtaWhatsApp` con `precio`). */
    cta_url: { type: String, required: true },
    emitir_evento: { type: Function, default: function () {} },
  },

  data() {
    return {
      planes: PLANES,
      promo: PROMO,
      usuario_extra: USUARIO_EXTRA,
      implementacion: IMPLEMENTACION,
      /** Índice del plan que se ve en el carrusel del teléfono. */
      actual: 0,
    }
  },

  methods: {
    formatear: formatear_pesos,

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
