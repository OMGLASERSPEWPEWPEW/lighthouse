export type HookEventName =
  | 'SessionStart'
  | 'PreToolUse'
  | 'PostToolUse'
  | 'Stop'
  | 'Notification'

export interface HookEvent {
  hook_event_name: HookEventName
  session_id: string
  tool_name?: string
  tool_input?: unknown
  cwd?: string
  transcript_path?: string
  project?: string
}

export interface StampedEvent {
  id: string
  receivedAt: number
  event: HookEvent
}

export interface SessionInfo {
  sessionId: string
  project: string
  startedAt: number
  lastEventAt: number
  eventCount: number
}

export type ConnectionStatus = 'connecting' | 'connected' | 'disconnected' | 'reconnecting'

export interface WebSocketMessage {
  type: 'hook-event'
  data: HookEvent
}
