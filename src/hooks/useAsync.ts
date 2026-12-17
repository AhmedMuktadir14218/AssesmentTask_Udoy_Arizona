import { useCallback, useEffect, useRef, useState } from 'react'
import { errorMessage } from '../api/apiError'

export interface AsyncState<T> {
  data: T | null
  loading: boolean
  error: string | null
  retry: () => void
}

export function useAsync<T>(key: string, loader: () => Promise<T>): AsyncState<T> {
  const [data, setData] = useState<T | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const loaderRef = useRef(loader)
  loaderRef.current = loader

  useEffect(() => {
    let active = true
    setLoading(true)
    setError(null)
    loaderRef
      .current()
      .then((result) => {
        if (!active) return
        setData(result)
        setLoading(false)
      })
      .catch((cause: unknown) => {
        if (!active) return
        setError(errorMessage(cause))
        setLoading(false)
      })
    return () => {
      active = false
    }
  }, [key, attempt])

  const retry = useCallback(() => setAttempt((current) => current + 1), [])

  return { data, loading, error, retry }
}
