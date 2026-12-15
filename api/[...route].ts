import { api } from '../src/worker/api'

export const config = { runtime: 'edge' }

export default function handler(request: Request) {
  return api.fetch(request)
}
