import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { fileURLToPath, URL } from 'node:url'
import { plugin_alta_html } from './scripts/generar-alta-html.js'

export default defineConfig({
  /* plugin_alta_html: genera dist/alta.html con la vista previa neutra de /prueba. */
  plugins: [vue(), plugin_alta_html()],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  server: {
    watch: {
      // Ignorar archivos comprimidos para que no causen crashes al watcher
      ignored: ['**/*.zip', '**/*.rar', '**/*.7z'],
    },
  },
})
