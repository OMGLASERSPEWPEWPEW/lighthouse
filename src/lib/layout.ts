import dagre from '@dagrejs/dagre'
import type { Node, Edge } from '@xyflow/react'
import type { ParsedGraph } from '../types/graph'

const NODE_WIDTH = 200
const NODE_HEIGHT = 80

export interface NodeData {
  label: string
  nodeType: string
  agent: string
  effort: string
  loopPattern: string
  group: string
  done: boolean
  [key: string]: unknown
}

export function computeLayout(graph: ParsedGraph): { nodes: Node<NodeData>[]; edges: Edge[] } {
  const g = new dagre.graphlib.Graph()
  g.setDefaultEdgeLabel(() => ({}))
  g.setGraph({ rankdir: 'TB', nodesep: 40, ranksep: 60, marginx: 20, marginy: 20 })

  const doneSet = new Set<string>()
  for (const phase of graph.phases) {
    for (const track of phase.tracks) {
      for (const item of track.items) {
        if (item.done) doneSet.add(item.nodeId)
      }
    }
  }

  for (const node of graph.nodes) {
    g.setNode(node.id, { width: NODE_WIDTH, height: NODE_HEIGHT })
  }

  for (const edge of graph.edges) {
    if (g.hasNode(edge.source) && g.hasNode(edge.target)) {
      g.setEdge(edge.source, edge.target)
    }
  }

  dagre.layout(g)

  const nodes: Node<NodeData>[] = graph.nodes.map((node) => {
    const pos = g.node(node.id)
    return {
      id: node.id,
      type: 'nodeCard',
      position: { x: (pos?.x ?? 0) - NODE_WIDTH / 2, y: (pos?.y ?? 0) - NODE_HEIGHT / 2 },
      data: {
        label: node.id,
        nodeType: node.type,
        agent: node.agent,
        effort: node.effort,
        loopPattern: node.loopPattern,
        group: node.group,
        done: doneSet.has(node.id),
      },
    }
  })

  const edges: Edge[] = graph.edges
    .filter((e) => g.hasNode(e.source) && g.hasNode(e.target))
    .map((e) => ({
      id: `${e.source}-${e.target}`,
      source: e.source,
      target: e.target,
      type: 'smoothstep',
      animated: !doneSet.has(e.target),
      style: {
        stroke: doneSet.has(e.source) && doneSet.has(e.target) ? '#22c55e' : '#333',
        strokeWidth: 1.5,
      },
    }))

  return { nodes, edges }
}
