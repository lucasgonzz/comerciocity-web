import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { test } from 'node:test'
import { runInNewContext } from 'node:vm'
import { compile, createSSRApp } from 'vue'
import { parse } from 'vue/compiler-sfc'
import { renderToString } from 'vue/server-renderer'
import * as whatsapp from '../src/analitica/atribucion-whatsapp.js'

const NUMERO_PERSONAL = '/5493444622139'
const NUMERO_PRINCIPAL = '/543444544199'
const REFERENCIA = 'a'.repeat(32)

function leer_componente(nombre) {
  const archivo = new URL('../src/components/diagnostico/' + nombre + '.vue', import.meta.url)
  return parse(readFileSync(archivo, 'utf8')).descriptor
}

test('el diagnóstico abre el número personal con o sin referencia, y el resto de la web conserva el número principal', () => {
  const script = leer_componente('Index').script.content
  const armado_inicial = script.match(/cta_url:\s*(armar_url_whatsapp\([^)]*\))/)[1]
  const armado_con_referencia = script.match(/this\.cta_url = (armar_url_whatsapp\([^)]*\))/)[1]
  const contexto = { ...whatsapp, referencia: REFERENCIA }
  const inicial = new URL(runInNewContext(armado_inicial, contexto))
  const con_referencia = new URL(runInNewContext(armado_con_referencia, contexto))

  assert.equal(inicial.pathname, NUMERO_PERSONAL)
  assert.equal(con_referencia.pathname, NUMERO_PERSONAL)
  assert.equal(inicial.searchParams.get('text'), whatsapp.TEXTO_CTA_DIAGNOSTICO)
  assert.equal(con_referencia.searchParams.get('text'), whatsapp.TEXTO_CTA_DIAGNOSTICO + ' [CC:' + REFERENCIA + ']')
  assert.equal(new URL(whatsapp.armar_url_whatsapp(REFERENCIA)).pathname, NUMERO_PRINCIPAL)
})

const enlace_personal = 'https://wa.me' + NUMERO_PERSONAL
const render_turnos = compile(leer_componente('TurnosReunion').template.content)

function renderizar_turnos(estado) {
  const app = createSSRApp({
    data: () => ({
      cta_url: enlace_personal, cargando: false, confirmada: null, sin_turnos: false, mensaje_final: '',
      duracion_minutos: 30, modo: 'calendario', dias: [], dia_activo: null, aviso: '', resumen: '',
      eleccion_completa: false, reservando: false, ...estado,
    }),
    methods: { reservar() {} },
    render: render_turnos,
  })
  return renderToString(app)
}

for (const [nombre, estado] of [
  ['mientras carga los turnos', { cargando: true }],
  ['cuando ofrece horarios', {}],
  ['sin horarios', { sin_turnos: true }],
  ['si falla la agenda', { mensaje_final: 'Error al cargar horarios.' }],
  ['tras confirmar la reserva', { confirmada: { estado: 'agendada', texto: 'jueves a las 10:00', meet_url: 'https://meet.google.com/abc' } }],
]) {
  test('el calificado tiene un único acceso al WhatsApp personal ' + nombre, async () => {
    const html = await renderizar_turnos(estado)
    const enlaces = [...html.matchAll(/href="(https:\/\/wa\.me[^"]+)"/g)].map((enlace) => enlace[1])
    assert.deepEqual(enlaces, [enlace_personal])
  })
}

test('el tibio puede hablar por WhatsApp y el descalificado va a conocer ComercioCity', async () => {
  const render = compile(leer_componente('Resultado').template.content)
  const renderizar_resultado = (resultado) => renderToString(createSSRApp({
    components: { TurnosReunion: { render: () => null } },
    data: () => ({
      resultado, recomendacion: { titular: 'Resultado', parrafos: [] }, cierre: '', cta_url: enlace_personal,
    }),
    render,
  }))

  const tibio = await renderizar_resultado('tibio')
  assert.ok(tibio.includes('href="' + enlace_personal + '"'))
  const descalificado = await renderizar_resultado('descalificado')
  assert.doesNotMatch(descalificado, /wa\.me/)
  assert.match(descalificado, /Conocer ComercioCity/)
})
