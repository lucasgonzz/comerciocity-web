<template>
  <!-- La notebook del hero (misión `landing-gestion-ordenada`, 30/11/2026): una pantalla del sistema de gestión dibujada
       en HTML/CSS con datos ILUSTRATIVOS (no son de ningún cliente), con una barra lateral oscura con los módulos reales
       del sistema y un tablero de Reportes, más dos tarjetas flotantes superpuestas (un mini Listado y el aviso de una
       factura emitida), al estilo de las páginas de Contagram y Contabilium.

       Si existe `src/assets/hero/hero-pc.webp` (la imagen que Lucas genere), se muestra ESA imagen en lugar del dibujo:
       el `import.meta.glob` de abajo no rompe el build cuando el archivo no está.

       Todo el dibujo está en `em` y el tamaño base sale del ancho del contenedor (`cqw` en landing.css): la notebook se
       ve idéntica en el teléfono y en la compu, sólo más chica. Es decorativo: el contenedor es un `role="img"` con una
       descripción y el dibujo va `aria-hidden`. -->
  <div class="lnd-pc" role="img" :aria-label="descripcion">
    <img
      v-if="imagen"
      class="lnd-pc__imagen"
      :src="imagen"
      alt=""
      width="1200"
      height="800"
      decoding="async"
    />

    <div v-else class="lnd-pc__escena" aria-hidden="true">
      <div class="lnd-pc__notebook">
        <div class="lnd-pc__marco">
          <div class="lnd-pc__pantalla">
            <!-- Barra lateral oscura: los módulos de ComercioCity. -->
            <aside class="lnd-pc__lateral">
              <p class="lnd-pc__marca"><img :src="isotipo" alt="" width="20" height="20" />ComercioCity</p>
              <ul>
                <li v-for="modulo in modulos" :key="modulo" :class="{ 'lnd-pc__modulo--activo': modulo === 'Reportes' }">
                  <i></i>{{ modulo }}
                </li>
              </ul>
            </aside>

            <!-- Tablero de Reportes. -->
            <div class="lnd-pc__contenido">
              <div class="lnd-pc__cabecera">
                <p class="lnd-pc__titulo">Reportes</p>
                <span class="lnd-pc__periodo">Este mes</span>
              </div>
              <div class="lnd-pc__solapas">
                <span class="lnd-pc__solapa--activa">Estado de Resultados</span>
                <span>Flujo de Caja</span>
                <span>Gráficos</span>
                <span>Artículos</span>
              </div>

              <div class="lnd-pc__kpis">
                <div v-for="kpi in kpis" :key="kpi.nombre" class="lnd-pc__kpi">
                  <span>{{ kpi.nombre }}</span>
                  <b>{{ kpi.monto }}</b>
                </div>
              </div>

              <div class="lnd-pc__tarjeta">
                <p class="lnd-pc__tarjeta-titulo">A dónde va cada peso vendido</p>
                <div class="lnd-pc__apilada">
                  <span class="lnd-pc__tramo lnd-pc__tramo--mercaderia" style="width: 64%">Mercadería 64 %</span>
                  <span class="lnd-pc__tramo lnd-pc__tramo--gastos" style="width: 15%">Gastos</span>
                  <span class="lnd-pc__tramo lnd-pc__tramo--resultado" style="width: 21%">Resultado</span>
                </div>
                <div class="lnd-pc__barras">
                  <i v-for="(alto, indice) in barras" :key="indice" :style="{ height: alto + '%' }"></i>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="lnd-pc__base"></div>
      </div>

      <!-- Tarjeta flotante: un mini Listado de artículos. -->
      <div class="lnd-pc__flota lnd-pc__flota--listado">
        <p class="lnd-pc__flota-titulo">Listado</p>
        <div class="lnd-pc__fila lnd-pc__fila--cabecera"><span>Artículo</span><span>Stock</span><span>Precio</span></div>
        <div v-for="articulo in articulos" :key="articulo.nombre" class="lnd-pc__fila">
          <span>{{ articulo.nombre }}</span><span>{{ articulo.stock }}</span><b>{{ articulo.precio }}</b>
        </div>
      </div>

      <!-- Tarjeta flotante: la factura que sale al guardar la venta. -->
      <div class="lnd-pc__flota lnd-pc__flota--factura">
        <span class="lnd-pc__tilde">✓</span>
        <div>
          <b>Factura A emitida</b>
          <span>ARCA ✓ · Autorizada</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script>
import isotipo from '../../assets/marca/isotipo-comerciocity.svg'

/**
 * La imagen de la notebook que Lucas genere con ChatGPT, si existe. `import.meta.glob` con un archivo que no está
 * devuelve `{}` (no rompe el build); con el archivo, `{ '<ruta>': '<url>' }`.
 */
const IMAGENES_HERO = import.meta.glob('../../assets/hero/hero-pc.webp', { eager: true, import: 'default' })

/** Los módulos de la barra lateral: los reales del sistema de gestión. */
const MODULOS = ['Reportes', 'Listado', 'Vender', 'Alertas', 'Ventas', 'Proveedores', 'Clientes', 'Tienda Online', 'Tesorería', 'ABM']

/**
 * Las cifras del tablero. 🔴 Ilustrativas y redondas, no son de ningún cliente. Cierran entre sí: 4.250.000 de ventas
 * − 2.720.000 de mercadería = 1.530.000 de resultado bruto; − 620.000 de gastos = 910.000 de resultado operativo; y la
 * barra apilada es 64 % / 15 % / 21 % de lo vendido.
 */
const KPIS = [
  { nombre: 'Ventas netas', monto: '$4.250.000' },
  { nombre: 'Resultado bruto', monto: '$1.530.000' },
  { nombre: 'Gastos', monto: '$620.000' },
  { nombre: 'Resultado operativo', monto: '$910.000' },
]

/** Artículos del mini listado (los mismos de la tienda de la sección «tres partes»; montos ilustrativos). */
const ARTICULOS = [
  { nombre: 'Taladro percutor 13 mm', stock: '24', precio: '$85.700' },
  { nombre: 'Amoladora 115 mm', stock: '12', precio: '$59.500' },
  { nombre: 'Llaves combinadas x8', stock: '31', precio: '$33.300' },
]

export default {
  name: 'HeroPantalla',

  data() {
    const urls = Object.keys(IMAGENES_HERO).map(function (ruta) {
      return IMAGENES_HERO[ruta]
    })
    return {
      /** URL de hero-pc.webp, o null si no existe (entonces se dibuja la pantalla). */
      imagen: urls.length ? urls[0] : null,
      isotipo,
      modulos: MODULOS,
      kpis: KPIS,
      articulos: ARTICULOS,
      /** Alturas (%) de las barras del gráfico de ventas por día. */
      barras: [38, 52, 44, 66, 58, 82, 70, 90],
      descripcion:
        'Una notebook con el sistema de ComercioCity: a la izquierda el menú de módulos y, en el centro, el reporte «A dónde va cada peso vendido» con las ventas, el resultado y los gastos; encima, un listado de artículos con su stock y precio, y el aviso de una factura A emitida y autorizada por ARCA.',
    }
  },
}
</script>
