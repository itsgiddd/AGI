import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite config tuned for Tauri: fixed dev port, keep Tauri's console output visible.
export default defineConfig({
  plugins: [react()],
  clearScreen: false,
  server: {
    port: 5173,
    strictPort: true,
  },
})
