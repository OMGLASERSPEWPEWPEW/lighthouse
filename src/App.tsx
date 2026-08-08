import { useState } from 'react'
import { useEventStream } from './hooks/useEventStream'
import { EventFeed } from './components/widgets/EventFeed'
import { StatusBar } from './components/layout/StatusBar'
import { GraphCanvas } from './components/graph/GraphCanvas'
import { NodeDetailPanel } from './components/panels/NodeDetailPanel'
import { useGraphStore } from './stores/graphStore'

const STATUS_DOT_COLORS = {
  connected: '#22c55e',
  connecting: '#f59e0b',
  reconnecting: '#f59e0b',
  disconnected: '#ef4444',
} as const

export default function App() {
  const { status } = useEventStream()
  const graphTitle = useGraphStore((s) => s.graph?.title)
  const [selectedNode, setSelectedNode] = useState<string | null>(null)

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      height: '100dvh',
      backgroundColor: '#0a0a0f',
      color: '#e0ddd4',
      fontFamily: "'JetBrains Mono', monospace",
    }}>
      <header style={{
        padding: '12px 20px',
        borderBottom: '1px solid #1e1e2e',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 18 }}>🔦</span>
          <span style={{ fontSize: 14, fontWeight: 600 }}>Lighthouse</span>
          <span style={{ fontSize: 9, color: '#666', marginLeft: 4 }}>v{__APP_VERSION__}</span>
          {graphTitle && (
            <span style={{ fontSize: 10, color: '#555', marginLeft: 8 }}>
              — {graphTitle}
            </span>
          )}
        </div>
        <div
          style={{
            width: 8,
            height: 8,
            borderRadius: '50%',
            backgroundColor: STATUS_DOT_COLORS[status],
            transition: 'background-color 0.3s',
          }}
          title={status}
        />
      </header>
      <main style={{ flex: 1, display: 'flex', overflow: 'hidden', position: 'relative' }}>
        <div style={{ flex: 1, position: 'relative' }}>
          <GraphCanvas onNodeClick={setSelectedNode} />
        </div>
        {selectedNode && (
          <NodeDetailPanel nodeId={selectedNode} onClose={() => setSelectedNode(null)} />
        )}
        <div style={{ width: 360, borderLeft: '1px solid #1e1e2e', overflow: 'hidden', flexShrink: 0 }}>
          <EventFeed />
        </div>
      </main>
      <StatusBar status={status} />
    </div>
  )
}
