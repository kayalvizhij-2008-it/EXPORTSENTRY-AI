import { Hono } from 'hono'

import { api } from './api'

/*
  Cloudflare Worker entry: the shared demo API plus the SPA asset fallback.
  The API itself lives in src/worker/api.ts so Vercel can serve the same routes.
*/
type Env = { ASSETS: Fetcher }

const app = new Hono<{ Bindings: Env }>()

app.route('/', api)
app.all('*', (c) => c.env.ASSETS.fetch(c.req.raw))

export default app
