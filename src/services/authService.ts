import { apiClient } from '../api/client'
import { toApiError } from '../api/apiError'
import type { LoginRequest, LoginResponse } from '../api/types'
import {
  clearSession,
  getToken,
  getStoredUser,
  setSession,
  type StoredUser,
} from './tokenStorage'

export interface SessionState {
  token: string | null
  user: StoredUser | null
}

export async function login(credentials: LoginRequest): Promise<StoredUser> {
  try {
    const { data } = await apiClient.post<LoginResponse>('/api/auth/login', credentials)
    const user: StoredUser = {
      username: credentials.username,
      displayName: toDisplayName(credentials.username),
    }
    setSession(data.token, user)
    return user
  } catch (error) {
    throw toApiError(error)
  }
}

export function logout(): void {
  clearSession()
}

export function getSession(): SessionState {
  return { token: getToken(), user: getStoredUser() }
}

function toDisplayName(username: string): string {
  const suffix = username.startsWith('candidate-') ? username.slice('candidate-'.length) : username
  if (suffix.length === 0) return username
  return suffix.charAt(0).toUpperCase() + suffix.slice(1)
}
