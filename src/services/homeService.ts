import { apiClient } from '../api/client'
import { toApiError } from '../api/apiError'
import type { HomeContent } from '../api/types'
import { defaultShouldRetry, withRetry } from './retry'

export async function fetchHomeContent(): Promise<HomeContent> {
  try {
    return await withRetry(
      async () => {
        const { data } = await apiClient.get<HomeContent>('/api/public/home')
        return data
      },
      { attempts: 2, baseDelayMs: 500, shouldRetry: defaultShouldRetry },
    )
  } catch (error) {
    throw toApiError(error)
  }
}
