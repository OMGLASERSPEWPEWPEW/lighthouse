import { useGraphStore } from '../../stores/graphStore'
import type { GraphNode, LoopSpec } from '../../types/graph'

interface Props {
  nodeId: string
  onClose: () => void
}

function Field({ label, value }: { label: string; value: string }) {
  if (!value) return null
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', color: '#555', marginBottom: 2 }}>
        {label}
      </div>
      <div style={{ fontSize: 11, color: '#ccc', lineHeight: 1.5 }}>{value}</div>
    </div>
  )
}

function LoopSection({ loop }: { loop: LoopSpec }) {
  return (
    <div style={{ marginTop: 12, borderTop: '1px solid #1e1e2e', paddingTop: 10 }}>
      <div style={{ fontSize: 10, fontWeight: 700, color: '#a855f7', marginBottom: 8 }}>LOOP SPEC</div>
      <Field label="Trigger" value={loop.trigger} />
      {loop.steps.length > 0 && (
        <div style={{ marginBottom: 10 }}>
          <div style={{ fontSize: 9, fontWeight: 700, textTransform: 'uppercase', color: '#555', marginBottom: 4 }}>
            Inner Cycle
          </div>
          {loop.steps.map((step, i) => (
            <div key={i} style={{ fontSize: 11, color: '#ccc', paddingLeft: 8, marginBottom: 2 }}>
              {i + 1}. {step}
            </div>
          ))}
        </div>
      )}
      <Field label="Evaluator" value={loop.evaluator} />
      <Field label="Retry" value={loop.retry} />
      <Field label="Stop Condition" value={loop.stopCondition} />
    </div>
  )
}

export function NodeDetailPanel({ nodeId, onClose }: Props) {
  const graph = useGraphStore((s) => s.graph)
  if (!graph) return null

  const node: GraphNode | undefined = graph.nodes.find((n) => n.id === nodeId)
  if (!node) return null

  const loop: LoopSpec | undefined = graph.loops.find((l) => l.nodeId === nodeId)
  const isDone = graph.phases.some((p) =>
    p.tracks.some((t) => t.items.some((i) => i.nodeId === nodeId && i.done)),
  )

  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        right: 360,
        width: 320,
        height: '100%',
        backgroundColor: '#111118',
        borderLeft: '1px solid #1e1e2e',
        overflowY: 'auto',
        zIndex: 10,
        fontFamily: "'JetBrains Mono', monospace",
      }}
    >
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '10px 14px',
        borderBottom: '1px solid #1e1e2e',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: '#e0ddd4' }}>{node.id}</span>
          {isDone && <span style={{ fontSize: 9, color: '#22c55e', fontWeight: 700 }}>DONE</span>}
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none',
            border: 'none',
            color: '#666',
            cursor: 'pointer',
            fontSize: 16,
            fontFamily: 'inherit',
            padding: '2px 6px',
          }}
        >
          x
        </button>
      </div>
      <div style={{ padding: '12px 14px' }}>
        <Field label="Type" value={node.type} />
        <Field label="Agent" value={node.agent} />
        <Field label="Depends On" value={node.dependsOn.length > 0 ? node.dependsOn.join(', ') : '(none)'} />
        <Field label="Inputs" value={node.inputs} />
        <Field label="Outputs" value={node.outputs} />
        <Field label="Loop Pattern" value={node.loopPattern} />
        <Field label="Success Criteria" value={node.successCriteria} />
        <Field label="Effort" value={node.effort} />
        <Field label="Group" value={node.group} />
        {loop && <LoopSection loop={loop} />}
      </div>
    </div>
  )
}
