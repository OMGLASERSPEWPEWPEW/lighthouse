import { useCallback, useEffect, useMemo } from 'react'
import {
  ReactFlow,
  Background,
  Controls,
  MiniMap,
  useNodesState,
  useEdgesState,
} from '@xyflow/react'
import '@xyflow/react/dist/style.css'
import { useGraphStore } from '../../stores/graphStore'
import { computeLayout } from '../../lib/layout'
import { NodeCard } from './NodeCard'

const nodeTypes = { nodeCard: NodeCard }

export function GraphCanvas({ onNodeClick }: { onNodeClick?: (nodeId: string) => void }) {
  const graph = useGraphStore((s) => s.graph)
  const loading = useGraphStore((s) => s.loading)
  const error = useGraphStore((s) => s.error)
  const loadGraph = useGraphStore((s) => s.loadGraph)

  const [nodes, setNodes, onNodesChange] = useNodesState([])
  const [edges, setEdges, onEdgesChange] = useEdgesState([])

  useEffect(() => {
    loadGraph('/Users/dericortiz/Development/aoa/docs/graph-engineering.md')
  }, [loadGraph])

  useEffect(() => {
    if (!graph) return
    const layout = computeLayout(graph)
    setNodes(layout.nodes)
    setEdges(layout.edges)
  }, [graph, setNodes, setEdges])

  const onInit = useCallback((instance: { fitView: () => void }) => {
    setTimeout(() => instance.fitView(), 100)
  }, [])

  const miniMapNodeColor = useMemo(() => {
    return (node: { data?: { done?: boolean } }) =>
      node.data?.done ? '#22c55e' : '#333'
  }, [])

  if (loading) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#555' }}>
        Loading graph...
      </div>
    )
  }

  if (error) {
    return (
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: '#ef4444' }}>
        {error}
      </div>
    )
  }

  if (!graph) return null

  return (
    <ReactFlow
      nodes={nodes}
      edges={edges}
      onNodesChange={onNodesChange}
      onEdgesChange={onEdgesChange}
      onNodeClick={(_event, node) => onNodeClick?.(node.id)}
      onInit={onInit}
      nodeTypes={nodeTypes}
      fitView
      minZoom={0.1}
      maxZoom={2}
      proOptions={{ hideAttribution: true }}
      style={{ backgroundColor: '#0a0a0f' }}
    >
      <Background color="#1a1a2e" gap={20} size={1} />
      <Controls
        showInteractive={false}
        style={{ backgroundColor: '#111118', borderColor: '#1e1e2e' }}
      />
      <MiniMap
        nodeColor={miniMapNodeColor}
        style={{ backgroundColor: '#111118', border: '1px solid #1e1e2e' }}
        maskColor="rgba(0,0,0,0.7)"
      />
    </ReactFlow>
  )
}
