<template>
  <!-- El ÚNICO botón de acción de la landing (Lucas, 29/11/2026): escribir por WhatsApp. Desde ese día no hay
       botón de «Probalo 7 días gratis» ni enlace a la página de la prueba; la prueba la ofrece Martín por WhatsApp
       (con la frase «Hola, quiero probar ComercioCity» el admin marca el origen landing y le contesta con la oferta).

       Emite `cta_demo_tocado` con la sección (`desde`) → el píxel lo traduce a `Contact` + `CtaWhatsApp`. La URL
       trae el texto precargado y la referencia [CC:…] que arma Home.vue, igual que antes. -->
  <div class="lnd-botones">
    <a
      class="lnd-btn lnd-btn--pri"
      :href="cta_url"
      target="_blank"
      rel="noopener noreferrer"
      @click="on_whatsapp"
    >
      <icono-whatsapp color="#ffffff" />
      <span>{{ texto }}</span>
    </a>
  </div>
</template>

<script>
import IconoWhatsapp from './IconoWhatsapp.vue'

export default {
  name: 'BotonWhatsapp',

  components: { IconoWhatsapp },

  props: {
    /** URL de WhatsApp con el texto precargado y la referencia de la visita. */
    cta_url: { type: String, required: true },
    /** Sección desde la que se toca: viaja en el evento. */
    desde: { type: String, required: true },
    /** Texto del botón. */
    texto: { type: String, default: 'Escribinos por WhatsApp' },
    /** Bus de eventos de Home.vue. */
    emitir_evento: { type: Function, default: function () {} },
  },

  methods: {
    /** @returns {void} */
    on_whatsapp() {
      this.emitir_evento('cta_demo_tocado', { desde: this.desde })
    },
  },
}
</script>
