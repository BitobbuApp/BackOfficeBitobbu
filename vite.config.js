import react from '@vitejs/plugin-react'
import path from 'path'
import { defineConfig } from 'vite'

const APP_VERSION = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 12) || Date.now().toString()

function versionManifestPlugin(version) {
  return {
    name: 'bitobbu-version-manifest',
    generateBundle() {
      this.emitFile({
        type: 'asset',
        fileName: 'version.json',
        source: JSON.stringify({ version }),
      })
    },
  }
}

export default defineConfig({
  define: {
    __APP_VERSION__: JSON.stringify(APP_VERSION),
  },
  plugins: [
    react(),
    versionManifestPlugin(APP_VERSION),
  ],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
  server: {
    // Serve index.html for all routes in dev — fixes F5 refresh 404s
    historyApiFallback: true,
  },
})
