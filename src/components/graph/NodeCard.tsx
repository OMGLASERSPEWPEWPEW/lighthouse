import { Handle, Position } from '@xyflow/react'
import type { NodeProps } from '@xyflow/react'
import type { NodeData } from '../../lib/layout'

const GROUP_COLORS: Record<string, string> = {
  FOUNDATION: '#6b7280',
  INFRASTRUCTURE: '#6b7280',
  BACKEND: '#3b82f6',
  FRONTEND: '#a855f7',
  REALTIME: '#06b6d4',
  SIDEBAR: '#f59e0b',
  PANELS: '#f97316',
  PATTERN: '#22c55e',
  INTEGRATION: '#ef4444',
  MIGRATIONS: '#8b5cf6',
  'CORE SHELL': '#3b82f6',
  MAP: '#22c55e',
  MENTOR: '#ec4899',
  TRACKING: '#f59e0b',
  LEARNING: '#a855f7',
  BELT: '#eab308',
  SOCIAL: '#06b6d4',
  REVIEWS: '#f97316',
  CLASSES: '#14b8a6',
  POLISH: '#6366f1',
  OTHER: '#555',
}

const EFFORT_DOTS: Record<string, number> = {
  Trivial: 1,
  Small: 2,
  Medium: 3,
  Large: 4,
}

export function NodeCard({ data, selected }: NodeProps<NodeData>) {
  const color = GROUP_COLORS[data.group] || GROUP_COLORS['OTHER']
  const dots = EFFORT_DOTS[data.effort] || 2

  return (
    <div
      style={{
        width: 200,
        backgroundColor: data.done ? '#0f1a0f' : '#111118',
        border: `1px solid ${selected ? '#fff' : data.done ? '#22c55e44' : '#1e1e2e'}`,
        borderRadius: 6,
        padding: '8px 10px',
        fontFamily: "'JetBrains Mono', monospace",
        cursor: 'pointer',
        transition: 'border-color 0.15s',
      }}
    >
      <Handle type="target" position={Position.Top} style={{ background: '#333', width: 6, height: 6 }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
        <span
          style={{
            fontSize: 8,
            fontWeight: 700,
            textTransform: 'uppercase',
            color,
            backgroundColor: `${color}22`,
            padding: '1px 5px',
            borderRadius: 3,
          }}
        >
          {data.nodeType}
        </span>
        {data.done && (
          <span style={{ fontSize: 8, color: '#22c55e', fontWeight: 700 }}>DONE</span>
        )}
      </div>

      <div style={{ fontSize: 11, fontWeight: 600, color: '#e0ddd4', marginBottom: 4 }}>
        {data.label}
      </div>

      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <span style={{ fontSize: 9, color: '#666' }}>
          {data.agent.replace(/[()]/g, '')}
        </span>
        <span style={{ display: 'flex', gap: 2 }}>
          {Array.from({ length: dots }, (_, i) => (
            <span
              key={i}
              style={{
                width: 4,
                height: 4,
                borderRadius: '50%',
                backgroundColor: data.done ? '#22c55e' : color,
                opacity: 0.7,
              }}
            />
          ))}
        </span>
      </div>

      <Handle type="source" position={Position.Bottom} style={{ background: '#333', width: 6, height: 6 }} />
    </div>
  )
}
