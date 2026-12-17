import type { ChatMessage, MessageRole, MessageStatus } from '../api/types'

const HISTORY_PREFIX = 'aria-chat.history.'

export function loadCachedHistory(username: string): ChatMessage[] | null {
  const raw = localStorage.getItem(HISTORY_PREFIX + username)
  if (raw === null) return null
  try {
    const parsed: unknown = JSON.parse(raw)
    return isChatMessageArray(parsed) ? parsed : null
  } catch {
    return null
  }
}

export function saveCachedHistory(username: string, messages: ChatMessage[]): void {
  try {
    localStorage.setItem(HISTORY_PREFIX + username, JSON.stringify(messages))
  } catch {
    // storage full or unavailable; cached history is best-effort only
  }
}

export function clearCachedHistory(username: string): void {
  localStorage.removeItem(HISTORY_PREFIX + username)
}

function isChatMessageArray(value: unknown): value is ChatMessage[] {
  if (!Array.isArray(value)) return false
  return value.every((item) => isChatMessage(item))
}

function isChatMessage(value: unknown): value is ChatMessage {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return (
    typeof candidate.id === 'string' &&
    isMessageRole(candidate.role) &&
    typeof candidate.content === 'string' &&
    typeof candidate.timestamp === 'string' &&
    isMessageStatus(candidate.status)
  )
}

function isMessageRole(value: unknown): value is MessageRole {
  return value === 'user' || value === 'bot'
}

function isMessageStatus(value: unknown): value is MessageStatus {
  return value === 'sent' || value === 'pending' || value === 'failed'
}
