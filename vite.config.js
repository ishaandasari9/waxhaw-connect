import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'

// Precache lazy scenes and fonts for an offline demo. Rebuilds get fresh caches.
function offlineAssets() {
  return {
    name: 'offline-assets',
    apply: 'build',
    generateBundle(_, bundle) {
      const files = Object.keys(bundle).filter(name => !name.endsWith('.map'))
      const version = createHash('sha256').update(files.sort().map(name => {
        const entry = bundle[name]
        return name + (entry.type === 'chunk' ? entry.code : String(entry.source))
      }).join('')).update(readFileSync('public/sw.js')).update(['index.html','preview.html','town-preview.html','neighborhood-preview.html'].map(name=>readFileSync(name,'utf8')).join('')).digest('hex').slice(0, 12)
      const entries = ['/index.html', '/preview.html', '/town-preview.html', '/neighborhood-preview.html']
      this.emitFile({ type: 'asset', fileName: 'sw-precache.js', source: `self.__BUILD_ID=${JSON.stringify(version)};self.__PRECACHE=${JSON.stringify([...new Set([...entries, ...files.map(name => '/' + name)])])};` })
    },
  }
}

export default defineConfig({
  plugins: [react(), offlineAssets()],
  build: {
    rolldownOptions: { input: { main: 'index.html', preview: 'preview.html', town: 'town-preview.html', neighborhood: 'neighborhood-preview.html' } },
  },
})
