import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// Vercel hosts the SPA as static files in dist/client and runs the API from
// api/[...route].ts, so this build needs no Cloudflare plugin or Worker bundle.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: { outDir: 'dist/client' },
  server: { port: 5305, strictPort: false },
})
