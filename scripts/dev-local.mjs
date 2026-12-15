/*
  Runtime-agnostic local dev server.

  `vite dev` with @cloudflare/vite-plugin spawns the workerd binary, which some
  machines block (WDAC / AppLocker -> "spawn UNKNOWN"). This runner serves the
  same Vite SPA and the exact same Hono API (src/worker/api.ts) in plain Node,
  so the API contract is identical and no workerd binary is executed.

  Usage:  npm run dev:local     (http://localhost:5305)
*/
import { createServer as createHttpServer } from 'node:http'
import { Readable } from 'node:stream'

import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { createServer } from 'vite'

const PORT = Number(process.env.PORT ?? 5305)
const HOST = process.env.HOST ?? '0.0.0.0'

const vite = await createServer({
  configFile: false,
  appType: 'spa',
  plugins: [react(), tailwindcss()],
  server: { middlewareMode: true, hmr: { port: PORT + 1 } },
  logLevel: 'info',
})

const loadApi = async () => (await vite.ssrLoadModule('/src/worker/api.ts')).api

const CORS = {
  'access-control-allow-origin': '*',
  'access-control-allow-methods': 'GET,POST,PUT,PATCH,DELETE,OPTIONS',
  'access-control-allow-headers': 'content-type,authorization',
  'access-control-max-age': '86400',
}

const readBody = (req) =>
  new Promise((resolve, reject) => {
    const chunks = []
    req.on('data', (chunk) => chunks.push(chunk))
    req.on('end', () => resolve(Buffer.concat(chunks)))
    req.on('error', reject)
  })

const server = createHttpServer(async (req, res) => {
  const url = req.url ?? '/'

  try {
    if (url.startsWith('/api')) {
      if (req.method === 'OPTIONS') {
        res.writeHead(204, CORS)
        res.end()
        return
      }

      const headers = new Headers()
      for (const [key, value] of Object.entries(req.headers)) {
        if (value === undefined) continue
        if (Array.isArray(value)) value.forEach((item) => headers.append(key, item))
        else headers.set(key, value)
      }

      const method = req.method ?? 'GET'
      const body = method === 'GET' || method === 'HEAD' ? undefined : await readBody(req)
      const request = new Request(`http://${req.headers.host ?? 'localhost'}${url}`, { method, headers, body })

      // Re-resolve the module per request so edits to the API hot-reload.
      const api = await loadApi()
      const response = await api.fetch(request)

      const out = { ...CORS }
      response.headers.forEach((value, key) => {
        out[key.toLowerCase()] = value
      })
      res.writeHead(response.status, out)

      if (response.body) {
        Readable.fromWeb(response.body).pipe(res)
      } else {
        res.end()
      }
      return
    }

    vite.middlewares(req, res)
  } catch (error) {
    vite.ssrFixStacktrace(error)
    console.error(error)
    if (!res.headersSent) {
      res.writeHead(500, { 'content-type': 'application/json' })
      res.end(JSON.stringify({ error: 'Internal dev server error' }))
    } else {
      res.end()
    }
  }
})

server.listen(PORT, HOST, () => {
  console.log(`\n  EXPORTSENTRY AI dev (node runtime, no workerd)`)
  console.log(`  -> http://localhost:${PORT}   API: http://localhost:${PORT}/api/health\n`)
})
