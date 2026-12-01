<template>
  <!-- Pantalla 2 (misión `landing-gestion-ordenada`, 30/11/2026): UNA sola fila que se desplaza sola, de derecha a
       izquierda, con los logos de los clientes (todos los de la pared) intercalados con las reseñas de Google (estrellas,
       texto y el nombre del negocio). Arriba, el rótulo y el sello «★★★★★ en Google» con el enlace a la ficha: sin la
       cantidad de reseñas ni el promedio en número (pedido de Lucas). El video corto del sistema ya no está acá.

       La cinta es la lista duplicada (la segunda copia va `aria-hidden`) y se mueve con `translateX(-50%)`: al terminar la
       primera mitad, la segunda ocupa su lugar y el bucle no da saltos. Se frena al pasar el mouse o al enfocar un enlace.
       Con «reducir movimiento» no se anima: queda quieta y se recorre con el scroll horizontal. -->
  <section class="lnd-seccion lnd-seccion--alt lnd-clientes" data-seccion="clientes">
    <div class="lnd-contenedor">
      <h2 class="lnd-eyebrow">{{ negocios }}</h2>
      <a class="lnd-estrellas" :href="google.perfil" target="_blank" rel="noopener noreferrer">
        <b aria-hidden="true">★★★★★</b>
        <span>en Google</span>
        <span class="lnd-sr">Ver las reseñas de ComercioCity en Google</span>
      </a>
    </div>

    <div class="lnd-cinta" tabindex="0" role="region" aria-label="Clientes de ComercioCity y reseñas de Google">
      <ul class="lnd-cinta__pista">
        <li v-for="item in vuelta(0)" :key="item.clave" :class="clase_de(item)">
          <img
            v-if="item.tipo === 'logo'"
            :src="item.logo"
            :alt="item.nombre"
            width="320"
            height="320"
            loading="lazy"
            decoding="async"
          />
          <figure v-else class="lnd-resena">
            <p class="lnd-resena__estrellas" role="img" aria-label="5 estrellas en Google">★★★★★</p>
            <blockquote>{{ item.texto }}</blockquote>
            <figcaption>{{ item.negocio }} <span>· Google</span></figcaption>
          </figure>
        </li>
        <!-- La segunda copia, sólo para el bucle: los lectores de pantalla la saltean. -->
        <li v-for="item in vuelta(1)" :key="item.clave" :class="clase_de(item)" aria-hidden="true">
          <img
            v-if="item.tipo === 'logo'"
            :src="item.logo"
            alt=""
            width="320"
            height="320"
            loading="lazy"
            decoding="async"
          />
          <figure v-else class="lnd-resena">
            <p class="lnd-resena__estrellas">★★★★★</p>
            <blockquote>{{ item.texto }}</blockquote>
            <figcaption>{{ item.negocio }} <span>· Google</span></figcaption>
          </figure>
        </li>
      </ul>
    </div>

    <!-- Segunda fila (misión `landing-fila-tiendas`, 1/12/2026): las tiendas online de los clientes que tienen e-commerce
         (`tiendas_de_clientes`, que ya deja afuera las apagadas). Cada tarjeta abre la tienda en una pestaña nueva. Misma
         cinta que la de arriba: se mueve sola, y al terminar la primera mitad la segunda copia ocupa su lugar y vuelve a
         empezar sin saltos. -->
    <p class="lnd-cinta__rotulo">Y varios ya venden por internet. Entrá a sus tiendas:</p>
    <div class="lnd-cinta lnd-cinta--tiendas" tabindex="-1" role="region" aria-label="Tiendas online de clientes de ComercioCity">
      <ul class="lnd-cinta__pista">
        <li v-for="tienda in vuelta_tiendas(0)" :key="tienda.clave" class="lnd-cinta__tienda">
          <a :href="tienda.url" target="_blank" rel="noopener noreferrer">
            <img v-if="tienda.logo" :src="tienda.logo" alt="" width="320" height="320" loading="lazy" decoding="async" />
            <span v-else class="lnd-cinta__inicial" aria-hidden="true">{{ tienda.nombre.charAt(0) }}</span>
            <span class="lnd-cinta__tienda-datos">
              <b>{{ tienda.nombre }}</b>
              <small>{{ tienda.rubro }}</small>
            </span>
            <span class="lnd-sr">(se abre en una pestaña nueva)</span>
          </a>
        </li>
        <!-- La segunda copia, sólo para el bucle: sin foco ni lectores de pantalla. -->
        <li v-for="tienda in vuelta_tiendas(1)" :key="tienda.clave" class="lnd-cinta__tienda" aria-hidden="true">
          <a :href="tienda.url" target="_blank" rel="noopener noreferrer" tabindex="-1">
            <img v-if="tienda.logo" :src="tienda.logo" alt="" width="320" height="320" loading="lazy" decoding="async" />
            <span v-else class="lnd-cinta__inicial">{{ tienda.nombre.charAt(0) }}</span>
            <span class="lnd-cinta__tienda-datos">
              <b>{{ tienda.nombre }}</b>
              <small>{{ tienda.rubro }}</small>
            </span>
          </a>
        </li>
      </ul>
    </div>
  </section>
</template>

<script>
import { logos_clientes, tiendas_de_clientes } from '../recorrido/clientes'
import { GOOGLE, NEGOCIOS_QUE_LO_USAN, RESENAS_GOOGLE } from './datos'

/**
 * Arma la lista de la cinta: todos los logos de la pared de clientes con una reseña de Google cada tantos logos, de modo
 * que las cuatro queden repartidas a lo largo de la fila.
 *
 * @param {Array<{id: string, nombre: string, logo: string}>} logos Logos de `recorrido/clientes.js` (los de la pared).
 * @param {Array<{autor: string, negocio: string, texto: string}>} resenas Las reseñas de Google.
 * @returns {Array<object>} Ítems `{ clave, tipo: 'logo'|'resena', ... }`, en el orden en que se ven.
 */
function armar_cinta(logos, resenas) {
  const lista = []
  /* Un logo cada «salto» y, después de cada tramo, una reseña: así quedan parejas aunque cambie la cantidad de logos. */
  const salto = Math.ceil(logos.length / resenas.length)
  logos.forEach(function (logo, indice) {
    lista.push({ clave: 'logo-' + logo.id, tipo: 'logo', nombre: logo.nombre, logo: logo.logo })
    if ((indice + 1) % salto === 0 || indice === logos.length - 1) {
      const resena = resenas[Math.min(Math.floor(indice / salto), resenas.length - 1)]
      if (!lista.some(function (item) { return item.clave === 'resena-' + resena.autor })) {
        lista.push({ clave: 'resena-' + resena.autor, tipo: 'resena', negocio: resena.negocio, texto: resena.texto })
      }
    }
  })
  return lista
}

export default {
  name: 'PruebaSocial',

  props: {
    emitir_evento: { type: Function, default: function () {} },
  },

  data() {
    return {
      negocios: NEGOCIOS_QUE_LO_USAN,
      google: GOOGLE,
      items: armar_cinta(logos_clientes, RESENAS_GOOGLE),
      /* Sólo los clientes con e-commerce activo (ver recorrido/clientes.js). */
      tiendas: tiendas_de_clientes,
    }
  },

  methods: {
    /**
     * Una de las dos copias de la lista (la segunda sólo sirve para el bucle). Las claves de la segunda llevan sufijo
     * para que Vue no las repita.
     *
     * @param {number} copia 0 o 1.
     * @returns {Array<object>}
     */
    vuelta(copia) {
      return this.items.map(function (item) {
        return Object.assign({}, item, { clave: item.clave + '-' + copia })
      })
    },

    /**
     * Una de las dos copias de la fila de tiendas (la segunda sólo sirve para el bucle), con claves distintas.
     *
     * @param {number} copia 0 o 1.
     * @returns {Array<object>}
     */
    vuelta_tiendas(copia) {
      return this.tiendas.map(function (tienda) {
        return Object.assign({}, tienda, { clave: tienda.id + '-' + copia })
      })
    },

    /** @param {{tipo: string}} item @returns {string} */
    clase_de(item) {
      return item.tipo === 'logo' ? 'lnd-cinta__logo' : 'lnd-cinta__resena'
    },
  },
}
</script>
