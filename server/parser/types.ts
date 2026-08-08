export interface GraphNode {
  id: string
  type: string
  agent: string
  dependsOn: string[]
  inputs: string
  outputs: string
  loopPattern: string
  successCriteria: string
  effort: string
  group: string
}

export interface GraphEdge {
  source: string
  target: string
}

export interface LoopSpec {
  nodeId: string
  trigger: string
  steps: string[]
  evaluator: string
  retry: string
  stopCondition: string
}

export interface SharedStateEntry {
  key: string
  type: string
  setBy: string
  consumedBy: string
}

export interface BuildPhase {
  index: number
  name: string
  tracks: BuildTrack[]
}

export interface BuildTrack {
  name: string | null
  items: PhaseItem[]
}

export interface PhaseItem {
  nodeId: string
  done: boolean
}

export interface ParsedGraph {
  title: string
  version: string
  nodeGroups: Record<string, string[]>
  nodes: GraphNode[]
  edges: GraphEdge[]
  loops: LoopSpec[]
  sharedState: SharedStateEntry[]
  phases: BuildPhase[]
}
