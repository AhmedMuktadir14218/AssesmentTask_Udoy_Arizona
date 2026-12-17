import { apiClient } from '../api/client'
import { toApiError } from '../api/apiError'
import type { DashboardContent } from '../api/types'
import { defaultShouldRetry, withRetry } from './retry'

export async function fetchDashboardContent(): Promise<DashboardContent> {
  try {
    return await withRetry(
      async () => {
        const { data } = await apiClient.get<DashboardContent>('/api/dashboard')
        return data
      },
      { attempts: 2, baseDelayMs: 500, shouldRetry: defaultShouldRetry },
    )
  } catch (error) {
    throw toApiError(error)
  }
}
