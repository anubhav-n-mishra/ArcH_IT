import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
export default defineConfig({
  plugins: [react()],
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (
            id.includes('/src/questions/') ||
            id.includes('/src/matrix/') ||
            id.includes('/src/course.txt')
          )
            return 'curriculum'
          if (id.includes('node_modules')) return 'vendor'
        },
      },
    },
  },
})
