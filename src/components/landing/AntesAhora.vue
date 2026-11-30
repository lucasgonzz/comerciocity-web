<template>
  <!-- «Antes y ahora» (misión `landing-gestion-ordenada`, 30/11/2026): cuatro casos, cada uno con UN video vertical del reel
       de Lucas que muestra el antes y el ahora. La tarjeta muestra el póster con el botón de play (como los testimonios);
       el <video> se monta recién al tocar (preload="none"), así no se baja nada de entrada. Uno solo suena a la vez en toda
       la página (`pausar_otros`). -->
  <section ref="seccion" class="lnd-seccion lnd-seccion--alt" data-seccion="antes_ahora">
    <div class="lnd-contenedor">
      <p class="lnd-eyebrow">Lo que cambia en tu día</p>
      <h2 class="lnd-h2">Antes y ahora</h2>

      <ul class="lnd-aa">
        <li
          v-for="caso in casos"
          :key="caso.clave"
          class="lnd-aa__item"
          :class="{ 'lnd-aa__item--abierto': reproduciendo === caso.clave }"
        >
          <div class="lnd-aa__media">
            <video
              v-if="reproduciendo === caso.clave"
              class="lnd-aa__video"
              :src="caso.video"
              :poster="caso.poster"
              :aria-label="'Video: ' + caso.titulo + '. Antes y ahora'"
              controls
              autoplay
              playsinline
              preload="none"
              @play="al_reproducir"
            ></video>
            <button
              v-else
              type="button"
              class="lnd-aa__poster"
              :aria-label="'Reproducir el video: ' + caso.titulo + ', antes y ahora'"
              @click="reproducir(caso.clave)"
            >
              <img :src="caso.poster" alt="" width="540" height="960" loading="lazy" decoding="async" />
              <span class="lnd-aa__play" aria-hidden="true">
                <span><svg viewBox="0 0 24 24"><path d="M6 4l15 8-15 8z" fill="#0b84f8" /></svg></span>
              </span>
              <span class="lnd-aa__chip" aria-hidden="true">Antes <i>→</i> Ahora</span>
            </button>
          </div>
          <div class="lnd-aa__txt">
            <h3>{{ caso.titulo }}</h3>
            <p><b>Antes:</b> {{ caso.antes }}</p>
            <p><b class="lnd-aa__ahora">Ahora:</b> {{ caso.ahora }}</p>
            <span class="lnd-etiqueta">{{ caso.parte }}</span>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<script>
import { ANTES_AHORA } from './datos'
import { pausar_otros } from '../../videos/reproduccion'

/**
 * El póster de cada caso (cuadro del video), por literal: Vite necesita ver el patrón para emitir los assets en el build
 * (con una ruta armada por concatenación, en producción quedan rotas aunque en desarrollo se vean).
 *
 * @param {string} clave `clave` del caso.
 * @returns {string} URL del `aa-<clave>.webp`.
 */
function poster_de(clave) {
  return new URL(`../../assets/landing/aa-${clave}.webp`, import.meta.url).href
}

export default {
  name: 'AntesAhora',

  props: {
    emitir_evento: { type: Function, default: function () {} },
  },

  data() {
    return {
      /** `clave` del caso que se está reproduciendo, o null. */
      reproduciendo: null,
      casos: ANTES_AHORA.map(function (caso) {
        return Object.assign({}, caso, { poster: poster_de(caso.clave) })
      }),
    }
  },

  beforeUnmount() {
    this.pausar_videos()
  },

  methods: {
    /**
     * Cambia el póster por el reproductor y lo arranca (con el toque del visitante, así el audio puede sonar).
     *
     * @param {string} clave `clave` del caso.
     * @returns {void}
     */
    reproducir(clave) {
      this.pausar_videos()
      this.reproduciendo = clave
      this.emitir_evento('antes_ahora_video', { caso: clave })
      /* El botón que tenía el foco desaparece: el foco pasa al reproductor nuevo. */
      this.$nextTick(() => {
        const video = this.$refs.seccion && this.$refs.seccion.querySelector('video[autoplay]')
        if (video) video.focus()
      })
    },

    /** Un solo audio a la vez en toda la página (el mismo criterio que los testimonios). */
    al_reproducir(evento) {
      pausar_otros(evento.target, evento.target.ownerDocument)
    },

    /** @returns {void} */
    pausar_videos() {
      /* `$refs.seccion` y no `$el`: el template empieza con un comentario, así que `$el` no es la sección (Vue 3 arma un
         fragmento) y `querySelector` no existía: el foco no pasaba al video ni se pausaba al desmontar. */
      if (!this.$refs.seccion) {
        return
      }
      this.$refs.seccion.querySelectorAll('video').forEach(function (video) {
        video.pause()
      })
    },
  },
}
</script>
