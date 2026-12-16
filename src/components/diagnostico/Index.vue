<template>
	<!-- El orquestador del diagnóstico (misión `formulario-calificacion-leads`). Sólo arma el layout y
	     lleva el estado: el paso actual, las respuestas, el envío al admin y qué se muestra después.

	       · Escritorio (≥ 1024 px): panel lateral fijo a la izquierda con la promesa y tres viñetas de
	         confianza; a la derecha, una pregunta por pantalla.
	       · Teléfono y tablet: la promesa va compacta arriba y la pregunta ocupa el ancho (≤ 640 px).

	     Siete pasos: seis preguntas y el contacto («Paso X de 7»). La séptima pantalla manda todo al admin,
	     que CLASIFICA y devuelve el resultado: acá no hay ninguna regla de calificación a propósito. -->
	<div class="demo-experiencia-page dg">
		<aside class="dg-panel">
			<router-link to="/" class="dg-panel__marca" aria-label="ComercioCity, inicio">
				<img :src="logotipo" alt="ComercioCity" class="dg-panel__logotipo" />
			</router-link>
			<div class="dg-panel__cuerpo">
				<p class="dg-panel__promesa">Respondé 6 preguntas y te decimos qué te conviene ordenar primero en tu negocio</p>
				<ul class="dg-panel__puntos">
					<li><i class="bi bi-clock" aria-hidden="true"></i><span>2 minutos</span></li>
					<li><i class="bi bi-shield-check" aria-hidden="true"></i><span>Sin compromiso</span></li>
					<li><i class="bi bi-lightning-charge" aria-hidden="true"></i><span>Resultado al instante</span></li>
				</ul>
			</div>
		</aside>

		<div class="dg-principal">
			<!-- Barra de avance y botón para volver. Se oculta en la pantalla de resultado. -->
			<header v-if="fase === 'cuestionario'" class="dg-avance">
				<button
					type="button"
					class="dg-atras"
					:class="{ 'dg-atras--oculto': paso === 0 }"
					:disabled="paso === 0 || enviando"
					:tabindex="paso === 0 ? -1 : 0"
					@click="volver"
				>
					<i class="bi bi-arrow-left" aria-hidden="true"></i>
					<span>Atrás</span>
				</button>
				<p class="dg-avance__texto" aria-live="polite">Paso {{ paso + 1 }} de {{ total_pasos }}</p>
				<div
					class="dg-barra"
					role="progressbar"
					aria-valuemin="1"
					:aria-valuemax="total_pasos"
					:aria-valuenow="paso + 1"
					:aria-label="'Paso ' + (paso + 1) + ' de ' + total_pasos"
				>
					<span class="dg-barra__relleno" :style="{ transform: 'scaleX(' + (paso + 1) / total_pasos + ')' }"></span>
				</div>
			</header>

			<div class="dg-escenario">
				<Transition :name="'dg-paso-' + direccion" mode="out-in">
					<Pregunta
						v-if="fase === 'cuestionario' && pregunta_actual"
						:key="'pregunta-' + paso"
						:clave="pregunta_actual.clave"
						:texto="texto_pregunta"
						:opciones="pregunta_actual.opciones"
						:valor="respuestas[pregunta_actual.clave] || ''"
						:puede_volver="paso > 0"
						@elegir="elegir"
						@avanzar="avanzar"
						@atras="volver"
					/>
					<Contacto
						v-else-if="fase === 'cuestionario'"
						key="contacto"
						:valores="contacto"
						:enviando="enviando"
						:aviso="aviso"
						:errores_servidor="errores_servidor"
						@enviar="enviar"
						@cambio="contacto = $event"
					/>
					<Resultado
						v-else
						key="resultado"
						:resultado="resultado"
						:uuid="uuid"
						:respuestas="respuestas"
						:cta_url="cta_url"
						@evento="emitir_evento"
					/>
				</Transition>
			</div>

			<p v-if="fase === 'cuestionario'" class="dg-pie">
				¿Dudas?
				<a :href="cta_url" target="_blank" rel="noopener noreferrer" @click="emitir_evento('diagnostico_whatsapp_tocado', { resultado: 'sin_clasificar' })">Escribinos por WhatsApp</a>
			</p>
		</div>
	</div>
</template>

<script>
import Pregunta from './Pregunta.vue'
import Contacto from './Contacto.vue'
import Resultado from './Resultado.vue'
import { PARA_ARRANCAR_USD_RESPALDO, PREGUNTAS, texto_de_pregunta } from './datos'
import { TIEMPO_RESERVA_MS, pedir_json } from '@/analitica/agenda-demo'
import {
	TEXTO_CTA_DIAGNOSTICO, WHATSAPP_DIAGNOSTICO, armar_url_whatsapp, obtener_atribucion, solicitar_referencia,
} from '@/analitica/atribucion-whatsapp'
import {
	aplicar_eleccion,
	armar_body_diagnostico,
	eventos_del_envio,
	interpretar_envio,
	leer_extras_del_navegador,
	leer_para_arrancar_usd,
} from '@/analitica/diagnostico'
import { marcar_sesion_de_ensayo, registrar_evento } from '@/analitica/meta-pixel'
import { DIAGNOSTICO_URL, LANDING_PRECIOS_URL, WHATSAPP_REFERENCIAS_URL } from '@/config'
import LOGOTIPO from '@/assets/marca/logotipo-comerciocity-oscuro.png'

/** Cuánto tarda en avanzar después de elegir una opción: alcanza para ver la marca de la elegida. */
const DEMORA_AL_ELEGIR_MS = 250
/** Con «reducir movimiento» la marca igual se ve un instante, pero sin esperar. */
const DEMORA_AL_ELEGIR_REDUCIDA_MS = 120
/** Cuánto espera la pregunta del precio a los valores vigentes del admin antes de usar el respaldo. */
const ESPERA_PRECIOS_MS = 4000

/** Avisos generales del envío. Los errores de cada campo los muestra Contacto.vue. */
const AVISOS = {
	red: 'No pudimos conectarnos. Revisá tu conexión y probá de nuevo, o escribinos por WhatsApp.',
	limite: 'Hiciste varios intentos seguidos. Esperá unos minutos y probá de nuevo, o escribinos por WhatsApp.',
	error: 'Algo falló de nuestro lado. Probá de nuevo en un rato o escribinos por WhatsApp.',
	campos: 'Revisá los datos marcados y probá de nuevo.',
	invalido: 'No pudimos procesar tus respuestas. Volvé a las preguntas y revisalas, o escribinos por WhatsApp.',
}

export default {
	name: 'DiagnosticoIndex',

	components: { Pregunta, Contacto, Resultado },

	data() {
		return {
			logotipo: LOGOTIPO,
			/** El paso actual: 0 a 5 son las preguntas, 6 es el contacto. */
			paso: 0,
			/** Para qué lado se anima el cambio de pantalla: 'adelante' | 'atras'. */
			direccion: 'adelante',
			/** Las respuestas elegidas: `{clave: slug}`. */
			respuestas: {},
			/** Lo escrito en el contacto: `{nombre, negocio, whatsapp, email, sitio_web}`. */
			contacto: { nombre: '', negocio: '', whatsapp: '', email: '', sitio_web: '' },
			/** El «para arrancar» en dólares que muestra la pregunta del presupuesto. */
			monto_usd: PARA_ARRANCAR_USD_RESPALDO,
			/** 'cuestionario' | 'resultado'. */
			fase: 'cuestionario',
			enviando: false,
			aviso: '',
			errores_servidor: {},
			/** Lo que devolvió el admin. */
			resultado: '',
			uuid: '',
			cta_url: armar_url_whatsapp('', TEXTO_CTA_DIAGNOSTICO, WHATSAPP_DIAGNOSTICO),
			/** Cuándo se abrió la página: de acá sale `abierto_hace_ms` (el antibot del admin). */
			abierto_en: Date.now(),
			/** El temporizador del avance automático. */
			temporizador: null,
			montado: false,
		}
	},

	computed: {
		/** @returns {number} Seis preguntas más el contacto. */
		total_pasos() {
			return PREGUNTAS.length + 1
		},

		/** @returns {object|null} La pregunta del paso actual (null en el contacto). */
		pregunta_actual() {
			return PREGUNTAS[this.paso] || null
		},

		/** @returns {string} El texto de la pregunta actual, con el monto completado. */
		texto_pregunta() {
			return this.pregunta_actual ? texto_de_pregunta(this.pregunta_actual, this.monto_usd) : ''
		},
	},

	created() {
		this.pedir_monto()
	},

	mounted() {
		this.montado = true
		this.emitir_evento('diagnostico_visto', {})
		solicitar_referencia({ endpoint: WHATSAPP_REFERENCIAS_URL, datos: obtener_atribucion() })
			.then((referencia) => {
				if (referencia && this.montado) {
					this.cta_url = armar_url_whatsapp(referencia, TEXTO_CTA_DIAGNOSTICO, WHATSAPP_DIAGNOSTICO)
				}
			})
	},

	beforeUnmount() {
		this.montado = false
		clearTimeout(this.temporizador)
	},

	methods: {
		/**
		 * El mismo bus que Home.vue y Prueba.vue: consola siempre, Meta por meta-pixel.js. Los eventos del
		 * diagnóstico que no son de conversión no tienen nombre en la tabla del píxel y se ignoran ahí.
		 *
		 * @param {string} nombre
		 * @param {object} payload Sin datos personales.
		 * @returns {void}
		 */
		emitir_evento(nombre, payload) {
			if (typeof console !== 'undefined' && console.debug) {
				console.debug('[comerciocity] ' + nombre, payload || {})
			}
			registrar_evento(nombre, payload)
		},

		/**
		 * Pide el «para arrancar» vigente al admin. Si no llega en 4 s o no sirve, queda el respaldo.
		 *
		 * @returns {void}
		 */
		pedir_monto() {
			if (!LANDING_PRECIOS_URL) {
				return
			}
			pedir_json({ url: LANDING_PRECIOS_URL, timeout: ESPERA_PRECIOS_MS }).then((res) => {
				if (res.status === 200 && this.montado) {
					this.monto_usd = leer_para_arrancar_usd(res.cuerpo)
				}
			})
		},

		/**
		 * Guarda una respuesta y avanza a los ~250 ms (o enseguida, con «reducir movimiento»).
		 *
		 * @param {{clave: string, valor: string}} eleccion Lo emitido por la pregunta: su clave y el slug elegido.
		 * @returns {void}
		 */
		elegir(eleccion) {
			/* Se guarda con la clave de la pregunta que emitió, no con la del paso: una elección tardía de la
			   pregunta que está saliendo se descarta y no pisa ni salta la pregunta nueva. */
			const aplicada = aplicar_eleccion(this.respuestas, this.paso, eleccion)
			if (!aplicada.aceptada) {
				return
			}
			this.respuestas = aplicada.respuestas
			clearTimeout(this.temporizador)
			const reducido = typeof window !== 'undefined' && window.matchMedia &&
				window.matchMedia('(prefers-reduced-motion: reduce)').matches
			this.temporizador = setTimeout(
				() => this.avanzar(),
				reducido ? DEMORA_AL_ELEGIR_REDUCIDA_MS : DEMORA_AL_ELEGIR_MS,
			)
		},

		/**
		 * Pasa a la pantalla siguiente si la actual ya tiene respuesta.
		 *
		 * @returns {void}
		 */
		avanzar() {
			clearTimeout(this.temporizador)
			if (this.pregunta_actual && !this.respuestas[this.pregunta_actual.clave]) {
				return
			}
			if (this.paso < this.total_pasos - 1) {
				this.direccion = 'adelante'
				this.paso += 1
			}
		},

		/**
		 * Vuelve a la pantalla anterior (conserva lo elegido y lo escrito).
		 *
		 * @returns {void}
		 */
		volver() {
			clearTimeout(this.temporizador)
			if (this.paso > 0 && !this.enviando) {
				this.direccion = 'atras'
				this.aviso = ''
				this.errores_servidor = {}
				this.paso -= 1
			}
		},

		/**
		 * Manda el cuestionario al admin (C1) y muestra el resultado que éste calcula.
		 *
		 * @param {object} datos Lo escrito en la pantalla de contacto.
		 * @returns {void}
		 */
		enviar(datos) {
			if (this.enviando) {
				return
			}
			this.contacto = datos
			this.enviando = true
			this.aviso = ''
			this.errores_servidor = {}
			const extras = Object.assign(leer_extras_del_navegador(), { abierto_hace_ms: Date.now() - this.abierto_en })
			pedir_json({
				url: DIAGNOSTICO_URL,
				metodo: 'POST',
				body: armar_body_diagnostico(this.respuestas, datos, extras),
				timeout: TIEMPO_RESERVA_MS,
			}).then((res) => {
				this.enviando = false
				if (this.montado) {
					this.resolver_envio(interpretar_envio(res))
				}
			})
		},

		/**
		 * Qué hace la página con cada respuesta del envío.
		 *
		 * @param {object} r Salida de `interpretar_envio`.
		 * @returns {void}
		 */
		resolver_envio(r) {
			if (r.tipo === 'enviado') {
				/* Un ensayo (el admin contestó `ensayo: true`) apaga el píxel ANTES de emitir: no sale el
				   Lead ni ningún evento más de esta visita (misión ensayos-sin-eventos-meta). */
				if (r.ensayo) {
					marcar_sesion_de_ensayo()
				}
				this.resultado = r.resultado
				this.uuid = r.uuid
				this.direccion = 'adelante'
				this.fase = 'resultado'
				/* Qué sale al píxel lo decide `eventos_del_envio`: calificado y tibio → SubmitApplication, y el
				   calificado además el Lead (r.meta_eventos viene vacío en tibio y descalificado). Ensayo y
				   descalificado no emiten nada. */
				eventos_del_envio(r).forEach((evento) => {
					this.emitir_evento(evento.nombre, evento.payload)
				})
				return
			}
			if (r.tipo === 'campos') {
				const campos_del_formulario = ['nombre', 'negocio', 'whatsapp', 'email']
				const hay_de_contacto = campos_del_formulario.some((campo) => r.errores[campo])
				this.errores_servidor = r.errores
				this.aviso = hay_de_contacto ? AVISOS.campos : AVISOS.invalido
				return
			}
			this.aviso = AVISOS[r.tipo] || AVISOS.error
		},
	},
}
</script>
