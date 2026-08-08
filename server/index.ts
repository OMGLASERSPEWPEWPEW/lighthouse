import express from 'express'
import { createServer } from 'http'
import { WebSocketServer, WebSocket } from 'ws'
import { graphRouter } from './routes/graph.js'

const app = express()
app.use((_req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type')
  if (_req.method === 'OPTIONS') { res.status(204).end(); return }
  next()
})
app.use(express.json())
app.use(graphRouter)

const server = createServer(app)
const wss = new WebSocketServer({ server, path: '/ws' })

const clients = new Set<WebSocket>()

wss.on('connection', (ws) => {
  clients.add(ws)
  console.log(`[lighthouse] client connected (${clients.size} total)`)
  ws.on('close', () => {
    clients.delete(ws)
    console.log(`[lighthouse] client disconnected (${clients.size} total)`)
  })
})

app.get('/', (_req, res) => {
  res.json({ name: 'lighthouse', version: '0.1.0', dashboard: 'http://localhost:5205', ws: 'ws://localhost:3032/ws' })
})

app.get('/favicon.ico', (_req, res) => res.status(204).end())

app.post('/api/events', (req, res) => {
  const event = req.body
  console.log(`[lighthouse] event: ${event.hook_event_name} ${event.tool_name || ''}`)
  for (const client of clients) {
    if (client.readyState === WebSocket.OPEN) {
      client.send(JSON.stringify({ type: 'hook-event', data: event }))
    }
  }
  res.json({ ok: true })
})

app.get('/api/health', (_req, res) => {
  res.json({ status: 'ok', clients: clients.size })
})

const PORT = 3032
server.listen(PORT, '0.0.0.0', () => {
  console.log(`[lighthouse] server running on http://0.0.0.0:${PORT}`)
  console.log(`[lighthouse] WebSocket on ws://0.0.0.0:${PORT}/ws`)
})
