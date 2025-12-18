import { defineConfig } from 'vite'
import electron from 'vite-plugin-electron'

export default defineConfig({
  plugins: [
    electron({
      main: {
        entry: 'electron/main.js',
      },
      preload: {
        input: {
          preload: 'electron/preload.js',
        },
      },
    }),
  ],
  root: '.',
  build: {
    outDir: 'dist-electron',
    rollupOptions: {
      input: {
        main: 'electron/main.js',
        preload: 'electron/preload.js',
      },
      external: ['electron'],
    },
  },
})
