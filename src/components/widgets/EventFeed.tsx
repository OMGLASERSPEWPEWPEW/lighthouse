import { useEffect, useRef } from 'react'
import { useEventStore } from '../../stores/eventStore'
import { useUiStore } from '../../stores/uiStore'
import type { HookEventName, StampedEvent } from '../../types/events'

const EVENT_COLORS: Record<HookEventName, string> = {
  SessionStart: '#22c55e',
  PreToolUse: '#f59e0b',
  PostToolUse: '#3b82f6',
  Stop: '#ef4444',
  Notification: '#6b7280',
}

const EVENT_SHORT: Record<HookEventName, string> = {
  SessionStart: 'START',
  PreToolUse: 'PRE',
  PostToolUse: 'POST',
  Stop: 'STOP',
  Notification: 'NOTE',
}

function formatTime(ts: number): string {
  const d = new Date(ts)
  return d.toLocaleTimeString('en-US', { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })
    + '.' + String(d.getMilliseconds()).padStart(3, '0')
}

function EventRow({ item, selected, onSelect }: { item: StampedEvent; selected: boolean; onSelect: () => void }) {
  const e = item.event
  const color = EVENT_COLORS[e.hook_event_name]
  return (
    <button
      onClick={onSelect}
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 8,
        padding: '4px 12px',
        width: '100%',
        textAlign: 'left',
        border: 'none',
        cursor: 'pointer',
        fontSize: 12,
        fontFamily: 'inherit',
        backgroundColor: selected ? '#1e1e2e' : 'transparent',
        color: '#e0ddd4',
        borderLeft: `3px solid ${color}`,
      }}
    >
      <span style={{ color: '#555', flexShrink: 0, width: 90 }}>{formatTime(item.receivedAt)}</span>
      <span style={{ color, flexShrink: 0, width: 40, fontWeight: 600, fontSize: 10 }}>
        {EVENT_SHORT[e.hook_event_name]}
      </span>
      <span style={{ color: '#999', flexShrink: 0 }}>{e.tool_name ?? ''}</span>
      {e.project && (
        <span style={{ marginLeft: 'auto', color: '#444', fontSize: 10 }}>{e.project}</span>
      )}
    </button>
  )
}

export function EventFeed() {
  const events = useEventStore((s) => s.events)
  const autoScroll = useUiStore((s) => s.eventFeedAutoScroll)
  const selectedId = useUiStore((s) => s.selectedEventId)
  const selectEvent = useUiStore((s) => s.selectEvent)
  const toggleAutoScroll = useUiStore((s) => s.toggleAutoScroll)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (autoScroll && scrollRef.current) {
      scrollRef.current.scrollTop = 0
    }
  }, [events.length, autoScroll])

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        padding: '8px 12px',
        borderBottom: '1px solid #1e1e2e',
        fontSize: 11,
        color: '#666',
      }}>
        <span>Event Feed ({events.length})</span>
        <button
          onClick={toggleAutoScroll}
          style={{
            background: 'none',
            border: '1px solid #333',
            borderRadius: 4,
            color: autoScroll ? '#22c55e' : '#666',
            fontSize: 10,
            padding: '2px 8px',
            cursor: 'pointer',
            fontFamily: 'inherit',
          }}
        >
          {autoScroll ? 'Auto-scroll ON' : 'Auto-scroll OFF'}
        </button>
      </div>
      <div
        ref={scrollRef}
        style={{ flex: 1, overflowY: 'auto', overflowX: 'hidden' }}
      >
        {events.length === 0 ? (
          <div style={{ padding: 20, color: '#444', textAlign: 'center', fontSize: 12 }}>
            Waiting for events...
          </div>
        ) : (
          events.map((item) => (
            <EventRow
              key={item.id}
              item={item}
              selected={item.id === selectedId}
              onSelect={() => selectEvent(item.id === selectedId ? null : item.id)}
            />
          ))
        )}
      </div>
    </div>
  )
}
