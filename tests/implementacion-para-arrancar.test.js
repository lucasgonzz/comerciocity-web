import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
/* Import de espacio de nombres: lo que todavía no existe vale undefined y falla el test que lo usa. */
import * as datos from '../src/components/landing/datos.js'
const { IMPLEMENTACION, precios_desde_admin } = datos

/* Misión `embudo-prueba-y-reunion-lucas` (03/12/2026, decisión del Coordinador §12 del plan): el bloque de
   implementación de la landing no lista precio por producto ni combo; muestra «Para arrancar: $X» y dice que el
   total depende de lo que necesite el negocio. */

const leer = (ruta) => readFile(new URL('../' + ruta, import.meta.url), 'utf8')

/** Contrato v2 mínimo y válido; `implementaciones` lo arma cada test. */
function contrato_con(implementaciones) {
  return {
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
    agentes: { paquetes: [{ clave: 'inicial', nombre: 'Inicial', mensualidad: 20100 }] },
    implementaciones: implementaciones,
  }
}

test('el respaldo de datos.js trae «para arrancar» en $628.400', () => {
  assert.equal(IMPLEMENTACION.para_arrancar, 628400)
})

test('el endpoint con `para_arrancar` manda sobre el respaldo', () => {
  const r = precios_desde_admin(contrato_con({
    para_arrancar: 700000,
    items: [{ clave: 'gestion', precio: 1885200 }, { clave: 'tienda', precio: 628400 }, { clave: 'agentes', precio: 628400 }, { clave: 'agentes_full', precio: 628400 }],
    tres_juntos: { descuento_porcentaje: 0, precio: 3142000 },
  }))
  assert.equal(r.implementacion.para_arrancar, 700000)
})

test('un endpoint que todavía no trae `para_arrancar` (o lo trae null) usa el respaldo y no rompe', () => {
  const sin_clave = precios_desde_admin(contrato_con({
    items: [{ clave: 'gestion', precio: 628400 }],
    tres_juntos: { descuento_porcentaje: 30, precio: 1319640 },
  }))
  assert.equal(sin_clave.implementacion.para_arrancar, 628400)
  const con_null = precios_desde_admin(contrato_con({
    para_arrancar: null,
    items: [{ clave: 'gestion', precio: 1885200 }],
    tres_juntos: { descuento_porcentaje: 0, precio: 1885200 },
  }))
  assert.equal(con_null.implementacion.para_arrancar, 628400)
})

test('el bloque de implementación no muestra precio por producto, combo ni «la mitad»', async () => {
  const fuente = await leer('src/components/landing/Precios.vue')
  const bloque = fuente.slice(fuente.indexOf('<!-- 3. Implementación -->'), fuente.indexOf('<div class="lnd-precios__accion">'))
  assert.ok(bloque.length > 100, 'no se encontró el bloque de implementación')
  assert.match(bloque, /Inversión mínima/)
  assert.match(bloque, /implementacion\.para_arrancar/)
  assert.match(bloque, /El total de la implementación depende de lo que necesite tu negocio: lo vemos juntos en la reunión\./)
  assert.doesNotMatch(bloque, /por producto/)
  assert.doesNotMatch(bloque, /[Ll]as tres juntas|las_tres|lnd-impl__off|% off/)
  assert.doesNotMatch(bloque, /la mitad/)
})
