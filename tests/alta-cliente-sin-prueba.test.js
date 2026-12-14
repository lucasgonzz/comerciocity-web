/* Misión alta-cliente-sin-prueba (Lucas, 14/12/2026): la página /prueba deja de hablar de «prueba gratuita»
 * y pasa a ser el alta de un cliente nuevo: sin textos de prueba/demo/precio, con la contraseña repetida
 * y con siete preguntas de configuración que viajan en `configuracion` (contrato C6). Criterios CA-L1..L6
 * del PLAN. Tests de aceptación: se escribieron en rojo antes de la implementación. */
import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import * as prueba from '../src/analitica/prueba.js'

/* Namespace a propósito: si falta una exportación nueva, falla cada test por su motivo y no todo el archivo. */
const {
  armar_body_alta, interpretar_alta, validar_alta, crear_mock, GUION_BIENVENIDA, ETAPAS_VISUALES, MENSAJES_409,
  PREGUNTAS_CONFIGURACION, CONFIGURACION_POR_DEFECTO, normalizar_configuracion, validar_formulario,
} = prueba

const RAIZ = new URL('../', import.meta.url)
const leer = (ruta) => readFile(new URL(ruta, RAIZ), 'utf8')

const DATOS = {
  nombre: 'Ana Pérez',
  telefono: '3444 15 622139',
  email: 'ana@negocio.com',
  empresa: 'Ferretería Pérez',
  password: 'claveSegura1',
  password_repetida: 'claveSegura1',
  rubro: 'ferreteria',
  configuracion: Object.assign({}, CONFIGURACION_POR_DEFECTO || {}),
}

/** Lo que ya no puede decir la página (CA-L1). */
const PROHIBIDO = /\bprueba|\bprob[aá]|gratis|gratuit|7 días|siete días|\bdemos?\b|sin turno|tarjeta|de ejemplo|USD|pago único|te llama/i

/** El texto visible del <template>: nodos de texto y title/aria-label/alt/placeholder, sin comentarios ni {{ }}. */
function textos_del_template(fuente) {
  const inicio = fuente.indexOf('<template>')
  const fin = fuente.indexOf('</template>\n\n<script')
  assert.ok(inicio !== -1 && fin !== -1, 'No se encontró el <template> de Prueba.vue')
  const html = fuente.slice(inicio + '<template>'.length, fin)
    .replace(/<!--[\s\S]*?-->/g, ' ')
    .replace(/\{\{[\s\S]*?\}\}/g, ' ')
  const textos = []
  const re_atributo = /\s(?:title|aria-label|alt|placeholder)="([^"]*)"/g
  let m
  while ((m = re_atributo.exec(html)) !== null) textos.push(m[1])
  html.replace(/<[^>]*>/g, '\n').split('\n').forEach((t) => {
    const limpio = t.replace(/\s+/g, ' ').trim()
    if (limpio) textos.push(limpio)
  })
  return textos
}

/** Los literales de string con al menos un espacio de un código JS, sin comentarios. */
function literales_con_espacio(codigo) {
  const salida = []
  let i = 0
  while (i < codigo.length) {
    const c = codigo[i]
    const sig = codigo[i + 1]
    if (c === '/' && sig === '/') {
      while (i < codigo.length && codigo[i] !== '\n') i++
    } else if (c === '/' && sig === '*') {
      const fin = codigo.indexOf('*/', i + 2)
      i = fin === -1 ? codigo.length : fin + 2
    } else if (c === "'" || c === '"' || c === '`') {
      let j = i + 1
      let texto = ''
      while (j < codigo.length && codigo[j] !== c) {
        if (codigo[j] === '\\') { texto += codigo[j + 1]; j += 2; continue }
        texto += codigo[j]
        j++
      }
      if (texto.indexOf(' ') !== -1) salida.push(texto)
      i = j + 1
    } else {
      i++
    }
  }
  return salida
}

/** El <script> de un .vue. */
function script_del_vue(fuente) {
  const inicio = fuente.indexOf('<script>')
  const fin = fuente.indexOf('</script>')
  assert.ok(inicio !== -1 && fin !== -1, 'No se encontró el <script> de Prueba.vue')
  return fuente.slice(inicio + '<script>'.length, fin)
}

const normalizar_espacios = (t) => t.replace(/\s+/g, ' ')

test('CA-L1: ni la página ni su módulo hablan de prueba, demo, gratis ni precio', async () => {
  const vue = await leer('src/views/Prueba.vue')
  const modulo = await leer('src/analitica/prueba.js')
  const revisar = (archivo, textos) => textos.forEach((t) => {
    assert.equal(PROHIBIDO.test(t), false, archivo + ' todavía dice: «' + t + '»')
  })
  revisar('Prueba.vue (template)', textos_del_template(vue))
  revisar('Prueba.vue (script)', literales_con_espacio(script_del_vue(vue)))
  revisar('prueba.js', literales_con_espacio(modulo))

  /* Los textos nuevos exactos. */
  const plantilla = normalizar_espacios(textos_del_template(vue).join(' | '))
  ;[
    'Tu sistema ComercioCity',
    'Entrás al sistema completo: ventas, stock, cuentas corrientes, ARCA, tienda y agentes.',
    'Queda configurado según cómo trabaja tu negocio.',
    'Martín, de soporte, te escribe por WhatsApp para ayudarte a arrancar.',
    'Tus datos',
    'Para preparar tu sistema con lo típico de tu rubro.',
    'Al crear tu sistema aceptás que te escribamos por WhatsApp y por correo para ayudarte a empezar.',
    'Usar otro número',
    'No encontramos este sistema.',
    'Puede que el link esté incompleto. Podés crear tu sistema de nuevo o escribirnos.',
    'Crear mi sistema',
    'Un mensaje de Lucas',
  ].forEach((t) => assert.ok(plantilla.includes(t), 'Falta en Prueba.vue el texto: «' + t + '»'))

  const script = normalizar_espacios(script_del_vue(vue))
  ;[
    'No pudimos conectarnos. Revisá tu conexión e intentá de nuevo, o escribinos por WhatsApp.',
    'No pudimos crear tu sistema. Revisá los datos e intentá de nuevo, o escribinos por WhatsApp.',
    'Hiciste varios intentos seguidos. Esperá unos minutos e intentá de nuevo, o escribinos por WhatsApp.',
    'Ahora mismo tenemos mucho movimiento. Intentá de nuevo en unos segundos.',
    'Algo falló de nuestro lado. Intentá de nuevo en un rato o escribinos por WhatsApp.',
    'Entrá y empezá a trabajar: ya tiene la tienda online y los agentes de IA andando.',
    'No pudimos terminar de armar tu sistema. Lo que cargaste quedó guardado: escribinos por WhatsApp y te lo dejamos andando enseguida.',
  ].forEach((t) => assert.ok(script.includes(t), 'Falta en el script de Prueba.vue el texto: «' + t + '»'))

  assert.equal(MENSAJES_409.ya_tiene_prueba, 'Ese WhatsApp ya tiene un sistema creado. Revisá tu correo o escribinos y seguimos desde ahí.')
  assert.equal(ETAPAS_VISUALES[2].texto, 'Preparando el catálogo de tu rubro')
  assert.equal(GUION_BIENVENIDA.length, 3)
  assert.equal(GUION_BIENVENIDA[0], 'Hola, soy Lucas, fundador de ComercioCity. Lo que se está armando es tu sistema completo, el mismo que usan todos nuestros clientes, con la tienda online y los agentes de inteligencia artificial andando.')
  assert.equal(GUION_BIENVENIDA[1], 'Lo dejamos configurado según lo que nos contaste de tu negocio, para que puedas empezar a vender, cargar tu stock y atender a tus clientes desde hoy.')
  assert.equal(GUION_BIENVENIDA[2], 'Martín, de soporte, te va a escribir por WhatsApp en un rato: preguntale lo que necesites para arrancar. Bienvenido a ComercioCity.')

  /* Mock: textos neutros; la etapa de 0,55 que fija prueba.test.js se queda. */
  const mock = crear_mock({ demora_ms: 0 })
  const rta = await mock('https://x/landing/prueba/alta', { method: 'POST', body: JSON.stringify({ ...DATOS, email: '422@x.com', password: 'claveSegura1' }) })
  assert.equal((await rta.json()).errores.email[0], 'Ese correo ya tiene un sistema creado.')
  assert.match(modulo, /\[0\.35, 'Preparando el catálogo'\]/)
})

test('CA-L2: el título, la bajada y el título de la pestaña son los nuevos', async () => {
  const vue = await leer('src/views/Prueba.vue')
  const plantilla = normalizar_espacios(textos_del_template(vue).join(' | '))
  assert.ok(plantilla.includes('Creá tu sistema ComercioCity.'), 'Falta el H1 nuevo')
  assert.ok(plantilla.includes('Completá tus datos y elegí cómo trabaja tu negocio: en unos minutos tenés tu sistema listo para empezar, con la tienda online y los agentes de IA.'), 'Falta la bajada nueva')
  assert.match(script_del_vue(vue), /document\.title = 'Creá tu sistema · ComercioCity'/)
})

test('CA-L3: la contraseña se repite', async () => {
  assert.equal(validar_formulario(Object.assign({}, DATOS, { password_repetida: 'claveSegura2' })).password_repetida, 'Las contraseñas no coinciden.')
  assert.equal(validar_formulario(Object.assign({}, DATOS, { password_repetida: '' })).password_repetida, 'Repetí la contraseña.')
  assert.deepEqual(validar_formulario(DATOS), {})
  assert.equal('password_repetida' in validar_formulario(DATOS), false)
  /* La validación vieja no conoce la repetición. */
  assert.deepEqual(validar_alta(DATOS), {})
  /* No viaja nunca al admin. */
  assert.equal('password_repetida' in armar_body_alta(DATOS), false)

  const vue = await leer('src/views/Prueba.vue')
  const plantilla = vue.slice(0, vue.indexOf('</template>\n\n<script'))
  const input = plantilla.match(/<input[^>]*id="prueba-password-repetida"[^>]*>/)
  assert.ok(input, 'Falta el input prueba-password-repetida')
  assert.match(input[0], /v-model="datos\.password_repetida"/)
  assert.match(input[0], /autocomplete="new-password"/)
  assert.ok(normalizar_espacios(plantilla).includes('Repetí la contraseña'), 'Falta el rótulo «Repetí la contraseña»')

  const script = script_del_vue(vue)
  assert.equal(script.includes('validar_alta('), false, 'Prueba.vue no puede llamar a validar_alta(')
  const enviar = script.slice(script.indexOf('async enviar()'), script.indexOf('    resolver(r) {'))
  const i_validar = enviar.indexOf('validar_formulario(this.datos)')
  const i_pedir = enviar.indexOf('pedir_json(')
  assert.ok(i_validar !== -1 && i_pedir !== -1 && i_validar < i_pedir, 'enviar() tiene que validar antes de pedir_json(')
  assert.match(enviar.slice(i_validar, i_pedir), /return/, 'enviar() tiene que cortar con return si hay errores')
  assert.match(script, /password_repetida = ''/)
})

test('CA-L4: las siete preguntas de configuración', async () => {
  assert.deepEqual(PREGUNTAS_CONFIGURACION.map((p) => [p.clave, p.defecto]), [
    ['ventas_en_dolares', false], ['iva_incluido', false], ['cuentas_corrientes', true], ['depositos', false],
    ['produccion', false], ['fecha_de_entrega', false], ['redondear_centenas', false],
  ])
  assert.deepEqual(PREGUNTAS_CONFIGURACION.map((p) => [p.pregunta, p.ayuda]), [
    ['¿Vendés en dólares?', 'Para elegir la moneda de cada venta.'],
    ['¿Los precios que cargás ya incluyen IVA?', 'Así el sistema calcula bien el precio final.'],
    ['¿Les vendés a tus clientes en cuenta corriente?', 'Para anotar lo que te quedan debiendo y cobrarlo después.'],
    ['¿Manejás más de un depósito o sucursal?', 'Para llevar el stock de cada uno y pasar mercadería entre ellos.'],
    ['¿Fabricás o armás productos?', 'Para cargar recetas y descontar los insumos al producir.'],
    ['¿Hacés entregas o repartos con fecha?', 'Para anotar en cada venta cuándo se entrega.'],
    ['¿Redondeás los precios a la centena al vender?', 'Los precios en Vender se redondean a la centena.'],
  ])
  assert.deepEqual(CONFIGURACION_POR_DEFECTO, {
    ventas_en_dolares: false, iva_incluido: false, cuentas_corrientes: true, depositos: false,
    produccion: false, fecha_de_entrega: false, redondear_centenas: false,
  })

  const vue = await leer('src/views/Prueba.vue')
  const plantilla = vue.slice(0, vue.indexOf('</template>\n\n<script'))
  const textos = normalizar_espacios(textos_del_template(vue).join(' | '))
  assert.ok(textos.includes('Cómo trabaja tu negocio'), 'Falta la leyenda de la sección')
  assert.ok(textos.includes('Con esto dejamos tu sistema configurado desde el primer día. Si después necesitás cambiar algo, nos escribís.'), 'Falta la bajada de la sección')
  assert.ok(textos.includes('Sí') && textos.includes('No'), 'Faltan las opciones Sí / No')
  assert.match(plantilla, /<fieldset/)
  assert.match(plantilla, /v-for="[^"]*\bin (?:PREGUNTAS_CONFIGURACION|preguntas[a-z_]*)"/)
  assert.match(plantilla, /type="radio"/)
  assert.match(plantilla, /v-model="datos\.configuracion\[/)
})

test('CA-L5: el body lleva configuracion normalizada y el 422 por clave llega al campo', () => {
  const body = armar_body_alta(Object.assign({}, DATOS, {
    configuracion: { ventas_en_dolares: true, iva_incluido: 'si', otra: 1 },
  }))
  assert.deepEqual(body.configuracion, {
    ventas_en_dolares: true, iva_incluido: false, cuentas_corrientes: true, depositos: false,
    produccion: false, fecha_de_entrega: false, redondear_centenas: false,
  })
  assert.deepEqual(normalizar_configuracion({ depositos: true, x: 1 }), Object.assign({}, CONFIGURACION_POR_DEFECTO, { depositos: true }))
  const sin = Object.assign({}, DATOS)
  delete sin.configuracion
  assert.equal('configuracion' in armar_body_alta(sin), false)

  assert.deepEqual(
    interpretar_alta(422, { errores: { 'configuracion.depositos': ['Revisá esta respuesta.'] } }),
    { tipo: 'campos', errores: { configuracion: 'Revisá esta respuesta.' }, mensaje: '' },
  )
})

test('CA-L6: la página no muestra textos que vengan del admin', async () => {
  const vue = await leer('src/views/Prueba.vue')
  const script = script_del_vue(vue)
  const plantilla = vue.slice(0, vue.indexOf('</template>\n\n<script'))
  assert.match(script, /mensaje:\s*MENSAJES_409\[r\.tipo\]/)
  assert.match(script, /this\.aviso = AVISOS\[r\.tipo\]/)
  assert.equal(/this\.aviso = r\.mensaje/.test(script), false, 'el aviso de reintentar/límite no puede leer r.mensaje')
  assert.equal(script.includes('this.estado.etapa'), false, 'etapa_texto no puede leer la etapa del admin')
  assert.equal(script.includes('this.estado.mensaje'), false, 'mensaje_fallida no puede leer el mensaje del admin')
  assert.equal(plantilla.includes('<iframe'), false, 'el template no puede tener <iframe')
  assert.equal(plantilla.includes('<video'), false, 'el template no puede tener <video')
})
