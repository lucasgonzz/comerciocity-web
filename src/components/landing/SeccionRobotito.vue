<template>
  <!-- Robotito: la guía que señala en la pantalla dónde tocar. Es real y está publicada (empresa 4.3.46 en adelante,
       informes `20261108-robotito-tours-soporte` y `20261110-robotito-tarjetas-y-recorridos`): se le pregunta a
       Soporte cómo se hace algo y, si la persona acepta el recorrido, Robotito la guía paso a paso sobre su propia
       pantalla. A la derecha, `RobotitoDemo` lo muestra en una animación sobre una ventana armada para el ejemplo
       (desde el 30/11/2026: «¿Cómo cargo el pago de un cliente?»; antes era una «pantallita» estática). -->
  <section class="lnd-seccion lnd-seccion--oscura" data-seccion="robotito">
    <div class="lnd-contenedor lnd-robot-grilla">
      <div>
        <p class="lnd-eyebrow">Nunca te quedás trabado</p>
        <h2 class="lnd-h2">¿No sabés cómo se hace algo? Preguntale a Robotito.</h2>
        <div class="lnd-robot">
          <robotito class="lnd-robot__figura" pose="saludo" />
          <p class="lnd-globo">
            Me preguntás en Soporte y te señalo en la pantalla dónde tocar, paso a paso, sin salir de lo que estás
            haciendo.
          </p>
        </div>
      </div>

      <div>
        <!-- La animación del recorrido «cargar el pago de un cliente» (RobotitoDemo.vue). -->
        <robotito-demo />
        <p class="lnd-persona">Y si preferís escribir por WhatsApp, Martín, de soporte, te contesta ahí.</p>
      </div>
    </div>
  </section>
</template>

<script>
import Robotito from './Robotito.vue'
import RobotitoDemo from './RobotitoDemo.vue'

export default {
  name: 'SeccionRobotito',

  components: { Robotito, RobotitoDemo },
}
</script>
