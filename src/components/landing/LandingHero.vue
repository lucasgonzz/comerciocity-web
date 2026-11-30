<template>
  <!-- Pantalla 1 (misión `landing-gestion-ordenada`, 30/11/2026): el SISTEMA DE GESTIÓN. A la izquierda, el problema
       nombrado con una frase propia («Tu negocio, por fin en orden.»), la bajada, el botón de WhatsApp y el precio; a la
       derecha, una notebook con la pantalla del sistema (HeroPantalla.vue), como las páginas de Contagram y Contabilium.
       La tienda online y los agentes aparecen más abajo («Un sistema, tres partes»): el hero es sólo gestión. -->
  <section class="lnd-hero" data-seccion="hero">
    <div class="lnd-hero__grilla">
      <div class="lnd-hero__texto">
        <p class="lnd-eyebrow">Sistema de gestión para ferreterías, corralones y distribuidoras</p>
        <h1>Tu negocio, <span class="lnd-acento">por fin en orden.</span></h1>
        <p class="lnd-sub">
          Facturás con ARCA, controlás el stock de cada sucursal y sabés quién te debe, desde un solo lugar.
          <b>Simple, rápido y pensado para el mostrador.</b>
        </p>
        <!-- Se observa desde Landing.vue: mientras este botón está a la vista, la barra fija de abajo no se
             muestra (serían los mismos dos botones dos veces en la misma pantalla). -->
        <div class="lnd-hero__acciones">
          <boton-whatsapp desde="hero" :cta_url="cta_url" :emitir_evento="emitir_evento" />
        </div>
        <ul class="lnd-checks">
          <li>Probalo 7 días gratis · Sin tarjeta</li>
        </ul>
        <p class="lnd-precio-linea">
          Mensualidades desde <b>{{ precio_desde }} por mes</b> {{ promo }}
        </p>
      </div>

      <div class="lnd-hero__visual">
        <hero-pantalla />
      </div>
    </div>
  </section>
</template>

<script>
import BotonWhatsapp from './BotonWhatsapp.vue'
import HeroPantalla from './HeroPantalla.vue'
import { PLANES, PROMO, formatear_pesos } from './datos'

export default {
  name: 'LandingHero',

  components: { BotonWhatsapp, HeroPantalla },

  props: {
    cta_url: { type: String, required: true },
    emitir_evento: { type: Function, default: function () {} },
  },

  data() {
    return {
      promo: PROMO.junto_al_precio,
    }
  },

  computed: {
    /**
     * El plan más barato, con la cifra que muestra la sección de precios (la promocional: ver datos.js).
     *
     * @returns {string} "$27.950"
     */
    precio_desde() {
      let minimo = null
      PLANES.forEach(function (plan) {
        if (minimo === null || plan.promocional < minimo) {
          minimo = plan.promocional
        }
      })
      return formatear_pesos(minimo)
    },
  },
}
</script>
