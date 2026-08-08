import { readFileSync } from 'fs'
import type {
  BuildPhase,
  BuildTrack,
  GraphEdge,
  GraphNode,
  LoopSpec,
  ParsedGraph,
  PhaseItem,
  SharedStateEntry,
} from './types.js'

export function parseGraphFile(filePath: string): ParsedGraph {
  const content = readFileSync(filePath, 'utf-8')
  return parseGraphContent(content)
}

export function parseGraphContent(content: string): ParsedGraph {
  const lines = content.split('\n')

  const title = extractTitle(lines)
  const version = extractField(lines, 'Version') || '0.0.0'

  const sections = splitSections(content)

  const nodeGroups = parseNodeGroups(sections['1'] || '')
  const nodes = parseNodes(sections['2'] || '', nodeGroups)
  const edges = deriveEdgesFromNodes(nodes)
  const loops = parseLoops(sections['3'] || '')
  const sharedState = parseSharedState(sections['4'] || '')
  const phases = parsePhases(sections['5'] || '')

  return { title, version, nodeGroups, nodes, edges, loops, sharedState, phases }
}

function extractTitle(lines: string[]): string {
  for (const line of lines) {
    const m = line.match(/^#\s+(?:Graph Engineering:\s*)?(.+)/)
    if (m) return m[1].trim()
  }
  return 'Unknown'
}

function extractField(lines: string[], field: string): string | null {
  for (const line of lines) {
    const m = line.match(new RegExp(`\\*\\*${field}:?\\*\\*:?\\s*(.+)`))
    if (m) return m[1].trim()
  }
  return null
}

function splitSections(content: string): Record<string, string> {
  const sections: Record<string, string> = {}
  const parts = content.split(/^## Section (\d+):/m)
  for (let i = 1; i < parts.length; i += 2) {
    const num = parts[i]
    const body = parts[i + 1] || ''
    sections[num] = body
  }
  return sections
}

function parseNodeGroups(section: string): Record<string, string[]> {
  const groups: Record<string, string[]> = {}
  const codeBlock = extractFirstCodeBlock(section)
  if (!codeBlock) return groups

  for (const line of codeBlock.split('\n')) {
    const m = line.match(/^(\w[\w\s]*?):\s+(.+)/)
    if (m) {
      const groupName = m[1].trim()
      const nodeIds = m[2].split(',').map((s) => s.trim()).filter(Boolean)
      groups[groupName] = nodeIds
    }
  }
  return groups
}

function deriveEdgesFromNodes(nodes: GraphNode[]): GraphEdge[] {
  const edges: GraphEdge[] = []
  const seen = new Set<string>()
  const nodeIds = new Set(nodes.map((n) => n.id))

  for (const node of nodes) {
    for (const dep of node.dependsOn) {
      if (nodeIds.has(dep)) {
        const key = `${dep}:${node.id}`
        if (!seen.has(key)) {
          seen.add(key)
          edges.push({ source: dep, target: node.id })
        }
      }
    }
  }
  return edges
}

function parseNodes(section: string, groups: Record<string, string[]>): GraphNode[] {
  const nodes: GraphNode[] = []
  const groupLookup = new Map<string, string>()
  for (const [group, ids] of Object.entries(groups)) {
    for (const id of ids) groupLookup.set(id, group)
  }

  const nodeBlocks = section.split(/^####\s+Node:\s*/m).slice(1)

  for (const block of nodeBlocks) {
    const lines = block.split('\n')
    const id = lines[0].trim().toLowerCase().replace(/\s+/g, '-')

    const node: GraphNode = {
      id,
      type: getField(lines, 'Type') || 'feature',
      agent: getField(lines, 'Agent') || '(main context)',
      dependsOn: parseDependsList(getField(lines, 'Depends on') || ''),
      inputs: getField(lines, 'Inputs') || '',
      outputs: getField(lines, 'Outputs') || '',
      loopPattern: getField(lines, 'Loop pattern') || 'one-shot',
      successCriteria: getField(lines, 'Success criteria') || '',
      effort: getField(lines, 'Estimated effort') || 'Unknown',
      group: groupLookup.get(id) || 'OTHER',
    }
    nodes.push(node)
  }
  return nodes
}

function getField(lines: string[], field: string): string | null {
  for (const line of lines) {
    const m = line.match(new RegExp(`-\\s+\\*\\*${field}\\*\\*:?\\s*(.+)`))
    if (m) return m[1].trim()
  }
  return null
}

function parseDependsList(value: string): string[] {
  if (!value || value.includes('none') || value.includes('root')) return []
  return value
    .replace(/[()]/g, '')
    .split(/[,+]/)
    .map((s) => s.trim().toLowerCase().replace(/\s+/g, '-'))
    .filter((s) => s && !s.startsWith('—'))
}

function parseLoops(section: string): LoopSpec[] {
  const loops: LoopSpec[] = []
  const loopBlocks = section.split(/^###\s+Loop:\s*/m).slice(1)

  for (const block of loopBlocks) {
    const lines = block.split('\n')
    const nodeId = lines[0].trim().toLowerCase().replace(/\s+/g, '-')

    const steps: string[] = []
    let inCycle = false
    for (const line of lines) {
      if (line.match(/inner cycle/i)) { inCycle = true; continue }
      if (inCycle && line.match(/^\s+\d+\./)) {
        steps.push(line.replace(/^\s+\d+\.\s*/, '').trim())
      }
      if (inCycle && line.match(/^-\s+\*\*/)) inCycle = false
    }

    loops.push({
      nodeId,
      trigger: getField(lines, 'Trigger') || '',
      steps,
      evaluator: getField(lines, 'Evaluator') || '',
      retry: getField(lines, 'Retry') || '',
      stopCondition: getField(lines, 'Stop condition') || '',
    })
  }
  return loops
}

function parseSharedState(section: string): SharedStateEntry[] {
  const entries: SharedStateEntry[] = []
  const lines = section.split('\n')

  for (const line of lines) {
    const m = line.match(/^\|\s*(\w[\w_]*)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|/)
    if (m && m[1] !== 'Key' && !m[1].startsWith('-')) {
      entries.push({
        key: m[1].trim(),
        type: m[2].trim(),
        setBy: m[3].trim(),
        consumedBy: m[4].trim(),
      })
    }
  }
  return entries
}

function parsePhases(section: string): BuildPhase[] {
  const phases: BuildPhase[] = []
  const phaseBlocks = section.split(/^###\s+Phase\s+(\d+):/m)

  for (let i = 1; i < phaseBlocks.length; i += 2) {
    const index = parseInt(phaseBlocks[i], 10)
    const body = phaseBlocks[i + 1] || ''
    const name = body.split('\n')[0].trim()

    const tracks: BuildTrack[] = []
    let currentTrack: BuildTrack = { name: null, items: [] }

    for (const line of body.split('\n')) {
      const trackMatch = line.match(/^\*\*Track\s+\w+\s*\((.+?)\)/)
      if (trackMatch) {
        if (currentTrack.items.length > 0) tracks.push(currentTrack)
        currentTrack = { name: trackMatch[1].trim(), items: [] }
        continue
      }

      const itemMatch = line.match(/^-\s+\[([ x])\]\s+(.+)/)
      if (itemMatch) {
        const done = itemMatch[1] === 'x'
        const nodeIds = itemMatch[2]
          .split(/\s*→\s*/)
          .map((s) => s.replace(/[[\]]/g, '').trim().toLowerCase().replace(/\s+/g, '-'))
          .filter(Boolean)
        for (const nodeId of nodeIds) {
          currentTrack.items.push({ nodeId, done })
        }
      }
    }
    if (currentTrack.items.length > 0) tracks.push(currentTrack)
    phases.push({ index, name, tracks })
  }
  return phases
}

function extractFirstCodeBlock(text: string): string | null {
  const m = text.match(/```[^\n]*\n([\s\S]*?)```/)
  return m ? m[1] : null
}
