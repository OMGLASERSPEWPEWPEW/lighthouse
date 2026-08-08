import { useCallback } from 'react'
import type { ConnectionStatus, WebSocketMessage } from '../types/events'
import { useEventStore } from '../stores/eventStore'
import { useWebSocket } from './useWebSocket'

const WS_URL = 'ws://localhost:3032/ws'

export function useEventStream(): {
  status: ConnectionStatus
} {
  const addEvent = useEventStore((s) => s.addEvent)

  const handleMessage = useCallback(
    (msg: WebSocketMessage) => {
      if (msg.type === 'hook-event') {
        addEvent(msg.data)
      }
    },
    [addEvent],
  )

  const { status } = useWebSocket(WS_URL, handleMessage)

  return { status }
}
