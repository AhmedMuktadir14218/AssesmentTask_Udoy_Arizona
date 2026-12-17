import axios from 'axios'
import type { ApiErrorBody } from './types'

export class ApiError extends Error {
  readonly status?: number
  readonly code?: string

  constructor(message: string, status?: number, code?: string) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

export function toApiError(error: unknown): ApiError {
  if (error instanceof ApiError) return error
  if (axios.isAxiosError(error)) {
    const body = error.response?.data
    const message = isApiErrorBody(body) ? body.message : error.message
    return new ApiError(message, error.response?.status, error.code)
  }
  if (error instanceof Error) return new ApiError(error.message)
  return new ApiError('Something went wrong. Please try again.')
}

export function errorMessage(error: unknown): string {
  return toApiError(error).message
}

export function isUnauthorizedError(error: unknown): boolean {
  return error instanceof ApiError && error.status === 401
}

export function isServerError(error: unknown): boolean {
  return error instanceof ApiError && error.status !== undefined && error.status >= 500
}

export function isNetworkError(error: unknown): boolean {
  return error instanceof ApiError && error.status === undefined
}

export function isApiErrorBody(value: unknown): value is ApiErrorBody {
  if (typeof value !== 'object' || value === null) return false
  const candidate = value as Record<string, unknown>
  return typeof candidate.message === 'string'
}
