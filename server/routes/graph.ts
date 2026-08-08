import { Router } from 'express'
import { existsSync } from 'fs'
import { parseGraphFile } from '../parser/graph-engineering.js'

export const graphRouter = Router()

graphRouter.get('/api/graph', (req, res) => {
  const filePath = req.query.file as string | undefined
  if (!filePath) {
    res.status(400).json({ error: 'Missing ?file= query parameter' })
    return
  }
  if (!existsSync(filePath)) {
    res.status(404).json({ error: `File not found: ${filePath}` })
    return
  }
  try {
    const graph = parseGraphFile(filePath)
    res.json(graph)
  } catch (err) {
    res.status(500).json({ error: `Parse error: ${(err as Error).message}` })
  }
})
