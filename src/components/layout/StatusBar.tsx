import type { ConnectionStatus } from '../../types/events'
import { useEventStore } from '../../stores/eventStore'

const STATUS_COLORS: Record<ConnectionStatus, string> = {
  connected: '#22c55e',
  connecting: '#f59e0b',
  reconnecting: '#f59e0b',
  disconnected: '#ef4444',
}

const STATUS_TEXT: Record<ConnectionStatus, string> = {
  connected: 'Connected',
  connecting: 'Connecting...',
  reconnecting: 'Reconnecting...',
  disconnected: 'Disconnected',
}

export function StatusBar({ status }: { status: ConnectionStatus }) {
  const eventCount = useEventStore((s) => s.events.length)
  const sessionCount = useEventStore((s) => s.sessions.size)
  const getRate = useEventStore((s) => s.getEventsPerMinute)
  const rate = getRate()

  return (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      gap: 16,
      padding: '4px 16px',
      borderTop: '1px solid #1e1e2e',
      fontSize: 10,
      color: '#555',
      fontFamily: 'inherit',
    }}>
      <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <span style={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: STATUS_COLORS[status],
        }} />
        {STATUS_TEXT[status]}
      </span>
      <span>{eventCount} events</span>
      <span>{sessionCount} session{sessionCount !== 1 ? 's' : ''}</span>
      <span>{rate} evt/min</span>
    </div>
  )
}
