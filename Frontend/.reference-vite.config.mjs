import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const configDir = path.dirname(fileURLToPath(import.meta.url))

export default defineConfig({
  root: path.resolve(configDir, '../.tmp-reference-ui/shromikshield'),
  plugins: [react(), tailwindcss()],
  resolve: {
    alias: [
      { find: /^tailwindcss$/, replacement: path.resolve(configDir, 'node_modules/tailwindcss/index.css') },
      { find: /^react$/, replacement: path.resolve(configDir, 'node_modules/react/index.js') },
      { find: /^react\/jsx-runtime$/, replacement: path.resolve(configDir, 'node_modules/react/jsx-runtime.js') },
      { find: /^react\/jsx-dev-runtime$/, replacement: path.resolve(configDir, 'node_modules/react/jsx-dev-runtime.js') },
      { find: /^react-dom$/, replacement: path.resolve(configDir, 'node_modules/react-dom/index.js') },
      { find: /^react-dom\/client$/, replacement: path.resolve(configDir, 'node_modules/react-dom/client.js') },
      { find: '@fontsource/anek-bangla', replacement: path.resolve(configDir, 'node_modules/@fontsource/anek-bangla') },
      { find: '@fontsource/hind-siliguri', replacement: path.resolve(configDir, 'node_modules/@fontsource/hind-siliguri') },
    ],
  },
})
