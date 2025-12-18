import { defineConfig } from 'vite'
import { copyFileSync, existsSync } from 'fs'
import { resolve } from 'path'

export default defineConfig({
  build: {
    outDir: 'dist-electron',
    lib: {
      entry: 'electron/main.js',
      formats: ['cjs'],
      fileName: () => 'main.cjs'
    },
    rollupOptions: {
      external: ['electron', 'path', 'os']
    },
    // 构建完成后复制preload.js文件
    writeBundle() {
      const preloadSource = resolve(__dirname, 'electron/preload.js')
      const preloadDest = resolve(__dirname, 'dist-electron/preload.js')

      try {
        if (existsSync(preloadSource)) {
          copyFileSync(preloadSource, preloadDest)
          console.log('✓ preload.js 文件已成功复制到dist-electron目录')
        } else {
          console.warn('⚠️  preload.js源文件不存在:', preloadSource)
        }
      } catch (error) {
        console.error('❌ 复制preload.js文件失败:', error)
      }
    }
  }
})
