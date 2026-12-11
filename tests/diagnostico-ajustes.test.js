import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
/* Import de espacio de nombres: lo que todavía no existe vale undefined y falla sólo el test que lo usa. */
import * as diagnostico from '../src/components/diagnostico/datos.js'
import * as landing from '../src/components/landing/datos.js'

/* Misión `diagnosticos-admin-y-campana`, parte «diagnostico-ajustes» (11/12/2026): la pregunta 5 habla de
   «inversión mínima» (sin cuotas ni financiación), la landing de precios dice «Inversión mínima: USD N» y la tienda
   suma Mercado Libre. */

const leer = (ruta) => readFile(new URL('../' + ruta, import.meta.url), 'utf8')

/** Contrato v2 mínimo y válido; `implementaciones` lo arma cada test. */
function contrato_con(implementaciones) {
  return {
    version: 2,
    gestion: {
      planes: [
        { clave: 'inicial', nombre: 'Inicial', desde: 0, hasta: 200, usuarios: 1, abono: 55900, excedente: 760 },
        { clave: 'intermedio', nombre: 'Intermedio', desde: 201, hasta: 600, usuarios: 2, abono: 85400, excedente: 570 },
        { clave: 'empresa', nombre: 'Empresa', desde: 601, hasta: null, usuarios: 3, abono: 182700, excedente: null },
      ],
      usuario_extra: 19000,
    },
    tienda: { mensualidad: 24900 },
    agentes: { paquetes: [{ clave: 'inicial', nombre: 'Inicial', mensualidad: 20100 }] },
    implementaciones: implementaciones,
  }
}

const items = [{ clave: 'gestion', precio: 628400 }]

test('CA1: la pregunta del presupuesto habla de la inversión mínima', () => {
  const pregunta = diagnostico.PREGUNTAS.find((p) => p.clave === 'presupuesto')
  assert.equal(
    diagnostico.texto_de_pregunta(pregunta, 400),
    'La inversión mínima es de USD 400, más una mensualidad. ¿Está dentro de lo que pensás invertir?'
  )
})

test('CA1: los valor de las opciones no cambian y ningún texto menciona cuotas ni financiación', () => {
  const pregunta = diagnostico.PREGUNTAS.find((p) => p.clave === 'presupuesto')
  assert.deepEqual(pregunta.opciones.map((o) => o.valor), ['si', 'ver_que_incluye', 'mas_barato'])
  assert.doesNotMatch(JSON.stringify(diagnostico.PREGUNTAS), /cuota|financ/i)
})

test('CA2: el normalizador trae para_arrancar_usd del admin y respalda en 400', () => {
  const con_valor = landing.precios_desde_admin(contrato_con({ para_arrancar_usd: 500, items }))
  assert.equal(con_valor.implementacion.para_arrancar_usd, 500)
  const sin_clave = landing.precios_desde_admin(contrato_con({ items }))
  assert.equal(sin_clave.implementacion.para_arrancar_usd, 400)
  const invalido = landing.precios_desde_admin(contrato_con({ para_arrancar_usd: 0, items }))
  assert.equal(invalido.implementacion.para_arrancar_usd, 400)
  const texto = landing.precios_desde_admin(contrato_con({ para_arrancar_usd: '500', items }))
  assert.equal(texto.implementacion.para_arrancar_usd, 400)
  assert.equal(landing.IMPLEMENTACION.para_arrancar_usd, 400)
})

test('CA2: Precios.vue dice «Inversión mínima» y no «Para arrancar», sin cuotas ni financiación', async () => {
  const fuente = await leer('src/components/landing/Precios.vue')
  const bloque = fuente.slice(fuente.indexOf('<!-- 3. Implementación -->'), fuente.indexOf('<div class="lnd-precios__accion">'))
  assert.ok(bloque.length > 100, 'no se encontró el bloque de implementación')
  assert.match(bloque, /Inversión mínima: USD \{\{ implementacion\.para_arrancar_usd \}\}/)
  assert.match(bloque, /implementacion\.para_arrancar\)/)
  assert.doesNotMatch(fuente, /Para arrancar/)
  assert.match(bloque, /no reembolsable/)
  assert.match(bloque, /El total de la implementación depende de lo que necesite tu negocio: lo vemos juntos en la reunión\./)
  assert.doesNotMatch(bloque, /cuota|financ/i)
})

test('CA3: la tienda online suma Mercado Libre en datos.js y en Precios.vue', async () => {
  const frase = 'Con tus mismos precios y tu mismo stock, sin cargar nada dos veces. Y publicás en Mercado Libre desde el mismo sistema.'
  const tienda = landing.PARTES.find((p) => p.clave === 'tienda')
  assert.equal(tienda.texto, frase)
  const fuente = await leer('src/components/landing/Precios.vue')
  assert.ok(fuente.includes(frase), 'la tarjeta de Precios.vue no trae la frase de Mercado Libre')
})
