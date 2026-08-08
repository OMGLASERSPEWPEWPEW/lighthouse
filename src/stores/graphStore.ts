import { create } from 'zustand'
import type { ParsedGraph } from '../types/graph'

const API_BASE = 'http://localhost:3032'

interface GraphStore {
  graph: ParsedGraph | null
  loading: boolean
  error: string | null
  loadGraph: (filePath: string) => Promise<void>
}

export const useGraphStore = create<GraphStore>((set) => ({
  graph: null,
  loading: false,
  error: null,

  loadGraph: async (filePath: string) => {
    set({ loading: true, error: null })
    try {
      const res = await fetch(`${API_BASE}/api/graph?file=${encodeURIComponent(filePath)}`)
      if (!res.ok) {
        const body = await res.json().catch(() => ({ error: res.statusText }))
        set({ loading: false, error: body.error || res.statusText })
        return
      }
      const graph: ParsedGraph = await res.json()
      set({ graph, loading: false })
    } catch (err) {
      set({ loading: false, error: (err as Error).message })
    }
  },
}))
