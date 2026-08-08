import { useCallback, useEffect, useRef, useState } from 'react'
import type { ConnectionStatus, WebSocketMessage } from '../types/events'

const INITIAL_DELAY = 1000
const MAX_DELAY = 30000
const BACKOFF_FACTOR = 2

export function useWebSocket(
  url: string,
  onMessage: (msg: WebSocketMessage) => void,
): { status: ConnectionStatus; send: (data: string) => void } {
  const [status, setStatus] = useState<ConnectionStatus>('disconnected')
  const wsRef = useRef<WebSocket | null>(null)
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null)
  const delayRef = useRef(INITIAL_DELAY)
  const mountedRef = useRef(true)
  const onMessageRef = useRef(onMessage)
  onMessageRef.current = onMessage

  const connect = useCallback(() => {
    if (!mountedRef.current) return
    setStatus(delayRef.current > INITIAL_DELAY ? 'reconnecting' : 'connecting')

    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onopen = () => {
      if (!mountedRef.current) return
      delayRef.current = INITIAL_DELAY
      setStatus('connected')
    }

    ws.onmessage = (e) => {
      try {
        const msg: WebSocketMessage = JSON.parse(e.data as string)
        onMessageRef.current(msg)
      } catch {
        // ignore malformed messages
      }
    }

    ws.onclose = () => {
      if (!mountedRef.current) return
      setStatus('disconnected')
      const jitter = Math.random() * 500
      timerRef.current = setTimeout(() => {
        delayRef.current = Math.min(delayRef.current * BACKOFF_FACTOR, MAX_DELAY)
        connect()
      }, delayRef.current + jitter)
    }

    ws.onerror = () => {
      ws.close()
    }
  }, [url])

  useEffect(() => {
    mountedRef.current = true
    connect()
    return () => {
      mountedRef.current = false
      if (timerRef.current) clearTimeout(timerRef.current)
      wsRef.current?.close()
    }
  }, [connect])

  const send = useCallback((data: string) => {
    if (wsRef.current?.readyState === WebSocket.OPEN) {
      wsRef.current.send(data)
    }
  }, [])

  return { status, send }
}
