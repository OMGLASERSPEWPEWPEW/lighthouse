import { create } from 'zustand'
import type { HookEvent, SessionInfo, StampedEvent } from '../types/events'

const MAX_EVENTS = 500
const RATE_WINDOW_MS = 60_000

interface EventStore {
  events: StampedEvent[]
  sessions: Map<string, SessionInfo>
  timestamps: number[]
  lastEventKey: string

  addEvent: (event: HookEvent) => void
  clear: () => void
  getEventsPerMinute: () => number
}

let counter = 0

export const useEventStore = create<EventStore>((set, get) => ({
  events: [],
  sessions: new Map(),
  timestamps: [],
  lastEventKey: '',

  addEvent: (event) => {
    const key = `${event.hook_event_name}:${event.tool_name ?? ''}`
    if (key === get().lastEventKey) return

    const now = Date.now()
    const stamped: StampedEvent = {
      id: `${now}-${++counter}`,
      receivedAt: now,
      event,
    }

    set((s) => {
      const sessions = new Map(s.sessions)
      const sid = event.session_id
      const existing = sessions.get(sid)
      if (existing) {
        sessions.set(sid, {
          ...existing,
          lastEventAt: now,
          eventCount: existing.eventCount + 1,
        })
      } else {
        sessions.set(sid, {
          sessionId: sid,
          project: event.project ?? 'unknown',
          startedAt: now,
          lastEventAt: now,
          eventCount: 1,
        })
      }

      const cutoff = now - RATE_WINDOW_MS
      const timestamps = [...s.timestamps, now].filter((t) => t > cutoff)

      return {
        events: [stamped, ...s.events].slice(0, MAX_EVENTS),
        sessions,
        timestamps,
        lastEventKey: key,
      }
    })
  },

  clear: () => set({ events: [], sessions: new Map(), timestamps: [], lastEventKey: '' }),

  getEventsPerMinute: () => {
    const now = Date.now()
    const cutoff = now - RATE_WINDOW_MS
    return get().timestamps.filter((t) => t > cutoff).length
  },
}))
