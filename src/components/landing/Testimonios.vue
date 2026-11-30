<template>
  <!-- Cuatro testimonios a la vista y el resto detrás de «Ver más». Es el destino del link «Casos de éxito». Los videos, las miniaturas y los títulos salen de
       `recorrido/testimonios.js` (la fuente de siempre): el titular de cada tarjeta es el título del clip, que es lo
       que la persona dice en el video. Cada video se baja recién al tocarlo, y uno solo suena a la vez. -->
  <section ref="seccion" id="casos-de-exito" class="lnd-seccion lnd-seccion--alt" data-seccion="testimonios">
    <div class="lnd-contenedor">
      <p class="lnd-eyebrow">Lo cuentan ellos</p>
      <h2 class="lnd-h2">Negocios como el tuyo</h2>

      <!-- Los cuatro destacados. La tarjeta cerrada se ve IGUAL que la abierta: la portada (el cuadro de la persona
           hablando) ocupa el ancho de la tarjeta en 9:16, con el botón de play al centro; al tocar, el video ocupa ese mismo
           lugar y usa la portada como póster. Abajo, el título del clip y quién lo dice. -->
      <ul class="lnd-casos">
        <li
          v-for="item in destacados"
          :key="item.clip.id"
          class="lnd-caso"
          :class="{ 'lnd-caso--abierto': reproduciendo === item.clip.id }"
        >
          <video
            v-if="reproduciendo === item.clip.id"
            class="lnd-caso__video"
            :src="item.clip.url + '#t=0.001'"
            :poster="item.portada"
            :aria-label="'Testimonio de ' + item.persona + ': ' + item.clip.titulo"
            controls
            autoplay
            playsinline
            preload="none"
            @play="al_reproducir($event, item.clip.id)"
          ></video>
          <button
            v-else
            type="button"
            class="lnd-testi__portada"
            :aria-label="'Reproducir el testimonio de ' + item.persona + ', de ' + item.negocio"
            @click="reproducir(item.clip.id)"
          >
            <img :src="item.portada" alt="" width="540" height="960" loading="lazy" decoding="async" />
            <span class="lnd-video__play" aria-hidden="true">
              <span><svg viewBox="0 0 24 24"><path d="M6 4l15 8-15 8z" fill="#0b84f8" /></svg></span>
            </span>
          </button>
          <div class="lnd-caso__texto">
            <p class="lnd-testi__titulo">{{ item.clip.titulo }}</p>
            <p class="lnd-testi__quien">{{ item.persona }} · {{ item.negocio }}, {{ item.rubro_corto }}</p>
          </div>
        </li>
      </ul>

      <button
        type="button"
        class="lnd-ver-mas"
        :aria-expanded="mas_abierto ? 'true' : 'false'"
        aria-controls="lnd-testimonios-mas"
        @click="alternar_mas"
      >
        {{ mas_abierto ? 'Ver menos' : 'Ver más videos de clientes →' }}
      </button>

      <div v-show="mas_abierto" id="lnd-testimonios-mas">
        <template v-for="grupo in resto" :key="grupo.id">
          <p class="lnd-mas-negocio">{{ grupo.persona }} · {{ grupo.negocio }}</p>
          <ul class="lnd-testis lnd-testis--mas">
            <li
              v-for="clip in grupo.clips"
              :key="clip.id"
              class="lnd-testi"
              :class="{ 'lnd-testi--abierto': reproduciendo === clip.id }"
            >
              <video
                v-if="reproduciendo === clip.id"
                class="lnd-testi__video"
                :class="{ 'lnd-testi__video--apaisado': clip.entrevista }"
                :src="clip.url + '#t=0.001'"
                :poster="clip.poster"
                :aria-label="'Testimonio de ' + grupo.persona + ': ' + clip.titulo"
                controls
                autoplay
                playsinline
                :preload="clip.entrevista ? 'none' : 'metadata'"
                @play="al_reproducir($event, clip.id)"
              ></video>
              <button
                v-else
                type="button"
                class="lnd-testi__mini"
                :aria-label="'Reproducir: ' + clip.titulo"
                @click="reproducir(clip.id)"
              >
                <img :src="clip.poster" alt="" loading="lazy" decoding="async" />
              </button>
              <div>
                <p class="lnd-testi__titulo">{{ clip.titulo }}</p>
                <p class="lnd-testi__quien">{{ duracion(clip.segundos) }}</p>
              </div>
            </li>
          </ul>
        </template>
      </div>
    </div>
  </section>
</template>

<script>
import { testimonios, duracion } from '../recorrido/testimonios'
import { pausar_otros } from '../../videos/reproduccion'
import { TESTIMONIOS_DESTACADOS } from './datos'

/** Las portadas nuevas, por glob: si falta alguna, `portada_de` cae en la miniatura de siempre. */
const PORTADAS = import.meta.glob('../../assets/testimonios/portada-*.webp', { eager: true, import: 'default' })

/**
 * El rubro, corto, para la línea de quién lo dice («ferretería en Matheu»). Sale del `rubro` de testimonios.js
 * con la primera letra en minúscula.
 *
 * @param {string} rubro
 * @returns {string}
 */
function rubro_corto(rubro) {
  const texto = String(rubro || '')
  return texto.charAt(0).toLowerCase() + texto.slice(1)
}

/**
 * La portada de un clip destacado: el cuadro de la persona hablando (`portada-<negocio>-<nn>.webp`), que se deduce del id del
 * clip (`test-ferretotal-03-antes-10-minutos...` → `ferretotal-03`). Por literal, para que Vite emita el asset en el build.
 * Si un clip no tiene portada propia, usa su miniatura de siempre.
 *
 * @param {string} id_clip Id del clip (`recorrido/testimonios.js`).
 * @returns {string} URL de la imagen.
 */
function portada_de(id_clip) {
  const partes = /^test-(.+?-\d\d)-/.exec(id_clip)
  const nombre = partes ? partes[1] : ''
  const encontrada = PORTADAS[`../../assets/testimonios/portada-${nombre}.webp`]
  return encontrada || new URL(`../../assets/testimonios/${id_clip}.webp`, import.meta.url).href
}

export default {
  name: 'Testimonios',

  props: {
    emitir_evento: { type: Function, default: function () {} },
  },

  data() {
    return {
      /** id del clip que se está reproduciendo, o null. */
      reproduciendo: null,
      mas_abierto: false,
      /** Último clip reportado: un pausa y play del mismo no cuenta dos veces. */
      evento_emitido: null,
    }
  },

  computed: {
    /** Los cuatro negocios a la vista, cada uno con su clip destacado y su portada. @returns {Array} */
    destacados() {
      const lista = []
      TESTIMONIOS_DESTACADOS.forEach(function (id) {
        const negocio = testimonios.find(function (t) { return t.id === id })
        if (!negocio) {
          return
        }
        const clip = negocio.clips.find(function (c) { return c.id === negocio.destacado_id }) || negocio.clips[0]
        if (!clip) {
          return
        }
        lista.push({
          portada: portada_de(clip.id),
          negocio: negocio.negocio,
          persona: negocio.persona,
          rubro_corto: rubro_corto(negocio.rubro),
          clip: clip,
        })
      })
      return lista
    },

    /**
     * Todo lo demás, agrupado por negocio: los clips que no están a la vista y las entrevistas completas.
     *
     * @returns {Array<{id: string, negocio: string, persona: string, clips: Array}>}
     */
    resto() {
      const vistos = this.destacados.map(function (d) { return d.clip.id })
      const grupos = []
      testimonios.forEach(function (negocio) {
        const clips = negocio.clips.filter(function (c) { return vistos.indexOf(c.id) === -1 })
        if (negocio.entrevista) {
          clips.push(Object.assign({ entrevista: true }, negocio.entrevista))
        }
        if (clips.length) {
          grupos.push({ id: negocio.id, negocio: negocio.negocio, persona: negocio.persona, clips: clips })
        }
      })
      return grupos
    },
  },

  beforeUnmount() {
    this.pausar_videos()
  },

  methods: {
    duracion,

    /** @param {string} id */
    reproducir(id) {
      this.pausar_videos()
      this.reproduciendo = id
      /* El botón que tenía el foco desaparece: el foco pasa al reproductor nuevo. */
      this.$nextTick(() => {
        const video = this.$refs.seccion && this.$refs.seccion.querySelector('video[autoplay]')
        if (video) video.focus()
      })
    },

    /** @returns {void} */
    alternar_mas() {
      this.mas_abierto = !this.mas_abierto
      if (this.mas_abierto) {
        this.emitir_evento('testimonio_abierto', { negocio: 'ver_mas' })
      }
    },

    /** Uno solo suena a la vez en toda la página; el evento sale una vez por clip. */
    al_reproducir(evento, id) {
      pausar_otros(evento.target, evento.target.ownerDocument)
      if (this.evento_emitido !== id) {
        this.emitir_evento('testimonio_reproducido', { clip: id })
        this.evento_emitido = id
      }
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
