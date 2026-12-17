import { isNetworkError, isServerError } from '../api/apiError'

export interface RetryOptions {
  attempts: number
  baseDelayMs: number
  shouldRetry: (error: unknown) => boolean
  delayFn?: (ms: number) => Promise<void>
}

export const defaultShouldRetry = (error: unknown): boolean =>
  isServerError(error) || isNetworkError(error)

const defaultDelay = (ms: number): Promise<void> =>
  new Promise((resolve) => {
    window.setTimeout(resolve, ms)
  })

export async function withRetry<T>(
  operation: () => Promise<T>,
  options: RetryOptions,
): Promise<T> {
  let lastError: unknown
  for (let attempt = 1; attempt <= options.attempts; attempt += 1) {
    try {
      return await operation()
    } catch (error) {
      lastError = error
      const isLastAttempt = attempt === options.attempts
      if (isLastAttempt || !options.shouldRetry(error)) break
      const waitMs = options.baseDelayMs * 2 ** (attempt - 1)
      await (options.delayFn ?? defaultDelay)(waitMs)
    }
  }
  throw lastError
}
