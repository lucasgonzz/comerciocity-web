import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile, readdir } from 'node:fs/promises'
import { existsSync } from 'node:fs'
/* Import de espacio de nombres: lo que todavía no existe vale undefined y falla el test que lo usa (rojo por la razón
   correcta), en vez de tirar abajo el archivo entero. */
import * as datos from '../src/components/landing/datos.js'
const {
  PLANES, PROMO, PREGUNTAS, NEGOCIOS_QUE_LO_USAN, PARTES, ANTES_AHORA, USUARIO_EXTRA, IMPLEMENTACION, formatear_pesos,
  TIENDA, AGENTES, FUNCIONES, RESENAS_GOOGLE, TESTIMONIOS_DESTACADOS, precios_desde_admin,
} = datos
import { TEXTO_CTA } from '../src/analitica/atribucion-whatsapp.js'

/* La landing nueva (misión `landing-nueva`, 13/11/2026): lo que AFIRMA y lo que MIDE. */

const leer = (ruta) => readFile(new URL('../' + ruta, import.meta.url), 'utf8')

test('la oferta vigente v2 (26/11/2026): tres planes en pesos, la cifra que se ve es la del descuento, Empresa sin tope', () => {
  assert.deepEqual(PLANES.map((p) => p.nombre), ['Inicial', 'Intermedio', 'Empresa'])
  assert.deepEqual(PLANES.map((p) => p.promocional), [27950, 42700, 91350])
  assert.deepEqual(PLANES.map((p) => p.mensual), [55900, 85400, 182700])
  assert.deepEqual(PLANES.map((p) => p.usuarios), [1, 2, 3])
  assert.deepEqual(PLANES.map((p) => p.excedente), [760, 570, null])
  assert.equal(PLANES[0].limite, 'De 0 a 200 operaciones por mes')
  assert.equal(PLANES[1].limite, 'De 201 a 600 operaciones por mes')
  assert.equal(PLANES[2].limite, 'Operaciones ilimitadas (desde 601)')
  assert.equal(PLANES[1].destacado, true)
  PLANES.forEach((p) => assert.equal(p.promocional * 2, p.mensual, p.nombre))
  assert.equal(USUARIO_EXTRA, 19000)
  assert.equal(TIENDA.mensual, 24900)
  assert.deepEqual(AGENTES.map((a) => [a.nombre, a.mensual]), [['Inicial', 20100], ['Pro', 60300], ['Max', 140700]])
  assert.equal(IMPLEMENTACION.precio, 628400)
  assert.equal(IMPLEMENTACION.las_tres, 1319640)
  assert.equal(formatear_pesos(27950), '$27.950')
})

test('el contrato del admin (GET landing/precios, forma v2) se traduce a las mismas cifras que el respaldo', () => {
  const contrato = {
    version: 2,
    moneda: 'ARS',
    gestion: {
      planes: [
        { clave: 'inicial', nombre: 'Inicial', desde: 0, hasta: 200, usuarios: 1, abono: 55900, excedente: 760 },
        { clave: 'intermedio', nombre: 'Intermedio', desde: 201, hasta: 600, usuarios: 2, abono: 85400, excedente: 570 },
        { clave: 'empresa', nombre: 'Empresa', desde: 601, hasta: null, usuarios: 3, abono: 182700, excedente: null },
      ],
      usuario_extra: 19000,
      descuento_bienvenida: { porcentaje: 50, meses: 3 },
    },
    tienda: { mensualidad: 24900 },
    agentes: { paquetes: [
      { clave: 'inicial', nombre: 'Inicial', mensualidad: 20100 },
      { clave: 'pro', nombre: 'Pro', mensualidad: 60300 },
      { clave: 'max', nombre: 'Max', mensualidad: 140700 },
    ] },
    implementaciones: { items: [{ clave: 'gestion', precio: 628400 }], tres_juntos: { descuento_porcentaje: 30, precio: 1319640 } },
  }
  const r = precios_desde_admin(contrato)
  assert.deepEqual(r.planes.map((p) => p.promocional), PLANES.map((p) => p.promocional))
  assert.deepEqual(r.planes.map((p) => p.mensual), PLANES.map((p) => p.mensual))
  assert.equal(r.planes[2].limite, PLANES[2].limite)
  assert.equal(r.usuario_extra, USUARIO_EXTRA)
  assert.equal(r.tienda.mensual, TIENDA.mensual)
  assert.deepEqual(r.agentes.map((a) => a.mensual), AGENTES.map((a) => a.mensual))
  assert.equal(r.implementacion.precio, IMPLEMENTACION.precio)
  assert.equal(r.implementacion.las_tres, IMPLEMENTACION.las_tres)
  /* Una respuesta rota no pisa el respaldo. */
  assert.equal(precios_desde_admin(null), null)
  assert.equal(precios_desde_admin({ version: 1, gestion: {} }), null)
  assert.equal(precios_desde_admin({ version: 2, gestion: { planes: [] } }), null)
})

test('la promo es la vigente, sin mes inventado, y junto a un monto dice «con» el descuento', () => {
  assert.match(PROMO.descuento, /50 %.*3 meses/)
  assert.match(PROMO.junto_al_precio, /^con el 50 %/)
  Object.values(PROMO).forEach((texto) => assert.doesNotMatch(texto, /noviembre|cyber/i))
})

test('lo que la página afirma no promete lo que no está verificado', () => {
  /* Sin número: el 26/10/2026 Lucas pidió no publicarlo, y el «60» de la maqueta era falso. */
  assert.doesNotMatch(NEGOCIOS_QUE_LO_USAN, /\d/)
  /* El asistente no espera confirmación en todo (modo Resuelto y Directo, manual_sistema/ia/asistente.md). */
  assert.doesNotMatch(JSON.stringify(PREGUNTAS), /no se registra nada|nada se registra/)
  /* «Mercado Libre» se admite sólo en la tarjeta de la tienda; en las demás partes, preguntas y antes/ahora, no. */
  const sin_tienda = JSON.stringify({ PREGUNTAS, PARTES: PARTES.filter((parte) => parte.clave !== 'tienda'), ANTES_AHORA })
  assert.doesNotMatch(sin_tienda, /Mercado Libre/, 'Mercado Libre va sólo en la tarjeta de la tienda (PARTES), no en las preguntas, gestión, agentes ni el antes/ahora')
  /* «una persona» queda prohibido en todo, tarjeta de la tienda incluida. */
  const todo = JSON.stringify({ PREGUNTAS, PARTES, ANTES_AHORA })
  assert.doesNotMatch(todo, /una persona/, 'Martín es el soporte; la página no dice que es una persona')
  PREGUNTAS.forEach((p) => {
    assert.ok(p.pregunta.endsWith('?'), p.clave)
    assert.ok(p.respuesta.length > 40, p.clave)
  })
})

test('Antes y ahora: cuatro casos con un video vertical cada uno, que se monta recién al tocar', async () => {
  assert.equal(ANTES_AHORA.length, 4)
  assert.deepEqual(ANTES_AHORA.map((c) => c.clave), ['factura', 'stock', 'deudas', 'ventas'])
  for (const caso of ANTES_AHORA) {
    assert.equal(caso.video, '/videos/antes-ahora/' + caso.clave + '.mp4', caso.clave)
    assert.ok(existsSync(new URL('../public' + caso.video, import.meta.url)), 'falta ' + caso.video)
    assert.ok(existsSync(new URL('../src/assets/landing/aa-' + caso.clave + '.webp', import.meta.url)), 'falta el póster de ' + caso.clave)
    assert.ok(caso.titulo && caso.antes && caso.ahora, caso.clave)
  }
  const fuente = await leer('src/components/landing/AntesAhora.vue')
  assert.match(fuente, /v-if="reproduciendo === caso\.clave"/)
  assert.match(fuente, /preload="none"/)
  assert.match(fuente, /pausar_otros/)
  assert.match(fuente, /emitir_evento\('antes_ahora_video'/)
})

test('el único botón de la landing es el de WhatsApp: emite el evento que traduce el píxel, con la sección', async () => {
  const boton = await leer('src/components/landing/BotonWhatsapp.vue')
  assert.match(boton, /emitir_evento\('cta_demo_tocado', \{ desde: this\.desde \}\)/)
  assert.doesNotMatch(boton, /prueba_cta_tocado|\/prueba/, 'sin botón de prueba (Lucas, 29/11/2026)')
  const barra = await leer('src/components/landing/BarraFija.vue')
  assert.match(barra, /cta_demo_tocado', \{ desde: 'barra_fija' \}/)
  const precios = await leer('src/components/landing/Precios.vue')
  assert.match(precios, /<boton-whatsapp\s+desde="precio"/)
  const cierre = await leer('src/components/landing/Cierre.vue')
  assert.match(cierre, /<boton-whatsapp\s+desde="cierre"/)
  assert.match(cierre, /cta_demo_tocado', \{ desde: 'pie' \}/)
})

test('ningún componente montado de la landing lleva a /prueba ni emite el evento de la prueba', async () => {
  const archivos = ['Landing', 'LandingHero', 'PruebaSocial', 'Funciones', 'TresPartes', 'AntesAhora', 'SeccionRobotito', 'RobotitoDemo', 'HeroPantalla', 'Testimonios', 'Precios', 'ComoArrancas', 'Preguntas', 'Cierre', 'BarraFija', 'BotonWhatsapp']
  for (const archivo of archivos) {
    const fuente = await leer('src/components/landing/' + archivo + '.vue')
    assert.doesNotMatch(fuente, /to="\/prueba"|href="\/prueba"|prueba_cta_tocado/, archivo)
  }
})

test('cada sección se reporta con su id, y se conservan los de precio, testimonios y cierre', async () => {
  const landing = await leer('src/components/landing/Landing.vue')
  assert.match(landing, /emitir_evento\('scroll_bloque_visible', \{ bloque_id:/)
  const ids = []
  for (const archivo of ['LandingHero', 'PruebaSocial', 'Funciones', 'TresPartes', 'AntesAhora', 'SeccionRobotito', 'Testimonios', 'Precios', 'ComoArrancas', 'Preguntas', 'Cierre']) {
    const fuente = await leer('src/components/landing/' + archivo + '.vue')
    const m = fuente.match(/data-seccion="([a-z_.]+)"/)
    assert.ok(m, archivo + ' sin data-seccion')
    ids.push(m[1])
  }
  assert.equal(new Set(ids).size, ids.length, 'ids repetidos')
  for (const id of ['precio', 'testimonios', 'cta', 'funciones']) assert.ok(ids.includes(id), id)
})

test('Home monta la landing y sigue armando el WhatsApp con la referencia de la visita', async () => {
  const home = await leer('src/views/Home.vue')
  assert.match(home, /<landing\b/)
  assert.doesNotMatch(home, /<recorrido\b/)
  assert.match(home, /solicitar_referencia\(/)
  assert.match(home, /armar_url_whatsapp\(reference\)/)
  assert.match(home, /registrar_evento\(nombre, payload\)/)
})

test('el texto del WhatsApp es la frase de la prueba que el admin de producción reconoce', () => {
  /* El admin saca `leads.origen` y la oferta de la prueba de Martín de esta frase
     (LeadOrigenService::FRASE_LANDING_PRUEBA, desplegada en el admin d4228635 el 13/11/2026). */
  assert.equal(TEXTO_CTA, 'Hola, quiero probar ComercioCity')
})

/* ------------------------------------------------------------------------------------------------
   Misión `landing-gestion-ordenada` (30/11/2026)
   ------------------------------------------------------------------------------------------------ */

test('CA1: la barra de la promo tiene fondo oscuro, distinto del encabezado y de la página', async () => {
  const css = await leer('src/components/landing/landing.css')
  const regla = css.match(/\n\.lnd-promo \{([^}]*)\}/)
  assert.ok(regla, 'no encuentro la regla .lnd-promo')
  assert.match(regla[1], /background:[^;]*(#0b1b3f|#0a1022|#0b1f4d|#0d1b3e)/i)
  assert.match(regla[1], /color:\s*#fff/i)
})

test('CA2: el encabezado enlaza a Funciones, Soluciones, Casos de éxito y Precios, y esos ids existen', async () => {
  const landing = await leer('src/components/landing/Landing.vue')
  const destinos = { funciones: 'Funciones', soluciones: 'Soluciones', 'casos-de-exito': 'Casos de éxito', precios: 'Precios' }
  for (const [id, etiqueta] of Object.entries(destinos)) {
    assert.match(landing, new RegExp('#' + id + '\\b'), 'falta el link a #' + id)
    assert.ok(landing.includes(etiqueta), 'falta la etiqueta ' + etiqueta)
  }
  assert.match(landing, /emitir_evento\('nav_tocado', \{ destino/)
  assert.match(landing, /<icono-whatsapp/)
  const donde = { funciones: 'Funciones', soluciones: 'TresPartes', 'casos-de-exito': 'Testimonios', precios: 'Precios' }
  for (const [id, archivo] of Object.entries(donde)) {
    const fuente = await leer('src/components/landing/' + archivo + '.vue')
    assert.match(fuente, new RegExp('id="' + id + '"'), archivo + ' sin id=' + id)
  }
  const css = await leer('src/components/landing/landing.css')
  assert.match(css, /scroll-margin-top/)
  assert.match(css, /scroll-behavior:\s*smooth/)
})

test('CA3: el hero nombra el problema, es sólo de gestión y muestra la notebook (o hero-pc.webp si existe)', async () => {
  const hero = await leer('src/components/landing/LandingHero.vue')
  assert.match(hero, /Tu negocio, por fin/)
  assert.match(hero, /en orden\./)
  assert.match(hero, /<hero-pantalla/)
  assert.doesNotMatch(hero, /ahora-lucas|chat-factura|lnd-hero__foto|lnd-hero__burbuja/, 'sin la foto de Lucas ni el chat')
  assert.doesNotMatch(hero, /lnd-chips|Sistema gratis|Implementación asistida opcional/)
  assert.match(hero, /lnd-hero__acciones/, 'el observador de la barra fija sigue necesitando este contenedor')
  const pantalla = await leer('src/components/landing/HeroPantalla.vue')
  assert.match(pantalla, /import\.meta\.glob\('\.\.\/\.\.\/assets\/hero\/hero-pc\.webp'/)
  assert.match(pantalla, /role="img"/)
  for (const modulo of ['Reportes', 'Listado', 'Vender', 'Clientes', 'Tienda Online', 'Tesorería']) {
    assert.ok(pantalla.includes(modulo), 'falta el módulo ' + modulo + ' en la barra lateral')
  }
  assert.match(pantalla, /A dónde va cada peso vendido/)
  assert.match(pantalla, /Factura A emitida/)
})

test('CA4: una sola cinta con todos los logos de la pared y las 4 reseñas de Google, sin cantidad ni promedio ni el video', async () => {
  assert.equal(RESENAS_GOOGLE.length, 4)
  RESENAS_GOOGLE.forEach((r) => {
    assert.equal(r.estrellas, 5)
    assert.ok(r.texto.length > 20 && r.negocio, r.autor)
  })
  assert.deepEqual(RESENAS_GOOGLE.map((r) => r.negocio), ['Innovate Materiales', 'Elkri ticon', 'Sergio Srebernich', 'Secure Point, Del Viso'])
  const fuente = await leer('src/components/landing/PruebaSocial.vue')
  assert.match(fuente, /logos_clientes/, 'tiene que usar todos los logos de la pared')
  assert.match(fuente, /RESENAS_GOOGLE/)
  assert.doesNotMatch(fuente, /google\.cantidad|google\.promedio|\.cantidad|\.promedio/, 'sin cantidad de reseñas ni promedio')
  assert.doesNotMatch(fuente, /Miralo funcionando|VIDEO_FUNCIONANDO|<video/, 'ya no está el video de esta sección')
  assert.match(fuente, /★★★★★/)
  const css = await leer('src/components/landing/landing.css')
  assert.match(css, /@keyframes lnd-cinta/)
  assert.match(css, /prefers-reduced-motion[\s\S]*lnd-cinta/)
})

test('CA5: la tarjeta de Tienda online muestra tres productos con su foto', async () => {
  const fuente = await leer('src/components/landing/TresPartes.vue')
  for (const foto of ['producto-taladro', 'producto-amoladora', 'producto-llaves']) {
    assert.ok(fuente.includes(foto + '.webp'), 'falta ' + foto)
    assert.ok(existsSync(new URL('../src/assets/landing/' + foto + '.webp', import.meta.url)))
  }
  assert.match(fuente, /<img[^>]*lnd-tienda__foto|lnd-tienda__foto[^>]*<img|<img[\s\S]{0,200}producto\.foto/)
})

test('CA7: Robotito es una animación en bucle con la pregunta y los pasos Clientes → cliente → Cargar pago → Guardar', async () => {
  const demo = await leer('src/components/landing/RobotitoDemo.vue')
  assert.ok(demo.includes('¿Cómo cargo el pago de un cliente?'))
  for (const paso of ['Clientes', 'Ferretería López', 'Cargar pago', 'Guardar', 'Pago cargado']) {
    assert.ok(demo.includes(paso), 'falta el paso ' + paso)
  }
  assert.match(demo, /IntersectionObserver/, 'pausa fuera de pantalla')
  assert.match(demo, /visibilitychange/, 'pausa con la pestaña oculta')
  assert.match(demo, /prefers-reduced-motion/, 'estática con movimiento reducido')
  assert.match(demo, /beforeUnmount/)
  assert.match(demo, /clearTimeout/)
  assert.match(demo, /aria-hidden="true"/)
  assert.match(demo, /aria-label=/)
  const seccion = await leer('src/components/landing/SeccionRobotito.vue')
  assert.match(seccion, /<robotito-demo/)
  assert.doesNotMatch(seccion, /lnd-pantallita/, 'la pantallita vieja ya no va')
})

test('CA8: cuatro testimonios destacados, con la portada nueva a imagen completa', async () => {
  assert.deepEqual(TESTIMONIOS_DESTACADOS, ['ferretotal', 'fenix', 'san-blas', 'san-cayetano'])
  for (const portada of ['ferretotal-03', 'fenix-01', 'san-blas-01', 'san-cayetano-01']) {
    assert.ok(existsSync(new URL('../src/assets/testimonios/portada-' + portada + '.webp', import.meta.url)), portada)
  }
  const fuente = await leer('src/components/landing/Testimonios.vue')
  assert.match(fuente, /portada-/, 'tiene que usar las portadas nuevas')
  assert.match(fuente, /:poster="item\.portada"/, 'el video abierto usa la portada como póster')
  const css = await leer('src/components/landing/landing.css')
  assert.match(css, /\.lnd-testi__portada/)
})

test('CA9: no queda ningún «USD» en la landing montada ni en sus datos', async () => {
  const carpeta = new URL('../src/components/landing/', import.meta.url)
  const archivos = (await readdir(carpeta)).filter((a) => a.endsWith('.vue') || a === 'datos.js')
  assert.ok(archivos.length > 12)
  for (const archivo of archivos) {
    const fuente = await readFile(new URL(archivo, carpeta), 'utf8')
    /* Excepción del 11/12/2026 (Lucas): la «Inversión mínima: USD N» de Precios.vue es la única mención admitida. */
    assert.doesNotMatch(fuente.split('Inversión mínima: USD').join(''), /USD/, archivo + ' todavía dice USD')
  }
  const respuesta = PREGUNTAS.find((p) => p.clave === 'cargar').respuesta
  assert.match(respuesta, /pago único/i)
})

test('CA9: Precios lee del admin con respaldo local a los 4 segundos, y ya no dice «Sistema gratis»', async () => {
  const precios = await leer('src/components/landing/Precios.vue')
  assert.match(precios, /LANDING_PRECIOS_URL/)
  assert.match(precios, /precios_desde_admin/)
  assert.match(precios, /AbortController|setTimeout/)
  assert.match(precios, /4000/)
  assert.doesNotMatch(precios, /Sistema gratis|Lo usás y lo configurás vos/)
  assert.match(precios, /Probalo 7 días gratis, sin tarjeta/)
  assert.match(precios, /Precios finales, no se suma IVA/)
  assert.match(precios, /Se actualizan con la cotización del dólar|se actualizan con la cotización del dólar/)
  assert.match(precios, /id="precios"/)
  const config = await leer('src/config.js')
  assert.match(config, /VITE_LANDING_PRECIOS_URL/)
  assert.match(config, /https:\/\/api-admin\.comerciocity\.com\/api\/landing\/precios/)
})

test('CA10: la sección Funciones sale de FUNCIONES, con cinco funciones respaldadas por el manual', async () => {
  assert.equal(FUNCIONES.length, 5)
  assert.deepEqual(FUNCIONES.map((f) => f.clave), ['arca', 'stock', 'precios_proveedor', 'cuentas_corrientes', 'reportes'])
  FUNCIONES.forEach((f) => {
    assert.ok(f.titulo && f.texto, f.clave)
    assert.ok(Array.isArray(f.puntos) && f.puntos.length >= 2 && f.puntos.length <= 3, f.clave)
  })
  assert.doesNotMatch(JSON.stringify(FUNCIONES), /Mercado Libre/)
  const fuente = await leer('src/components/landing/Funciones.vue')
  assert.match(fuente, /FUNCIONES/)
  assert.match(fuente, /data-seccion="funciones"/)
  assert.match(fuente, /id="funciones"/)
})

test('Funciones: el stock no promete las sugerencias de reposición (requieren el paquete Agentes de IA)', () => {
  const stock = FUNCIONES.find((f) => f.clave === 'stock')
  const texto = JSON.stringify(stock)
  assert.doesNotMatch(texto, /sugerencias/i)
  assert.ok(stock.puntos.some((p) => /Mínimo y máximo por sucursal/.test(p)))
})

test('Precios: si el admin apaga la promo (porcentaje 0) no queda ningún texto de descuento y el precio es el lleno', async () => {
  const contrato = {
    version: 2,
    gestion: {
      planes: [
        { clave: 'inicial', nombre: 'Inicial', desde: 0, hasta: 200, usuarios: 1, abono: 55900, excedente: 760 },
        { clave: 'intermedio', nombre: 'Intermedio', desde: 201, hasta: 600, usuarios: 2, abono: 85400, excedente: 570 },
        { clave: 'empresa', nombre: 'Empresa', desde: 601, hasta: null, usuarios: 3, abono: 182700, excedente: null },
      ],
      usuario_extra: 19000,
      descuento_bienvenida: { porcentaje: 0, meses: 3 },
    },
    tienda: { mensualidad: 24900 },
    agentes: { paquetes: [{ clave: 'inicial', nombre: 'Inicial', mensualidad: 20100 }] },
    implementaciones: { items: [{ clave: 'gestion', precio: 628400 }], tres_juntos: { descuento_porcentaje: 30, precio: 1319640 } },
  }
  const r = precios_desde_admin(contrato)
  assert.deepEqual(r.planes.map((p) => p.promocional), [55900, 85400, 182700])
  assert.equal(r.descuento.porcentaje, 0)
  const fuente = await leer('src/components/landing/Precios.vue')
  /* `aplicar` usa el descuento que devuelve el admin, sin volver a 50 %/3 meses. */
  assert.match(fuente, /this\.descuento = precios\.descuento\s*\n/)
  assert.doesNotMatch(fuente, /: this\.descuento\n/)
  /* Las dos líneas de descuento sólo se muestran con descuento vigente. */
  assert.match(fuente, /<p v-if="hay_descuento" class="lnd-plan__promo">/)
  assert.match(fuente, /<span v-if="hay_descuento" class="lnd-badge">/)
  assert.match(fuente, /hay_descuento\(\) \{/)
})
