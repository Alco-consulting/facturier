import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

// `npm run build`        -> build classique dans dist/ (à déployer sur un hébergeur)
// `npm run build:single` -> un seul fichier HTML autonome dans dist-single/
export default defineConfig(({ mode }) => ({
  plugins: [react(), mode === 'single' && viteSingleFile()].filter(Boolean),
  build: mode === 'single' ? { outDir: 'dist-single' } : {},
}))
