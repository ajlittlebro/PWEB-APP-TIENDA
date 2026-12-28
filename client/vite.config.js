import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  // idioma.js waits for its dictionary before the page starts.
  build: { target: "es2022" },
})
