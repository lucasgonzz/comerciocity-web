<template>
	<!-- Una pregunta por pantalla: el título y las opciones como tarjetas con su letra (A, B, C…).
	     Se elige con el clic, tocando, o con la tecla de la letra; las flechas mueven el foco, Enter
	     confirma y Backspace (fuera de un campo) vuelve. Elegir avanza solo a los ~250 ms (lo hace
	     Index.vue: acá sólo se avisa qué se eligió). -->
	<section class="dg-pregunta" aria-labelledby="dg-pregunta-titulo">
		<h2 id="dg-pregunta-titulo" ref="titulo" class="dg-pregunta__titulo" tabindex="-1">{{ texto }}</h2>

		<div class="dg-opciones" role="radiogroup" aria-labelledby="dg-pregunta-titulo">
			<button
				v-for="(opcion, indice) in opciones"
				:key="opcion.valor"
				ref="botones"
				type="button"
				role="radio"
				class="dg-opcion"
				:class="{ 'dg-opcion--elegida': opcion.valor === valor }"
				:aria-checked="opcion.valor === valor ? 'true' : 'false'"
				:tabindex="indice === indice_foco ? 0 : -1"
				@click="elegir(opcion.valor)"
				@focus="al_enfocar(indice)"
			>
				<span class="dg-opcion__letra" aria-hidden="true">{{ letras[indice] }}</span>
				<span class="dg-opcion__texto">{{ opcion.texto }}</span>
				<i class="bi bi-check-lg dg-opcion__tilde" aria-hidden="true"></i>
			</button>
		</div>

		<p class="dg-pregunta__ayuda" aria-hidden="true">
			Tocá una opción o apretá su letra. <kbd>Enter</kbd> para seguir.
		</p>
	</section>
</template>

<script>
import { siguiente_foco, tecla_a_opcion } from '@/analitica/diagnostico'

/** Las letras de las opciones: alcanzan para las seis de la pregunta más larga. */
const LETRAS = ['A', 'B', 'C', 'D', 'E', 'F']

export default {
	name: 'DiagnosticoPregunta',

	props: {
		/** La clave de esta pregunta: viaja con la elección para que se guarde en SU casilla. */
		clave: { type: String, required: true },
		/** El texto de la pregunta, ya con el monto del presupuesto completado. */
		texto: { type: String, required: true },
		/** Las opciones: `[{valor, texto}]`. */
		opciones: { type: Array, required: true },
		/** El `valor` elegido antes (al volver atrás), o ''. */
		valor: { type: String, default: '' },
		/** Si hay una pantalla anterior a la que volver (Backspace). */
		puede_volver: { type: Boolean, default: false },
	},

	emits: ['elegir', 'avanzar', 'atras'],

	data() {
		return {
			letras: LETRAS,
			/** Cuál opción está en el orden de tabulación (la elegida, o la primera). */
			indice_foco: 0,
			/** Si el foco ya está en una opción (al entrar está en el título: la 1ª flecha va a la A). */
			foco_en_opcion: false,
			/** Se activa al elegir / avanzar / volver: la pregunta saliente (aún montada ~220 ms) ignora todo. */
			bloqueada: false,
		}
	},

	mounted() {
		const elegida = this.opciones.findIndex((o) => o.valor === this.valor)
		this.indice_foco = elegida === -1 ? 0 : elegida
		document.addEventListener('keydown', this.on_tecla)
		/* El foco al título: el lector de pantalla lee la pregunta nueva y el teclado queda listo para las letras. */
		if (this.$refs.titulo) {
			this.$refs.titulo.focus({ preventScroll: true })
		}
	},

	beforeUnmount() {
		document.removeEventListener('keydown', this.on_tecla)
	},

	methods: {
		/**
		 * Marca una opción como elegida (Index.vue guarda la respuesta y avanza). Emite la clave de ESTA
		 * pregunta junto con el valor y se bloquea: mientras sale con la transición no acepta más entradas.
		 *
		 * @param {string} valor El slug de la opción.
		 * @returns {void}
		 */
		elegir(valor) {
			if (this.bloqueada) {
				return
			}
			this.bloqueada = true
			this.$emit('elegir', { clave: this.clave, valor: valor })
		},

		/**
		 * Anota qué opción tiene el foco (por clic, Tab o flecha).
		 *
		 * @param {number} indice
		 * @returns {void}
		 */
		al_enfocar(indice) {
			this.indice_foco = indice
			this.foco_en_opcion = true
		},

		/**
		 * Lleva el foco a una opción (con vuelta al principio / al final).
		 *
		 * @param {number} indice
		 * @returns {void}
		 */
		enfocar(indice) {
			const total = this.opciones.length
			const destino = (indice + total) % total
			this.indice_foco = destino
			this.foco_en_opcion = true
			const boton = this.$refs.botones && this.$refs.botones[destino]
			if (boton) {
				boton.focus()
			}
		},

		/**
		 * El teclado de la pantalla. Se escucha en todo el documento (no hace falta tener el foco en una
		 * opción), pero se ignora lo que se escribe en un campo y cualquier combinación con Ctrl/Alt/Cmd.
		 *
		 * @param {KeyboardEvent} evento
		 * @returns {void}
		 */
		on_tecla(evento) {
			if (this.bloqueada) {
				return
			}
			if (evento.ctrlKey || evento.metaKey || evento.altKey) {
				return
			}
			const objetivo = evento.target
			const etiqueta = objetivo && objetivo.tagName ? objetivo.tagName.toLowerCase() : ''
			if (etiqueta === 'input' || etiqueta === 'textarea' || etiqueta === 'select' || (objetivo && objetivo.isContentEditable)) {
				return
			}

			if (evento.key === 'Backspace') {
				if (this.puede_volver) {
					evento.preventDefault()
					this.bloqueada = true
					this.$emit('atras')
				}
				return
			}
			const destino_flecha = siguiente_foco({
				indice: this.indice_foco,
				hay_foco: this.foco_en_opcion,
				cantidad: this.opciones.length,
				tecla: evento.key,
			})
			if (destino_flecha !== null) {
				evento.preventDefault()
				this.enfocar(destino_flecha)
				return
			}
			if (evento.key === 'Enter') {
				/* Sobre un botón (una opción, «Atrás») Enter ya hace su clic: no se duplica. Con el foco
				   en cualquier otro lado, Enter sigue con la respuesta que ya estaba elegida. */
				if (etiqueta !== 'button' && etiqueta !== 'a' && this.valor) {
					evento.preventDefault()
					this.bloqueada = true
					this.$emit('avanzar')
				}
				return
			}

			const indice = tecla_a_opcion(evento.key, this.opciones.length)
			if (indice !== null) {
				evento.preventDefault()
				this.elegir(this.opciones[indice].valor)
			}
		},
	},
}
</script>
