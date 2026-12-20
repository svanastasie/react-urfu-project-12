import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

const chatServer = 'http://127.0.0.1:5001'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    proxy: {
      '/api': chatServer,
      '/socket.io': {
        target: chatServer,
        ws: true,
      },
    },
  },
})
