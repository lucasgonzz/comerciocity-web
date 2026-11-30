<template>
  <!-- Las funciones que se usan todos los días (misión `landing-gestion-ordenada`, 30/11/2026): cinco tarjetas con ícono,
       título, una frase y viñetas, en una grilla de 3 + 2 en la compu y una columna en el teléfono. Es el destino del link
       «Funciones» del encabezado. El contenido sale de `FUNCIONES` (datos.js): para cambiar una función se edita ahí. -->
  <section id="funciones" class="lnd-seccion" data-seccion="funciones">
    <div class="lnd-contenedor">
      <p class="lnd-eyebrow">Funciones</p>
      <h2 class="lnd-h2">Lo que usás todos los días</h2>
      <p class="lnd-sub">Lo que hace falta para llevar el negocio, sin planillas sueltas ni cuadernos.</p>

      <ul class="lnd-funciones">
        <li v-for="funcion in funciones" :key="funcion.clave" class="lnd-funcion">
          <span class="lnd-funcion__icono" aria-hidden="true">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="icono_de(funcion.clave)"></svg>
          </span>
          <h3>{{ funcion.titulo }}</h3>
          <p>{{ funcion.texto }}</p>
          <ul class="lnd-funcion__puntos">
            <li v-for="punto in funcion.puntos" :key="punto">{{ punto }}</li>
          </ul>
        </li>
      </ul>
    </div>
  </section>
</template>

<script>
import { FUNCIONES } from './datos'

/**
 * El dibujo (contenido de un SVG de 24×24, trazo de 1,8) de cada función, por su `clave` de datos.js. Es markup propio
 * de este archivo (no viene de datos de afuera), por eso se inyecta con `v-html`. Una clave sin dibujo usa el genérico.
 */
const ICONOS = {
  arca: '<path d="M7 3h7l5 5v13H7z"/><path d="M14 3v5h5"/><path d="M9.5 15l2 2 3.5-4"/>',
  stock: '<path d="M3 8l9-5 9 5v8l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v8"/>',
  precios_proveedor: '<path d="M3 12V4h8l10 10-8 8z"/><circle cx="7.5" cy="8.5" r="1.3"/>',
  cuentas_corrientes: '<path d="M4 8h14l-3-3M20 16H6l3 3"/>',
  reportes: '<path d="M4 20V4M4 20h16"/><rect x="7" y="12" width="3" height="6"/><rect x="12" y="8" width="3" height="10"/><rect x="17" y="5" width="3" height="13"/>',
}

/** Dibujo de reserva para una función nueva todavía sin ícono: un círculo con un tilde. */
const ICONO_GENERICO = '<circle cx="12" cy="12" r="9"/><path d="M8.5 12.5l2.5 2.5 4.5-5"/>'

export default {
  name: 'Funciones',

  data() {
    return { funciones: FUNCIONES }
  },

  methods: {
    /**
     * @param {string} clave `clave` de la función.
     * @returns {string} Contenido del SVG.
     */
    icono_de(clave) {
      return ICONOS[clave] || ICONO_GENERICO
    },
  },
}
</script>
