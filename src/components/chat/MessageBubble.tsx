import type { ChatMessage } from '../../api/types'
import { formatTime } from '../../utils/dates'
import { TypingIndicator } from './TypingIndicator'

interface MessageBubbleProps {
  message: ChatMessage
  onRetry?: () => void
}

export function MessageBubble({ message, onRetry }: MessageBubbleProps) {
  const isUser = message.role === 'user'
  const roleLabel = isUser ? 'You' : 'Aria'
  const time = formatTime(message.timestamp)

  return (
    <div className={isUser ? 'message message--user' : 'message message--bot'}>
      <div
        className="message__bubble"
        aria-label={`${roleLabel} said: ${message.status === 'pending' && message.content.length === 0 ? 'typing…' : message.content}`}
      >
        {message.status === 'pending' && message.content.length === 0 ? (
          <TypingIndicator />
        ) : (
          <p className="message__content">
            {message.content}
            {message.status === 'pending' && (
              <span className="message__caret" aria-hidden="true" />
            )}
          </p>
        )}
        {message.status === 'failed' && (
          <div className="message__failure">
            <span role="alert">The reply failed to arrive.</span>
            {onRetry !== undefined && (
              <button
                type="button"
                className="btn btn--small btn--danger"
                onClick={onRetry}
                aria-label="Retry this message"
              >
                Retry
              </button>
            )}
          </div>
        )}
      </div>
      <span className="message__meta">
        {roleLabel}
        {time.length > 0 && ` · ${time}`}
        {message.status === 'failed' && ' · failed'}
      </span>
    </div>
  )
}
