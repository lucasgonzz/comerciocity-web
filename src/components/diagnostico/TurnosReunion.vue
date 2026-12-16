<template>
	<!-- El selector de la videollamada con Lucas, dentro de la pantalla de resultado del lead CALIFICADO.
	     Dos modos, según lo que informe el admin:
	       · calendario: días y horarios libres reales (chips de día + chips de horario por franja).
	       · franjas: sin calendario conectado, se elige el día y «mañana» o «tarde» y Lucas confirma la hora.
	     El WhatsApp personal está disponible en todo momento, incluso después de reservar. -->
	<section class="dg-turnos" aria-labelledby="dg-turnos-titulo">
		<h3 id="dg-turnos-titulo" class="dg-turnos__titulo">Videollamada con Lucas</h3>

		<p v-if="cargando" class="dg-turnos__estado" role="status">Buscando horarios libres…</p>

		<!-- Confirmación: la reserva que acaba de hacer o la que ya tenía. -->
		<div v-else-if="confirmada" class="dg-confirmacion" role="status">
			<span class="dg-confirmacion__icono" aria-hidden="true"><i class="bi bi-calendar-check"></i></span>
			<p ref="foco_confirmacion" class="dg-confirmacion__titulo" tabindex="-1">
				<template v-if="confirmada.estado === 'agendada'">Listo, quedó agendada para el {{ confirmada.texto }}.</template>
				<template v-else>Listo, anotamos tu preferencia: {{ confirmada.texto }}.</template>
			</p>
			<p v-if="confirmada.estado !== 'agendada'" class="dg-confirmacion__texto">
				Lucas te confirma el horario exacto por WhatsApp.
			</p>
			<p v-else class="dg-confirmacion__texto">Te llega la confirmación por WhatsApp.</p>
			<a
				v-if="confirmada.meet_url"
				class="demo-boton-marca dg-boton"
				:href="confirmada.meet_url"
				target="_blank"
				rel="noopener noreferrer"
			>
				<i class="bi bi-camera-video" aria-hidden="true"></i>
				<span>Link de la videollamada</span>
			</a>
		</div>

		<p
			v-else-if="sin_turnos || mensaje_final"
			ref="foco_salida"
			class="dg-turnos__estado"
			role="alert"
			tabindex="-1"
		>{{ mensaje_final || 'Por ahora no tenemos horarios libres para mostrar.' }}</p>

		<!-- El selector. -->
		<div v-else class="dg-turnos__selector">
			<p class="dg-turnos__bajada">
				<template v-if="duracion_minutos">Elegí un día y un horario ({{ duracion_minutos }} minutos). </template>
				<template v-else-if="modo === 'franjas'">Elegí un día y si preferís mañana o tarde: Lucas te confirma la hora. </template>
				<template v-else>Elegí un día y un horario. </template>
				Es por videollamada.
			</p>

			<div class="dg-chips" role="radiogroup" aria-label="Día">
				<button
					v-for="dia in dias"
					:key="dia.fecha"
					type="button"
					role="radio"
					class="dg-chip dg-chip--dia"
					:class="{ 'dg-chip--elegido': dia.fecha === fecha_activa }"
					:aria-checked="dia.fecha === fecha_activa ? 'true' : 'false'"
					:aria-label="dia.accesible"
					@click="elegir_dia(dia.fecha)"
				>
					<span class="dg-chip__titulo">{{ dia.titulo }}</span>
					<span v-if="dia.detalle" class="dg-chip__detalle">{{ dia.detalle }}</span>
				</button>
			</div>

			<!-- Modo calendario: los horarios del día elegido, en franjas. -->
			<template v-if="modo === 'calendario' && dia_activo">
				<div v-for="franja in franjas_del_dia" :key="franja.clave" class="dg-franja">
					<p class="dg-franja__titulo">{{ franja.titulo }}</p>
					<div class="dg-chips" role="radiogroup" :aria-label="franja.titulo">
						<button
							v-for="horario in franja.horarios"
							:key="horario.hora"
							type="button"
							role="radio"
							class="dg-chip"
							:class="{ 'dg-chip--elegido': horario.hora === hora_elegida }"
							:aria-checked="horario.hora === hora_elegida ? 'true' : 'false'"
							@click="hora_elegida = horario.hora"
						>{{ horario.hora }}</button>
					</div>
				</div>
			</template>

			<!-- Modo franjas: mañana o tarde del día elegido. -->
			<div v-else-if="modo === 'franjas' && dia_activo" class="dg-franja">
				<div class="dg-chips" role="radiogroup" aria-label="Franja del día">
					<button
						v-for="franja in dia_activo.franjas"
						:key="franja.clave"
						type="button"
						role="radio"
						class="dg-chip"
						:class="{ 'dg-chip--elegido': franja.clave === franja_elegida }"
						:aria-checked="franja.clave === franja_elegida ? 'true' : 'false'"
						@click="franja_elegida = franja.clave"
					>{{ franja.texto }}</button>
				</div>
			</div>

			<p v-if="resumen" class="dg-turnos__resumen">Elegiste: <strong>{{ resumen }}</strong></p>
			<p v-if="aviso" class="dg-aviso" role="alert">{{ aviso }}</p>

			<button type="button" class="demo-boton-marca dg-boton" :disabled="!eleccion_completa || reservando" @click="reservar">
				<span v-if="!reservando">Confirmar videollamada</span>
				<span v-else>Reservando…</span>
			</button>
		</div>

		<div class="dg-acciones">
			<a
				:class="!cargando && !confirmada && (sin_turnos || mensaje_final) ? 'demo-boton-marca dg-boton' : 'dg-boton-secundario'"
				:href="cta_url"
				target="_blank"
				rel="noopener noreferrer"
				@click="$emit('whatsapp')"
			>
				<i class="bi bi-whatsapp" aria-hidden="true"></i>
				<span v-if="!cargando && !confirmada && (sin_turnos || mensaje_final)">Coordinar por WhatsApp</span>
				<span v-else>Hablar por WhatsApp</span>
			</a>
		</div>
	</section>
</template>

<script>
import {
	TIEMPO_RESERVA_MS,
	TIEMPO_TURNOS_MS,
	ZONA_AGENDA,
	agrupar_horarios,
	fecha_en_zona,
	pedir_json,
	texto_turno,
} from '@/analitica/agenda-demo'
import {
	armar_body_reserva,
	interpretar_reserva_reunion,
	interpretar_turnos_reunion,
	leer_extras_del_navegador,
} from '@/analitica/diagnostico'
import { DIAGNOSTICO_URL } from '@/config'

/** Avisos generales de la reserva. */
const AVISOS = {
	red: 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo.',
	limite: 'Hiciste varios intentos seguidos. Esperá unos minutos y probá de nuevo, o coordinemos por WhatsApp.',
	error: 'Algo falló de nuestro lado. Probá de nuevo en un rato o coordinemos por WhatsApp.',
	tomado: 'Ese horario se acaba de ocupar. Elegí otro.',
}

export default {
	name: 'DiagnosticoTurnosReunion',

	props: {
		/** El uuid del cuestionario que devolvió el admin: con él se piden los turnos y se reserva. */
		uuid: { type: String, required: true },
		/** El link de WhatsApp (con la referencia de la campaña) para coordinar a mano. */
		cta_url: { type: String, required: true },
	},

	emits: ['reservada', 'whatsapp'],

	data() {
		return {
			cargando: true,
			/** 'calendario' | 'franjas' | '' (todavía sin respuesta o con error). */
			modo: '',
			dias: [],
			duracion_minutos: null,
			/** El día elegido (`YYYY-MM-DD`). */
			fecha_activa: '',
			/** Calendario: la hora elegida (`HH:MM`). Franjas: la franja elegida (`manana`|`tarde`). */
			hora_elegida: '',
			franja_elegida: '',
			reservando: false,
			aviso: '',
			/** Un error que no se arregla reintentando: reemplaza al selector. */
			mensaje_final: '',
			/** `{estado, texto, meet_url}` cuando ya hay reunión. */
			confirmada: null,
			/** `YYYY-MM-DD` de hoy en la zona de la agenda: rotula «Hoy» y «Mañana». */
			hoy: fecha_en_zona(Date.now(), ZONA_AGENDA),
			montado: false,
		}
	},

	computed: {
		/** @returns {boolean} No hay ningún día con lugar. */
		sin_turnos() {
			return !this.modo || this.dias.length === 0
		},

		/** @returns {object|null} El día elegido. */
		dia_activo() {
			return this.dias.find((d) => d.fecha === this.fecha_activa) || null
		},

		/** @returns {Array} Los horarios del día elegido partidos en mañana / tarde / noche. */
		franjas_del_dia() {
			return this.dia_activo && this.modo === 'calendario' ? agrupar_horarios(this.dia_activo.horarios) : []
		},

		/** @returns {boolean} Ya se puede confirmar. */
		eleccion_completa() {
			if (!this.dia_activo) {
				return false
			}
			return this.modo === 'calendario' ? Boolean(this.hora_elegida) : Boolean(this.franja_elegida)
		},

		/** @returns {string} La elección en palabras, para repetirla antes de confirmar. */
		resumen() {
			if (!this.eleccion_completa) {
				return ''
			}
			if (this.modo === 'calendario') {
				const horario = this.dia_activo.horarios.find((h) => h.hora === this.hora_elegida)
				return texto_turno(this.dia_activo.fecha, this.hora_elegida, horario ? horario.hasta : '')
			}
			const franja = this.dia_activo.franjas.find((f) => f.clave === this.franja_elegida)
			return this.dia_activo.accesible + ', ' + (franja ? franja.texto : '')
		},
	},

	created() {
		this.pedir_turnos()
	},

	mounted() {
		this.montado = true
	},

	beforeUnmount() {
		this.montado = false
	},

	methods: {
		/**
		 * Pide los turnos del lead al admin (C2) y arma el selector.
		 *
		 * @returns {void}
		 */
		pedir_turnos() {
			this.cargando = true
			pedir_json({
				url: DIAGNOSTICO_URL + '/' + encodeURIComponent(this.uuid) + '/turnos',
				timeout: TIEMPO_TURNOS_MS,
			}).then((res) => {
				if (!this.montado) {
					return
				}
				this.cargando = false
				this.aplicar_turnos(interpretar_turnos_reunion(res, this.hoy))
			})
		},

		/**
		 * Vuelca en pantalla lo que devolvió `interpretar_turnos_reunion` (de GET o del 409 turno_tomado).
		 *
		 * @param {object} turnos
		 * @returns {void}
		 */
		aplicar_turnos(turnos) {
			this.hora_elegida = ''
			this.franja_elegida = ''
			if (turnos.tipo === 'reservado') {
				this.mostrar_confirmacion({ estado: turnos.reservado.estado, texto: turnos.reservado.texto, meet_url: turnos.reservado.meet_url })
				return
			}
			if (turnos.tipo === 'calendario' || turnos.tipo === 'franjas') {
				this.modo = turnos.tipo
				this.dias = turnos.dias
				this.duracion_minutos = turnos.tipo === 'calendario' ? turnos.duracion_minutos : null
				this.fecha_activa = turnos.dias.length ? turnos.dias[0].fecha : ''
				if (!turnos.dias.length) {
					this.enfocar('foco_salida')
				}
				return
			}
			this.modo = ''
			this.dias = []
			this.mensaje_final = turnos.tipo === 'no_disponible'
				? 'No pudimos abrir la agenda de Lucas desde acá.'
				: 'No pudimos traer los horarios.'
			this.enfocar('foco_salida')
		},

		/**
		 * Cambia el día; la hora o franja del día anterior no vale para el nuevo.
		 *
		 * @param {string} fecha
		 * @returns {void}
		 */
		elegir_dia(fecha) {
			this.fecha_activa = fecha
			this.hora_elegida = ''
			this.franja_elegida = ''
		},

		/**
		 * Deja la confirmación a la vista y lleva el foco a ella.
		 *
		 * @param {{estado: string, texto: string, meet_url: string|null}} datos
		 * @returns {void}
		 */
		mostrar_confirmacion(datos) {
			this.confirmada = datos
			this.enfocar('foco_confirmacion')
		},

		/**
		 * El foco a un elemento que aparece recién (lector de pantalla y teclado).
		 *
		 * @param {string} referencia El nombre del `ref`.
		 * @returns {void}
		 */
		enfocar(referencia) {
			this.$nextTick(() => {
				const elemento = this.$refs[referencia]
				if (elemento) {
					elemento.focus({ preventScroll: true })
				}
			})
		},

		/**
		 * Confirma el turno elegido (C3).
		 *
		 * @returns {void}
		 */
		reservar() {
			if (!this.eleccion_completa || this.reservando) {
				return
			}
			this.reservando = true
			this.aviso = ''
			const eleccion = this.modo === 'calendario'
				? { inicio: this.dia_activo.fecha + ' ' + this.hora_elegida }
				: { dia: this.dia_activo.fecha, franja: this.franja_elegida }
			pedir_json({
				url: DIAGNOSTICO_URL + '/' + encodeURIComponent(this.uuid) + '/reserva',
				metodo: 'POST',
				body: armar_body_reserva(eleccion, leer_extras_del_navegador()),
				timeout: TIEMPO_RESERVA_MS,
			}).then((res) => {
				if (!this.montado) {
					return
				}
				this.reservando = false
				this.resolver_reserva(interpretar_reserva_reunion(res, this.hoy))
			})
		},

		/**
		 * Qué hace la pantalla con cada respuesta de la reserva.
		 *
		 * @param {object} r Salida de `interpretar_reserva_reunion`.
		 * @returns {void}
		 */
		resolver_reserva(r) {
			if (r.tipo === 'reservada') {
				this.mostrar_confirmacion({ estado: r.estado, texto: r.texto_turno, meet_url: r.meet_url })
				/* Index.vue emite `diagnostico_turno` al píxel con el id que confirmó el admin. */
				this.$emit('reservada', { meta_eventos: r.meta_eventos, estado: r.estado })
				return
			}
			if (r.tipo === 'turno_tomado') {
				/* Alguien tomó ese horario: el mismo 409 trae los turnos frescos. */
				if (r.turnos.tipo === 'calendario' || r.turnos.tipo === 'franjas') {
					this.aplicar_turnos(r.turnos)
				} else {
					this.pedir_turnos()
				}
				this.aviso = AVISOS.tomado
				return
			}
			if (r.tipo === 'ya_reservado') {
				if (r.reservado) {
					this.mostrar_confirmacion({ estado: r.reservado.estado, texto: r.reservado.texto, meet_url: r.reservado.meet_url })
				} else {
					this.pedir_turnos()
				}
				return
			}
			if (r.tipo === 'no_disponible') {
				this.mensaje_final = 'No pudimos reservar desde acá.'
				this.enfocar('foco_salida')
				return
			}
			this.aviso = AVISOS[r.tipo] || AVISOS.error
		},
	},
}
</script>
