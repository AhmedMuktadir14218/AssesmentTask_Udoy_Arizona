import axios from 'axios'
import type { AxiosResponse, InternalAxiosRequestConfig } from 'axios'
import { emitAuthEvent } from './authEvents'

const DEFAULT_BASE_URL = 'https://mock-api-production-3d66e068.up.railway.app'
const REQUEST_TIMEOUT_MS = 20000

export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL ?? DEFAULT_BASE_URL,
  timeout: REQUEST_TIMEOUT_MS,
  headers: { 'Content-Type': 'application/json' },
})

export function resolveApiUrl(path: string): string {
  return new URL(path, apiClient.defaults.baseURL).toString()
}

apiClient.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getToken()
  if (token !== null) {
    config.headers.set('Authorization', `Bearer ${token}`)
  }
  return config
})

apiClient.interceptors.response.use(
  (response: AxiosResponse) => response,
  (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      emitAuthEvent('unauthorized')
    }
    return Promise.reject(error)
  },
)

function getToken(): string | null {
  return localStorage.getItem('aria-chat.token')
}
