<template>
  <!-- Preguntas frecuentes. <details> nativo: se abre con el teclado y con el lector de pantalla sin código propio.
       Las respuestas están en datos.js, con su fuente. El video de la historia está retirado de esta pregunta
       (2/12/2026: decía que la implementación es gratis) hasta que se regrabe. -->
  <section class="lnd-seccion" data-seccion="preguntas">
    <div class="lnd-contenedor">
      <h2 class="lnd-h2">Preguntas frecuentes</h2>
      <div class="lnd-faq">
        <details v-for="item in preguntas" :key="item.clave" @toggle="al_abrir(item, $event)">
          <summary>{{ item.pregunta }}</summary>
          <p class="lnd-faq__respuesta">{{ item.respuesta }}</p>
        </details>
      </div>
    </div>
  </section>
</template>

<script>
import { PREGUNTAS } from './datos'

export default {
  name: 'Preguntas',

  props: {
    emitir_evento: { type: Function, default: function () {} },
  },

  data() {
    return {
      preguntas: PREGUNTAS,
    }
  },

  methods: {
    /**
     * Telemetría de la página (el píxel la ignora): qué preguntas se abren.
     *
     * @param {object} item
     * @param {Event} evento
     */
    al_abrir(item, evento) {
      if (evento.target.open) {
        this.emitir_evento('pregunta_abierta', { pregunta: item.clave })
      }
    },
  },
}
</script>
