import { createRouter, createWebHistory } from 'vue-router'
import Home from '../views/Home.vue'
import Prueba from '../views/Prueba.vue'

const routes = [
  {
    path: '/inicio',
    redirect: (to) => ({ path: '/', query: to.query, hash: to.hash }),
  },
  {
    path: '/',
    name: 'Home',
    component: Home,
  },
  /* La agenda de la demo por turno (misión `demo-autogestionada-landing`, 22/10/2026). Desde el
     3/11/2026 (programa «Prueba gratuita de 7 días») queda FUERA del flujo principal: ningún botón
     de la página la abre; sigue viva en esta ruta para quien tenga el link (los dos circuitos
     conviven hasta que Lucas apague la demo por turno). Es la misma Home con el modal abierto. */
  {
    path: '/demo',
    name: 'Demo',
    component: Home,
    meta: { agenda: true },
  },
  /* El alta de la prueba gratuita de 7 días. Con `uuid`, la página retoma el seguimiento del
     armado del sistema (por si el visitante recarga o vuelve desde el correo). */
  {
    path: '/prueba/:uuid?',
    name: 'Prueba',
    component: Prueba,
    props: true,
  },
  /* La MISMA página de alta, en `/instalacion` (Lucas, 14/12/2026: es la URL que se reparte). Es un registro
     aparte (nombre `Instalacion`) y no un alias para que la vista sepa por dónde entró el visitante y
     mantenga esa misma base en sus redirecciones internas. `/prueba` sigue vivo: hay links y correos del
     admin ya repartidos que apuntan a `/prueba/<uuid>`. */
  {
    path: '/instalacion/:uuid?',
    name: 'Instalacion',
    component: Prueba,
    props: true,
  },
  /* El diagnóstico de calificación (misión `formulario-calificacion-leads`, 9/12/2026): la página a la
     que lleva la publicidad de Meta. LAZY a propósito: su texto y su CSS van en un chunk aparte y la Home
     no suma ni un byte (el grep del build busca «Respondé 6 preguntas» en el chunk de entrada). */
  {
    path: '/diagnostico',
    name: 'Diagnostico',
    component: () => import('../views/Diagnostico.vue'),
  },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
  scrollBehavior() {
    return { top: 0 }
  },
})

export default router
