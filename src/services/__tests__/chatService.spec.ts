import { afterEach, describe, expect, it, vi } from 'vitest'
import type { AxiosResponse } from 'axios'
import { ApiError } from '../../api/apiError'
import { apiClient } from '../../api/client'
import type { ChatResponse } from '../../api/types'
import { sendChatMessage } from '../chatService'

function okChatResponse(reply: string): AxiosResponse<ChatResponse> {
  return {
    data: { reply },
    status: 200,
    statusText: 'OK',
    headers: {} as AxiosResponse['headers'],
    config: {} as AxiosResponse['config'],
  }
}

const fastRetry = {
  attempts: 3,
  baseDelayMs: 0,
  delayFn: async () => {},
}

describe('sendChatMessage', () => {
  afterEach(() => {
    vi.restoreAllMocks()
  })

  it('retries after a simulated 500 and returns the bot reply', async () => {
    const postSpy = vi.spyOn(apiClient, 'post')
    postSpy.mockRejectedValueOnce(new ApiError('Internal server error', 500))
    postSpy.mockResolvedValueOnce(okChatResponse('All good now.'))

    const reply = await sendChatMessage('hello', { retry: fastRetry })

    expect(reply.role).toBe('bot')
    expect(reply.content).toBe('All good now.')
    expect(reply.status).toBe('sent')
    expect(postSpy).toHaveBeenCalledTimes(2)
  })

  it('gives up after exhausting retries on repeated 500s', async () => {
    const postSpy = vi.spyOn(apiClient, 'post')
    postSpy.mockRejectedValue(new ApiError('Internal server error', 500))

    await expect(
      sendChatMessage('hello', { retry: { ...fastRetry, attempts: 2 } }),
    ).rejects.toMatchObject({ status: 500 })

    expect(postSpy).toHaveBeenCalledTimes(2)
  })

  it('does not retry a 401 so the expired-token flow can run', async () => {
    const postSpy = vi.spyOn(apiClient, 'post')
    postSpy.mockRejectedValue(new ApiError('Token expired', 401))

    await expect(sendChatMessage('hello', { retry: fastRetry })).rejects.toMatchObject({
      status: 401,
    })

    expect(postSpy).toHaveBeenCalledTimes(1)
  })
})
