<template>
  <!-- La demostración de Robotito (misión `landing-gestion-ordenada`, 30/11/2026): una animación en bucle de ~15 segundos,
       hecha en HTML/CSS con un temporizador (no es un video), sobre una mini ventana del sistema ARMADA PARA EL EJEMPLO (los
       clientes y los montos son inventados; no es el sistema real). La persona le pregunta a Soporte «¿Cómo cargo el pago de
       un cliente?» y Robotito le señala, paso a paso, dónde tocar: Clientes → el cliente → Cargar pago → Guardar.

       Es el recorrido real de Robotito (empresa 4.3.46 en adelante): le preguntás a Soporte cómo se hace algo y te guía
       sobre tu propia pantalla.

       Comportamiento: se pausa cuando la animación no está a la vista (IntersectionObserver) y cuando la pestaña está oculta
       (visibilitychange); con «reducir movimiento» no anima: muestra el cuadro final con la lista de pasos; los temporizadores
       se limpian al desmontar. Sólo se animan `transform` y `opacity`.

       Accesibilidad: el dibujo va `aria-hidden`; la lista de pasos de abajo (visible) cuenta lo mismo con texto. -->
  <div ref="raiz" class="lnd-rd">
    <div class="lnd-rd__marco" aria-hidden="true">
      <div class="lnd-rd__ventana">
        <!-- Barra lateral del sistema. -->
        <aside class="lnd-rd__lateral">
          <p class="lnd-rd__marca">ComercioCity</p>
          <ul>
            <li v-for="modulo in modulos" :key="modulo" :class="{ 'lnd-rd__modulo--activo': modulo === 'Clientes' && paso >= 3 }">
              <i></i>{{ modulo }}
            </li>
          </ul>
        </aside>

        <!-- Contenido principal: cambia con el paso. -->
        <div class="lnd-rd__principal">
          <p class="lnd-rd__titulo">{{ titulo_de_pantalla }}</p>

          <!-- Inicio (antes de entrar a Clientes). -->
          <div v-if="paso < 3" class="lnd-rd__pantalla">
            <div class="lnd-rd__esqueleto"><i></i><i></i><i></i></div>
            <div class="lnd-rd__esqueleto lnd-rd__esqueleto--ancho"><i></i><i></i></div>
          </div>

          <!-- Lista de clientes. -->
          <div v-else-if="paso === 3" class="lnd-rd__pantalla">
            <div v-for="cliente in clientes" :key="cliente.nombre" class="lnd-rd__fila" :class="{ 'lnd-rd__fila--meta': cliente.meta }">
              <span class="lnd-rd__avatar">{{ cliente.iniciales }}</span>
              <span class="lnd-rd__nombre">{{ cliente.nombre }}</span>
              <b :class="{ 'lnd-rd__debe': cliente.debe }">{{ cliente.saldo }}</b>
            </div>
          </div>

          <!-- Ficha del cliente (y, encima, el formulario del pago). -->
          <div v-else class="lnd-rd__pantalla">
            <div class="lnd-rd__ficha">
              <span class="lnd-rd__avatar lnd-rd__avatar--grande">FL</span>
              <div>
                <p class="lnd-rd__ficha-nombre">Ferretería López</p>
                <p class="lnd-rd__ficha-cc">Cuenta corriente</p>
                <p class="lnd-rd__ficha-saldo" :class="{ 'lnd-rd__ficha-saldo--ok': paso === 6 }">
                  {{ paso === 6 ? 'Saldo $0' : 'Debe $148.500' }}
                </p>
              </div>
              <span class="lnd-rd__boton lnd-rd__boton--cargar">Cargar pago</span>
            </div>
            <div class="lnd-rd__esqueleto lnd-rd__esqueleto--ancho"><i></i><i></i></div>
          </div>

          <!-- Formulario del pago. -->
          <div v-if="paso === 5" class="lnd-rd__modal">
            <p class="lnd-rd__modal-titulo">Cargar pago</p>
            <p class="lnd-rd__campo-rotulo lnd-rd__campo-rotulo--importe">Importe</p>
            <p class="lnd-rd__campo lnd-rd__campo--importe">$148.500</p>
            <p class="lnd-rd__campo-rotulo lnd-rd__campo-rotulo--medio">Medio de pago</p>
            <p class="lnd-rd__campo lnd-rd__campo--medio">Efectivo</p>
            <span class="lnd-rd__boton lnd-rd__boton--guardar">Guardar</span>
          </div>

          <!-- Aviso de que quedó cargado. -->
          <p v-if="paso === 6" class="lnd-rd__aviso"><span>✓</span> Pago cargado. Saldo $0</p>
        </div>

        <!-- Soporte: la pregunta y la respuesta de Robotito (pasos 0 y 1). -->
        <div v-if="paso <= 1" class="lnd-rd__chat">
          <p class="lnd-rd__chat-titulo">Soporte</p>
          <p class="lnd-rd__burbuja lnd-rd__burbuja--yo">¿Cómo cargo el pago de un cliente?</p>
          <div v-if="paso === 1" class="lnd-rd__respuesta">
            <robotito class="lnd-rd__avatar-robot" pose="saludo" />
            <p class="lnd-rd__burbuja lnd-rd__burbuja--robot">Te muestro. Tocá acá <span aria-hidden="true">👇</span></p>
          </div>
        </div>

        <!-- Robotito con su globo, abajo, desde que arranca la guía (pasos 2 a 6). -->
        <div v-if="paso >= 2" class="lnd-rd__guia">
          <robotito class="lnd-rd__robot" pose="senalar" />
          <p class="lnd-rd__globo">{{ texto_del_globo }}</p>
        </div>

        <!-- El anillo que marca dónde tocar (uno por paso, sólo opacity/transform) y el cursor que viaja hasta ahí. -->
        <span
          v-for="(ancla, indice) in anclas"
          :key="'anillo-' + indice"
          class="lnd-rd__anillo"
          :class="{ 'lnd-rd__anillo--visible': paso === indice + 2 }"
          :style="estilo_anillo(ancla)"
        ></span>
        <span class="lnd-rd__cursor" :class="{ 'lnd-rd__cursor--visible': paso >= 2 && paso <= 5, 'lnd-rd__cursor--clic': clic }" :style="estilo_cursor">
          <svg viewBox="0 0 24 24"><path d="M5 3l14 8-6.2 1.6L9.6 19z" fill="#fff" stroke="#182a5b" stroke-width="1.6" stroke-linejoin="round" /></svg>
        </span>
      </div>
    </div>

    <!-- Los mismos pasos, con texto: la lista que leen los lectores de pantalla y la que se ve sin animación. El paso que
         se está mostrando se resalta. -->
    <ol class="lnd-rd__pasos" aria-label="Cómo cargar el pago de un cliente, paso a paso">
      <li v-for="(texto, indice) in pasos" :key="texto" :class="{ 'lnd-rd__pasos--activo': animando && paso === indice + 2 }">
        <span aria-hidden="true">{{ indice + 1 }}</span>{{ texto }}
      </li>
    </ol>
  </div>
</template>

<script>
import Robotito from './Robotito.vue'

/** Los módulos de la barra lateral de la ventana de ejemplo. */
const MODULOS = ['Listado', 'Vender', 'Clientes', 'Compras', 'Reportes']

/** Clientes inventados de la lista de ejemplo (el que se toca es el primero). */
const CLIENTES = [
  { nombre: 'Ferretería López', iniciales: 'FL', saldo: 'Debe $148.500', debe: true, meta: true },
  { nombre: 'Corralón Norte', iniciales: 'CN', saldo: '$0', debe: false },
  { nombre: 'Pinturas del Centro', iniciales: 'PC', saldo: 'Debe $52.300', debe: true },
  { nombre: 'Distribuidora Sur', iniciales: 'DS', saldo: '$0', debe: false },
]

/** Los cuatro pasos que se muestran (también como lista de texto). */
const PASOS = ['Entrá a Clientes', 'Elegí al cliente', 'Tocá Cargar pago', 'Poné el importe y tocá Guardar']

/** El texto del globo de Robotito en cada paso de la guía (pasos 2 a 6 de la animación). */
const GLOBOS = {
  2: '1. Entrá a Clientes',
  3: '2. Elegí a Ferretería López',
  4: '3. Tocá Cargar pago',
  5: '4. Poné el importe y tocá Guardar',
  6: '¡Listo! El pago quedó cargado.',
}

/**
 * Dónde está lo que se toca en cada paso 2 a 5, en «unidades» de la ventana de 60 × 40 (ver el CSS `.lnd-rd__ventana`): el
 * rectángulo del anillo (x, y, ancho, alto). El cursor apunta a un punto dentro de cada uno. Si se mueve el diseño de la
 * ventana en landing.css, se actualizan estos números.
 */
const ANCLAS = [
  { x: 0.5, y: 15.9, ancho: 11, alto: 5 },
  { x: 12, y: 8.6, ancho: 46.4, alto: 5.6 },
  { x: 40.2, y: 9.4, ancho: 16.8, alto: 5.4 },
  { x: 37.4, y: 24.4, ancho: 14, alto: 5.2 },
]

/** Cuánto dura cada paso (ms): 0 pregunta, 1 respuesta, 2 a 5 la guía, 6 el pago cargado. Suman unos 15 s con la pausa final. */
const DURACIONES = [1700, 1900, 2300, 2500, 2500, 2700, 2600]

/**
 * Un número de unidades de la ventana como longitud CSS (la unidad `--lnd-u` se define en landing.css).
 *
 * @param {number} cantidad Unidades.
 * @returns {string} Por ejemplo `calc(var(--lnd-u) * 12.5)`.
 */
function unidades(cantidad) {
  return 'calc(var(--lnd-u) * ' + cantidad + ')'
}

export default {
  name: 'RobotitoDemo',

  components: { Robotito },

  data() {
    return {
      modulos: MODULOS,
      clientes: CLIENTES,
      pasos: PASOS,
      anclas: ANCLAS,
      /** Paso de la animación (0 a 6). */
      paso: 0,
      /** ¿Se muestra el «click» del cursor (poco antes de pasar al paso siguiente)? */
      clic: false,
      /** El usuario pidió «reducir movimiento»: se muestra el cuadro final y nada se mueve. */
      sin_movimiento: false,
      /** La animación está a la vista. */
      en_pantalla: false,
      /** La pestaña está oculta. */
      pestana_oculta: false,
      observador: null,
      temporizadores: [],
    }
  },

  computed: {
    /** ¿La animación corre? Sólo a la vista, con la pestaña visible y sin «reducir movimiento». @returns {boolean} */
    animando() {
      return !this.sin_movimiento && this.en_pantalla && !this.pestana_oculta
    },

    /** El título de la pantalla de la ventana. @returns {string} */
    titulo_de_pantalla() {
      if (this.paso < 3) {
        return 'Inicio'
      }
      return this.paso === 3 ? 'Clientes' : 'Ferretería López'
    },

    /** @returns {string} Lo que dice el globo de Robotito en este paso. */
    texto_del_globo() {
      return GLOBOS[this.paso] || ''
    },

    /** Posición del cursor: el centro del anillo del paso (o un punto de partida antes del primero). @returns {object} */
    estilo_cursor() {
      const ancla = ANCLAS[Math.min(Math.max(this.paso - 2, 0), ANCLAS.length - 1)]
      const x = this.paso < 2 ? 30 : ancla.x + ancla.ancho * 0.6
      const y = this.paso < 2 ? 24 : ancla.y + ancla.alto * 0.5
      return { transform: 'translate(' + unidades(x) + ', ' + unidades(y) + ')' }
    },
  },

  watch: {
    /** Arranca o frena el bucle cuando cambia si corresponde animar. */
    animando(valor) {
      if (valor) {
        this.paso = 0
        this.programar(0)
      } else {
        this.limpiar()
      }
    },
  },

  mounted() {
    this.sin_movimiento = typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (this.sin_movimiento) {
      /* Cuadro final: la ficha con el pago cargado. */
      this.paso = 6
    }
    this.pestana_oculta = typeof document !== 'undefined' && document.visibilityState === 'hidden'
    document.addEventListener('visibilitychange', this.al_cambiar_visibilidad)

    if (typeof IntersectionObserver === 'undefined') {
      this.en_pantalla = true
      return
    }
    const self = this
    self.observador = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (entrada) {
        self.en_pantalla = entrada.isIntersecting
      })
    }, { threshold: 0.2 })
    self.observador.observe(self.$refs.raiz)
  },

  beforeUnmount() {
    this.limpiar()
    document.removeEventListener('visibilitychange', this.al_cambiar_visibilidad)
    if (this.observador) {
      this.observador.disconnect()
      this.observador = null
    }
  },

  methods: {
    /** Guarda si la pestaña está oculta (la animación se pausa). */
    al_cambiar_visibilidad() {
      this.pestana_oculta = document.visibilityState === 'hidden'
    },

    /**
     * Muestra el paso `numero` y deja programado el click y el paso que sigue. Al terminar el último vuelve al primero.
     *
     * @param {number} numero Paso a mostrar (0 a 6).
     * @returns {void}
     */
    programar(numero) {
      const self = this
      self.paso = numero
      self.clic = false
      const duracion = DURACIONES[numero]
      /* El «click» del cursor se ve justo antes de pasar al paso siguiente (sólo en los pasos que señalan algo). */
      if (numero >= 2 && numero <= 5) {
        self.temporizadores.push(setTimeout(function () {
          self.clic = true
        }, duracion - 650))
      }
      self.temporizadores.push(setTimeout(function () {
        self.programar(numero >= DURACIONES.length - 1 ? 0 : numero + 1)
      }, duracion))
    },

    /**
     * Posición y tamaño de un anillo.
     *
     * @param {{x: number, y: number, ancho: number, alto: number}} ancla
     * @returns {object} Estilo en línea.
     */
    estilo_anillo(ancla) {
      return { left: unidades(ancla.x), top: unidades(ancla.y), width: unidades(ancla.ancho), height: unidades(ancla.alto) }
    },

    /** Cancela todos los temporizadores pendientes. */
    limpiar() {
      this.temporizadores.forEach(function (id) {
        clearTimeout(id)
      })
      this.temporizadores = []
      this.clic = false
    },
  },
}
</script>
