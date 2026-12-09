<template>
	<!-- La pantalla de resultado. Siempre devuelve algo útil (qué conviene ordenar primero) y después
	     cambia lo que sigue según el resultado que CALCULÓ EL ADMIN (esta web no clasifica):
	       · calificado:   elegir día y hora de una videollamada con Lucas (TurnosReunion).
	       · tibio:        la prueba gratuita de 7 días con los datos ya cargados, o WhatsApp.
	       · descalificado: el link a comerciocity.com para conocer más. -->
	<section class="dg-resultado" aria-labelledby="dg-resultado-titulo">
		<p class="demo-rotulo dg-resultado__rotulo">Tu diagnóstico</p>
		<h2 id="dg-resultado-titulo" ref="titulo" class="dg-pregunta__titulo" tabindex="-1">{{ recomendacion.titular }}</h2>

		<p v-for="(parrafo, indice) in recomendacion.parrafos" :key="indice" class="dg-resultado__parrafo">{{ parrafo }}</p>
		<p class="dg-resultado__cierre">{{ cierre }}</p>

		<!-- Calificado: el selector de turnos. -->
		<TurnosReunion
			v-if="resultado === 'calificado'"
			:uuid="uuid"
			:cta_url="cta_url"
			@reservada="$emit('evento', 'diagnostico_turno', $event)"
			@whatsapp="$emit('evento', 'diagnostico_whatsapp_tocado', { resultado: resultado })"
		/>

		<!-- Tibio: prueba gratuita o WhatsApp. -->
		<div v-else-if="resultado === 'tibio'" class="dg-acciones">
			<router-link to="/prueba" class="demo-boton-marca dg-boton" @click="ir_a_la_prueba">
				<i class="bi bi-rocket-takeoff" aria-hidden="true"></i>
				<span>Probalo 7 días gratis</span>
			</router-link>
			<a
				class="dg-boton-secundario"
				:href="cta_url"
				target="_blank"
				rel="noopener noreferrer"
				@click="$emit('evento', 'diagnostico_whatsapp_tocado', { resultado: resultado })"
			>
				<i class="bi bi-whatsapp" aria-hidden="true"></i>
				<span>Hablar por WhatsApp</span>
			</a>
		</div>

		<!-- Descalificado: que conozca el producto. -->
		<div v-else class="dg-acciones">
			<a class="demo-boton-marca dg-boton" href="https://comerciocity.com/">
				<i class="bi bi-box-arrow-up-right" aria-hidden="true"></i>
				<span>Conocer ComercioCity</span>
			</a>
		</div>
	</section>
</template>

<script>
import { CIERRES } from './datos'
import { guardar_contacto_para_la_prueba, recomendacion_para } from '@/analitica/diagnostico'
import TurnosReunion from './TurnosReunion.vue'

export default {
	name: 'DiagnosticoResultado',

	components: { TurnosReunion },

	props: {
		/** 'calificado' | 'tibio' | 'descalificado', tal como lo calculó el admin. */
		resultado: { type: String, required: true },
		/** El uuid del cuestionario (para los turnos). */
		uuid: { type: String, required: true },
		/** Las seis respuestas: de ahí sale la recomendación. */
		respuestas: { type: Object, required: true },
		/** Los datos de contacto: se pasan a la prueba gratuita para no pedirlos otra vez. */
		contacto: { type: Object, required: true },
		/** El link de WhatsApp (con la referencia de la campaña). */
		cta_url: { type: String, required: true },
	},

	emits: ['evento'],

	computed: {
		/** @returns {{titular: string, parrafos: string[]}} */
		recomendacion() {
			return recomendacion_para(this.respuestas)
		},

		/** @returns {string} La frase de cierre del resultado. */
		cierre() {
			return CIERRES[this.resultado] || ''
		},
	},

	mounted() {
		if (this.$refs.titulo) {
			this.$refs.titulo.focus({ preventScroll: true })
		}
	},

	methods: {
		/**
		 * Antes de pasar a `/prueba`: deja el contacto en esta pestaña para que el alta lo precargue.
		 *
		 * @returns {void}
		 */
		ir_a_la_prueba() {
			guardar_contacto_para_la_prueba(this.contacto)
			this.$emit('evento', 'diagnostico_prueba_tocada', { resultado: this.resultado })
		},
	},
}
</script>
