import { useEffect, useRef } from 'react'
import type { ChatState } from '../../hooks/useChat'
import { ErrorState } from '../ErrorState'
import { Loading } from '../Loading'
import { ChatComposer } from './ChatComposer'
import { MessageBubble } from './MessageBubble'

function prefersReducedMotion(): boolean {
  return (
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches
  )
}

export function ChatWindow({ chat }: { chat: ChatState }) {
  const listRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const list = listRef.current
    if (list === null) return
    list.scrollTo({
      top: list.scrollHeight,
      behavior: prefersReducedMotion() ? 'auto' : 'smooth',
    })
  }, [chat.messages])

  if (chat.historyLoading) {
    return <Loading label="Loading your conversation…" />
  }

  if (chat.historyError !== null && chat.messages.length === 0) {
    return (
      <ErrorState
        title="The conversation could not load"
        message={chat.historyError}
        onRetry={() => {
          void chat.reloadHistory()
        }}
      />
    )
  }

  return (
    <section className="chat-window" aria-label="Chat with Aria">
      <header className="chat-window__header">
        <div>
          <h1 className="chat-window__title">Chat with Aria</h1>
          <p className="chat-window__subtitle">
            {chat.sending
              ? 'Aria is thinking…'
              : 'Ask anything — replies arrive in seconds.'}
          </p>
        </div>
        <label className="toggle">
          <input
            type="checkbox"
            checked={chat.streamingEnabled}
            onChange={(event) => chat.setStreamingEnabled(event.target.checked)}
          />
          <span className="toggle__track" aria-hidden="true">
            <span className="toggle__thumb" />
          </span>
          <span className="toggle__label">Stream replies</span>
        </label>
      </header>

      {chat.historySource === 'cache' && chat.historyError !== null && (
        <div className="chat-window__notice" role="status">
          <span>Live history is unavailable — showing cached messages.</span>
          <button
            type="button"
            className="btn btn--small btn--ghost"
            onClick={() => {
              void chat.reloadHistory()
            }}
          >
            Reload
          </button>
        </div>
      )}

      <div
        className="chat-window__messages"
        ref={listRef}
        role="log"
        aria-live="polite"
        aria-label="Conversation"
      >
        {chat.messages.length === 0 ? (
          <div className="chat-empty">
            <p className="chat-empty__title">No messages yet</p>
            <p className="chat-empty__subtitle">
              Say hello and Aria will answer in seconds.
            </p>
          </div>
        ) : (
          chat.messages.map((message) => (
            <MessageBubble
              key={message.id}
              message={message}
              onRetry={
                message.status === 'failed'
                  ? () => {
                      void chat.retryFailed(message.id)
                    }
                  : undefined
              }
            />
          ))
        )}
      </div>

      <ChatComposer
        disabled={chat.sending}
        onSend={(text) => {
          void chat.send(text)
        }}
      />
    </section>
  )
}
