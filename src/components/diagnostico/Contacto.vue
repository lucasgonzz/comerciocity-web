<template>
	<!-- La última pantalla: los datos de contacto. Nombre, negocio y WhatsApp son obligatorios; el correo
	     es opcional. El campo `sitio_web` es el honeypot: está fuera de la vista y de la
	     tabulación, una persona nunca lo completa y un bot sí. -->
	<form class="dg-contacto" novalidate aria-labelledby="dg-contacto-titulo" @submit.prevent="enviar">
		<h2 id="dg-contacto-titulo" ref="titulo" class="dg-pregunta__titulo" tabindex="-1">¿A quién le mandamos tu diagnóstico?</h2>
		<p class="dg-contacto__bajada">Con estos datos te mostramos el resultado. Sin compromiso.</p>

		<div class="dg-campo">
			<label for="dg-nombre" class="dg-campo__rotulo">Tu nombre</label>
			<input
				id="dg-nombre"
				ref="campo_nombre"
				v-model="datos.nombre"
				class="dg-input"
				type="text"
				name="name"
				autocomplete="name"
				autocapitalize="words"
				enterkeyhint="next"
				maxlength="80"
				:aria-invalid="errores.nombre ? 'true' : 'false'"
				:aria-describedby="errores.nombre ? 'dg-error-nombre' : null"
				@input="limpiar_error('nombre')"
			/>
			<p v-if="errores.nombre" id="dg-error-nombre" class="dg-campo__error" role="alert">{{ errores.nombre }}</p>
		</div>

		<div class="dg-campo">
			<label for="dg-negocio" class="dg-campo__rotulo">Nombre de tu negocio</label>
			<input
				id="dg-negocio"
				ref="campo_negocio"
				v-model="datos.negocio"
				class="dg-input"
				type="text"
				name="organization"
				autocomplete="organization"
				enterkeyhint="next"
				maxlength="120"
				:aria-invalid="errores.negocio ? 'true' : 'false'"
				:aria-describedby="errores.negocio ? 'dg-error-negocio' : null"
				@input="limpiar_error('negocio')"
			/>
			<p v-if="errores.negocio" id="dg-error-negocio" class="dg-campo__error" role="alert">{{ errores.negocio }}</p>
		</div>

		<div class="dg-campo">
			<label for="dg-whatsapp" class="dg-campo__rotulo">Tu WhatsApp</label>
			<input
				id="dg-whatsapp"
				ref="campo_whatsapp"
				v-model="datos.whatsapp"
				class="dg-input"
				type="tel"
				name="tel"
				autocomplete="tel"
				inputmode="tel"
				enterkeyhint="next"
				maxlength="30"
				placeholder="11 2345 6789"
				:aria-invalid="errores.whatsapp ? 'true' : 'false'"
				:aria-describedby="errores.whatsapp ? 'dg-error-whatsapp' : 'dg-ayuda-whatsapp'"
				@input="limpiar_error('whatsapp')"
			/>
			<p v-if="errores.whatsapp" id="dg-error-whatsapp" class="dg-campo__error" role="alert">{{ errores.whatsapp }}</p>
			<p v-else id="dg-ayuda-whatsapp" class="dg-campo__ayuda">Con la característica, sin 0 ni 15.</p>
		</div>

		<div class="dg-campo">
			<label for="dg-email" class="dg-campo__rotulo">
				Tu correo <span class="dg-campo__opcional">(opcional)</span>
			</label>
			<input
				id="dg-email"
				ref="campo_email"
				v-model="datos.email"
				class="dg-input"
				type="email"
				name="email"
				autocomplete="email"
				autocapitalize="none"
				enterkeyhint="done"
				maxlength="120"
				:aria-invalid="errores.email ? 'true' : 'false'"
				:aria-describedby="errores.email ? 'dg-error-email' : null"
				@input="limpiar_error('email')"
			/>
			<p v-if="errores.email" id="dg-error-email" class="dg-campo__error" role="alert">{{ errores.email }}</p>
		</div>

		<!-- Honeypot: fuera de la vista, sin tabulación y sin autocompletado. -->
		<div class="dg-trampa" aria-hidden="true">
			<label for="dg-sitio-web">No completar este campo</label>
			<input id="dg-sitio-web" v-model="datos.sitio_web" type="text" name="sitio_web" tabindex="-1" autocomplete="off" />
		</div>

		<p v-if="aviso" class="dg-aviso" role="alert">{{ aviso }}</p>

		<button type="submit" class="demo-boton-marca dg-boton" :disabled="enviando">
			<span v-if="!enviando">Ver mi resultado</span>
			<span v-else>Preparando tu resultado…</span>
		</button>
	</form>
</template>

<script>
import { correo_valido, normalizar_whatsapp } from '@/analitica/agenda-demo'

/** Orden en que se busca el primer campo con error para llevarle el foco. */
const ORDEN_CAMPOS = ['nombre', 'negocio', 'whatsapp', 'email']

export default {
	name: 'DiagnosticoContacto',

	props: {
		/** Lo que ya se había escrito (al volver atrás o tras un error): `{nombre, negocio, whatsapp, email, sitio_web}`. */
		valores: { type: Object, required: true },
		/** El pedido está en vuelo: el botón se bloquea. */
		enviando: { type: Boolean, default: false },
		/** Un mensaje general (sin conexión, demasiados intentos, error del servidor). */
		aviso: { type: String, default: '' },
		/** Los errores por campo que devolvió el admin (422): `{campo: [mensajes]}`. */
		errores_servidor: { type: Object, default: () => ({}) },
	},

	emits: ['enviar', 'cambio'],

	data() {
		return {
			/** La copia de trabajo de los campos. */
			datos: Object.assign({ nombre: '', negocio: '', whatsapp: '', email: '', sitio_web: '' }, this.valores),
			/** Los errores a la vista, por campo. */
			errores: {},
		}
	},

	watch: {
		/** Llegó un 422: los mensajes del admin se muestran en su campo y el foco va al primero. */
		errores_servidor(nuevos) {
			const errores = {}
			ORDEN_CAMPOS.forEach((campo) => {
				const mensajes = nuevos ? nuevos[campo] : null
				if (Array.isArray(mensajes) && mensajes.length) {
					errores[campo] = String(mensajes[0])
				}
			})
			this.errores = errores
			this.enfocar_primer_error()
		},
	},

	mounted() {
		if (this.$refs.titulo) {
			this.$refs.titulo.focus({ preventScroll: true })
		}
	},

	/** Al irse (volver atrás) se devuelve lo escrito, para no perderlo. */
	beforeUnmount() {
		this.$emit('cambio', Object.assign({}, this.datos))
	},

	methods: {
		/**
		 * Los errores del formulario, por campo, con el texto que ve el visitante.
		 *
		 * @returns {Object<string, string>} Vacío = se puede mandar.
		 */
		validar() {
			const errores = {}
			const nombre = String(this.datos.nombre || '').trim()
			if (nombre.length < 2) {
				errores.nombre = 'Escribí tu nombre.'
			}
			if (!String(this.datos.negocio || '').trim()) {
				errores.negocio = 'Escribí el nombre de tu negocio.'
			}
			if (!normalizar_whatsapp(this.datos.whatsapp)) {
				errores.whatsapp = String(this.datos.whatsapp || '').trim()
					? 'Revisá el número: con característica, sin 0 ni 15 (por ejemplo, 11 2345 6789).'
					: 'Escribí tu WhatsApp.'
			}
			if (String(this.datos.email || '').trim() && !correo_valido(this.datos.email)) {
				errores.email = 'Revisá el correo.'
			}
			return errores
		},

		/**
		 * El error de un campo se va apenas se vuelve a escribir en él.
		 *
		 * @param {string} campo
		 * @returns {void}
		 */
		limpiar_error(campo) {
			if (this.errores[campo]) {
				const nuevos = Object.assign({}, this.errores)
				delete nuevos[campo]
				this.errores = nuevos
			}
		},

		/** Lleva el foco (y la vista) al primer campo con error. */
		enfocar_primer_error() {
			const campo = ORDEN_CAMPOS.find((c) => this.errores[c])
			if (!campo) {
				return
			}
			this.$nextTick(() => {
				const elemento = this.$refs['campo_' + campo]
				if (elemento) {
					elemento.focus()
				}
			})
		},

		/** Valida y, si está todo bien, entrega los datos a Index.vue. */
		enviar() {
			if (this.enviando) {
				return
			}
			this.errores = this.validar()
			if (Object.keys(this.errores).length) {
				this.enfocar_primer_error()
				return
			}
			this.$emit('enviar', Object.assign({}, this.datos))
		},
	},
}
</script>
