<template>
  <!-- La barra de abajo que sigue al visitante (informe del 13/11/2026, §3.6). Desde el 29/11/2026 tiene un solo
       botón: escribir por WhatsApp (se sacó «Probalo 7 días gratis»). Es una píldora translucida y flotante, no una
       franja de borde a borde. Se esconde mientras el botón del hero está a la vista (lo decide Landing.vue) para no
       mostrar el mismo botón dos veces. El pie de la página reserva su alto (`--lnd-alto-barra`) para que no tape el
       final. -->
  <div class="lnd-fija" :class="{ 'lnd-fija--oculta': !visible }" :aria-hidden="visible ? 'false' : 'true'">
    <a
      class="lnd-fija__boton"
      :href="cta_url"
      target="_blank"
      rel="noopener noreferrer"
      :tabindex="visible ? 0 : -1"
      @click="emitir_evento('cta_demo_tocado', { desde: 'barra_fija' })"
    >
      <icono-whatsapp color="#ffffff" />
      <span>Escribinos por WhatsApp</span>
    </a>
  </div>
</template>

<script>
import IconoWhatsapp from './IconoWhatsapp.vue'

export default {
  name: 'BarraFija',

  components: { IconoWhatsapp },

  props: {
    cta_url: { type: String, required: true },
    visible: { type: Boolean, default: false },
    emitir_evento: { type: Function, default: function () {} },
  },
}
</script>
