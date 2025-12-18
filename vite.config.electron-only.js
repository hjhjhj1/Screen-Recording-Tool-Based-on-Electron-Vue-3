import { defineConfig } from 'vite'

export default defineConfig({
  root: 'electron',
  build: {
    outDir: '../dist-electron',
    rollupOptions: {
      input: {
        main: 'main.js',
        preload: 'preload.js',
      },
      external: ['electron'],
    },
  },
})
