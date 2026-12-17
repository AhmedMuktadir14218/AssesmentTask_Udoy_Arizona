import { afterEach, describe, expect, it, vi } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import type { ChatMessage } from '../../../api/types'
import { MessageBubble } from '../MessageBubble'

const botMessage: ChatMessage = {
  id: 'm1',
  role: 'bot',
  content: 'Hello there',
  timestamp: '2026-12-17T10:00:00.000Z',
  status: 'sent',
}

describe('MessageBubble', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders bot message content and author', () => {
    render(<MessageBubble message={botMessage} />)
    expect(screen.getByText('Hello there')).toBeInTheDocument()
    expect(screen.getByText(/Aria/)).toBeInTheDocument()
  })

  it('shows a typing indicator for a pending bot message without content', () => {
    const pending: ChatMessage = { ...botMessage, content: '', status: 'pending' }
    render(<MessageBubble message={pending} />)
    expect(screen.getByRole('status', { name: 'Aria is typing' })).toBeInTheDocument()
    expect(screen.queryByText('Hello there')).not.toBeInTheDocument()
  })

  it('shows a retry button for failed messages and calls onRetry', async () => {
    const onRetry = vi.fn()
    const failed: ChatMessage = { ...botMessage, status: 'failed' }
    render(<MessageBubble message={failed} onRetry={onRetry} />)

    await userEvent.click(screen.getByRole('button', { name: 'Retry this message' }))

    expect(onRetry).toHaveBeenCalledTimes(1)
    expect(screen.getByRole('alert')).toBeInTheDocument()
  })
})
