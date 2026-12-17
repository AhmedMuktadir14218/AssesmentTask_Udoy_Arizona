import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '../api/apiError'
import type { ChatMessage } from '../api/types'
import { useAuth } from '../context/authContext'
import {
  fetchChatHistory,
  sendChatMessage,
  streamChatReply,
} from '../services/chatService'
import { loadCachedHistory, saveCachedHistory } from '../services/chatHistoryStorage'
import { uid } from '../services/uid'

export type HistorySource = 'server' | 'cache'

export interface ChatState {
  messages: ChatMessage[]
  historyLoading: boolean
  historyError: string | null
  historySource: HistorySource | null
  sending: boolean
  streamingEnabled: boolean
  setStreamingEnabled: (enabled: boolean) => void
  send: (text: string) => Promise<void>
  retryFailed: (messageId: string) => Promise<void>
  reloadHistory: () => Promise<void>
}

export function useChat(): ChatState {
  const { user } = useAuth()
  const username = user?.username ?? 'anonymous'
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [historyLoading, setHistoryLoading] = useState(true)
  const [historyError, setHistoryError] = useState<string | null>(null)
  const [historySource, setHistorySource] = useState<HistorySource | null>(null)
  const [sending, setSending] = useState(false)
  const [streamingEnabled, setStreamingEnabled] = useState(true)
  const abortRef = useRef<AbortController | null>(null)

  const persist = useCallback(
    (next: ChatMessage[]) => {
      saveCachedHistory(username, next.filter((message) => message.status !== 'pending'))
    },
    [username],
  )

  useEffect(() => {
    return () => {
      abortRef.current?.abort()
    }
  }, [])

  const reloadHistory = useCallback(async (): Promise<void> => {
    setHistoryLoading(true)
    setHistoryError(null)
    try {
      const history = await fetchChatHistory()
      setMessages(history)
      setHistorySource('server')
      persist(history)
    } catch (cause) {
      const cached = loadCachedHistory(username)
      if (cached !== null && cached.length > 0) {
        setMessages(cached)
        setHistorySource('cache')
        setHistoryError(errorMessage(cause))
      } else {
        setHistoryError(errorMessage(cause))
        setMessages([])
      }
    } finally {
      setHistoryLoading(false)
    }
  }, [username, persist])

  useEffect(() => {
    void reloadHistory()
  }, [reloadHistory])

  useEffect(() => {
    if (historyLoading) return
    persist(messages)
  }, [messages, historyLoading, persist])

  const send = useCallback(
    async (text: string): Promise<void> => {
      if (sending) return
      const trimmed = text.trim()
      if (trimmed.length === 0) return

      const userMessage: ChatMessage = {
        id: uid(),
        role: 'user',
        content: trimmed,
        timestamp: new Date().toISOString(),
        status: 'sent',
      }
      const pendingId = uid()
      const pendingMessage: ChatMessage = {
        id: pendingId,
        role: 'bot',
        content: '',
        timestamp: new Date().toISOString(),
        status: 'pending',
      }
      setMessages((previous) => [...previous, userMessage, pendingMessage])
      setSending(true)

      try {
        if (streamingEnabled) {
          const controller = new AbortController()
          abortRef.current = controller
          await streamChatReply(trimmed, {
            signal: controller.signal,
            onToken: (token) => {
              setMessages((previous) =>
                previous.map((message) =>
                  message.id === pendingId
                    ? { ...message, content: message.content + token }
                    : message,
                ),
              )
            },
          })
          setMessages((previous) =>
            previous.map((message) =>
              message.id === pendingId
                ? { ...message, status: 'sent', timestamp: new Date().toISOString() }
                : message,
            ),
          )
        } else {
          const reply = await sendChatMessage(trimmed)
          setMessages((previous) =>
            previous.map((message) =>
              message.id === pendingId ? { ...reply, id: pendingId } : message,
            ),
          )
        }
      } catch {
        setMessages((previous) =>
          previous.map((message) =>
            message.id === pendingId
              ? {
                  ...message,
                  status: 'failed',
                  content:
                    message.content.length > 0
                      ? message.content
                      : 'The reply failed to arrive.',
                }
              : message,
          ),
        )
      } finally {
        abortRef.current = null
        setSending(false)
      }
    },
    [sending, streamingEnabled],
  )

  const retryFailed = useCallback(
    async (messageId: string): Promise<void> => {
      if (sending) return
      const failedIndex = messages.findIndex(
        (message) => message.id === messageId && message.status === 'failed',
      )
      if (failedIndex === -1) return

      let sourceText: string | null = null
      for (let index = failedIndex - 1; index >= 0; index -= 1) {
        const candidate = messages[index]
        if (candidate.role === 'user') {
          sourceText = candidate.content
          break
        }
      }
      if (sourceText === null) return

      setMessages((previous) => previous.filter((message) => message.id !== messageId))
      await send(sourceText)
    },
    [messages, sending, send],
  )

  return {
    messages,
    historyLoading,
    historyError,
    historySource,
    sending,
    streamingEnabled,
    setStreamingEnabled,
    send,
    retryFailed,
    reloadHistory,
  }
}
