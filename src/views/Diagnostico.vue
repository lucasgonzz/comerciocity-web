<template>
	<!-- La página del diagnóstico de calificación (misión `formulario-calificacion-leads`): a ella lleva
	     la publicidad de Meta. Mismo scroller que Home.vue y Prueba.vue (<main class="sitio-scroller">:
	     html/body/#app son height:100% + overflow:hidden, ver style.css). Todo el contenido vive en
	     `components/diagnostico/Index.vue`. Esta vista es LAZY (ver router/index.js): ni su texto ni su
	     CSS se descargan al abrir la Home. -->
	<main class="sitio-scroller">
		<DiagnosticoIndex />
	</main>
</template>

<script>
import DiagnosticoIndex from '@/components/diagnostico/Index.vue'
import '@/assets/scss/experiencia.scss'
import '@/components/diagnostico/diagnostico.css'

/** El título de la pestaña mientras la página está abierta. */
const TITULO = 'Diagnóstico gratis · ComercioCity'

export default {
	name: 'Diagnostico',

	components: { DiagnosticoIndex },

	data() {
		return {
			/** El título que tenía la pestaña antes de entrar, para devolverlo al salir. */
			titulo_anterior: '',
		}
	},

	mounted() {
		this.titulo_anterior = document.title
		document.title = TITULO
	},

	beforeUnmount() {
		if (this.titulo_anterior) {
			document.title = this.titulo_anterior
		}
	},
}
</script>
