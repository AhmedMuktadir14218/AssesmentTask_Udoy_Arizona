import { useRef, useState } from 'react'
import type { FormEvent, KeyboardEvent } from 'react'

interface ChatComposerProps {
  disabled: boolean
  onSend: (text: string) => void
}

export function ChatComposer({ disabled, onSend }: ChatComposerProps) {
  const [value, setValue] = useState('')
  const inputRef = useRef<HTMLTextAreaElement>(null)
  const canSend = !disabled && value.trim().length > 0

  const handleSubmit = (event: FormEvent<HTMLFormElement>): void => {
    event.preventDefault()
    const text = value.trim()
    if (text.length === 0 || disabled) return
    onSend(text)
    setValue('')
    inputRef.current?.focus()
  }

  const handleKeyDown = (event: KeyboardEvent<HTMLTextAreaElement>): void => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      if (canSend) event.currentTarget.form?.requestSubmit()
    }
  }

  return (
    <form className="chat-composer" onSubmit={handleSubmit}>
      <div className="chat-composer__row">
        <label className="sr-only" htmlFor="chat-input">
          Type your message
        </label>
        <textarea
          id="chat-input"
          ref={inputRef}
          className="chat-composer__input"
          value={value}
          onChange={(event) => setValue(event.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={disabled ? 'Waiting for Aria…' : 'Ask Aria anything…'}
          rows={1}
          disabled={disabled}
          aria-describedby="chat-input-hint"
        />
        <button
          type="submit"
          className="btn btn--primary chat-composer__send"
          disabled={!canSend}
        >
          Send
        </button>
      </div>
      <p id="chat-input-hint" className="chat-composer__hint">
        Press Enter to send, Shift + Enter for a new line.
      </p>
    </form>
  )
}
