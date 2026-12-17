import { apiClient, resolveApiUrl } from '../api/client'
import { ApiError, isServerError, isApiErrorBody, toApiError } from '../api/apiError'
import { emitAuthEvent } from '../api/authEvents'
import type {
  ChatMessage,
  ChatRequest,
  ChatResponse,
  StreamTokenEvent,
} from '../api/types'
import { getToken } from './tokenStorage'
import { uid } from './uid'
import { withRetry, type RetryOptions } from './retry'

const CHAT_RETRY: RetryOptions = {
  attempts: 3,
  baseDelayMs: 600,
  shouldRetry: isServerError,
}

export interface ChatServiceOptions {
  retry?: Partial<RetryOptions>
}

const STREAM_PATH = '/api/chat/stream'

export async function fetchChatHistory(): Promise<ChatMessage[]> {
  try {
    return await withRetry(async () => {
      const { data } = await apiClient.get<ChatMessage[]>('/api/messages')
      return data.map((message) => ({ ...message, status: 'sent' as const }))
    }, { ...CHAT_RETRY, attempts: 2 })
  } catch (error) {
    throw toApiError(error)
  }
}

export async function sendChatMessage(
  message: string,
  options?: ChatServiceOptions,
): Promise<ChatMessage> {
  try {
    const reply = await withRetry(
      async () => {
        const body: ChatRequest = { message }
        const { data } = await apiClient.post<ChatResponse>('/api/chat', body)
        return data.reply
      },
      { ...CHAT_RETRY, ...options?.retry },
    )
    return {
      id: uid(),
      role: 'bot',
      content: reply,
      timestamp: new Date().toISOString(),
      status: 'sent',
    }
  } catch (error) {
    throw toApiError(error)
  }
}

export interface StreamHandlers {
  onToken: (token: string) => void
  signal?: AbortSignal
}

export async function streamChatReply(
  message: string,
  handlers: StreamHandlers,
  options?: ChatServiceOptions,
): Promise<void> {
  let receivedTokens = false
  const onToken = (token: string): void => {
    receivedTokens = true
    handlers.onToken(token)
  }
  try {
    await withRetry(
      () => streamOnce(message, { ...handlers, onToken }),
      {
        ...CHAT_RETRY,
        ...options?.retry,
        shouldRetry: (error) => !receivedTokens && isServerError(error),
      },
    )
  } catch (error) {
    throw toApiError(error)
  }
}

async function streamOnce(
  message: string,
  handlers: StreamHandlers & { onToken: (token: string) => void },
): Promise<void> {
  const token = getToken()
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'text/event-stream',
  }
  if (token !== null) headers.Authorization = `Bearer ${token}`

  const response = await fetch(resolveApiUrl(STREAM_PATH), {
    method: 'POST',
    headers,
    body: JSON.stringify({ message } satisfies ChatRequest),
    signal: handlers.signal,
  })

  if (!response.ok) {
    if (response.status === 401) emitAuthEvent('unauthorized')
    throw await responseToApiError(response)
  }
  if (response.body === null) {
    throw new ApiError('This browser does not support streaming responses.')
  }
  await consumeTokenStream(response.body, handlers.onToken)
}

async function consumeTokenStream(
  stream: ReadableStream<Uint8Array>,
  onToken: (token: string) => void,
): Promise<void> {
  const reader = stream.getReader()
  const decoder = new TextDecoder()
  let buffer = ''
  try {
    for (;;) {
      const chunk = await reader.read()
      if (chunk.done) break
      buffer += decoder.decode(chunk.value, { stream: true }).replace(/\r\n/g, '\n')
      const boundary = buffer.lastIndexOf('\n\n')
      if (boundary === -1) continue
      const ready = buffer.slice(0, boundary)
      buffer = buffer.slice(boundary + 2)
      emitTokensFrom(ready, onToken)
    }
    emitTokensFrom(buffer, onToken)
  } finally {
    reader.releaseLock()
  }
}

function emitTokensFrom(block: string, onToken: (token: string) => void): void {
  if (block.trim().length === 0) return
  for (const event of block.split('\n\n')) {
    const token = parseTokenEvent(event)
    if (token !== null) onToken(token)
  }
}

function parseTokenEvent(event: string): string | null {
  let eventName = ''
  let data = ''
  for (const rawLine of event.split('\n')) {
    const line = rawLine.replace(/\r$/, '')
    if (line.startsWith('event:')) eventName = line.slice('event:'.length).trim()
    if (line.startsWith('data:')) data = line.slice('data:'.length).trim()
  }
  if (eventName !== 'token' || data.length === 0) return null
  try {
    const parsed: unknown = JSON.parse(data)
    return isStreamTokenEvent(parsed) ? parsed.token : null
  } catch {
    return null
  }
}

function isStreamTokenEvent(value: unknown): value is StreamTokenEvent {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return typeof candidate.token === 'string'
}

async function responseToApiError(response: Response): Promise<ApiError> {
  let message = `Request failed with status ${response.status}`
  try {
    const body: unknown = await response.json()
    if (isApiErrorBody(body)) message = body.message
  } catch {
    // response body was not JSON; keep the status-based message
  }
  return new ApiError(message, response.status)
}
