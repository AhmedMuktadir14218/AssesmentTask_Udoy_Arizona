import { useCallback, useEffect, useMemo, useState } from 'react'
import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { onAuthEvent } from '../api/authEvents'
import type { LoginRequest } from '../api/types'
import * as authService from '../services/authService'
import type { StoredUser } from '../services/tokenStorage'
import { AuthContext } from './authContext'
import type { AuthStatus } from './authContext'

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<StoredUser | null>(null)
  const [status, setStatus] = useState<AuthStatus>('restoring')
  const navigate = useNavigate()

  const applyLogout = useCallback((): void => {
    authService.logout()
    setUser(null)
    setStatus('unauthenticated')
  }, [])

  useEffect(() => {
    const session = authService.getSession()
    if (session.token !== null && session.user !== null) {
      setUser(session.user)
      setStatus('authenticated')
    } else {
      applyLogout()
    }
  }, [applyLogout])

  useEffect(
    () =>
      onAuthEvent((event) => {
        if (event !== 'unauthorized') return
        applyLogout()
        if (window.location.pathname !== '/login') {
          navigate('/login', { state: { reason: 'expired' }, replace: true })
        }
      }),
    [applyLogout, navigate],
  )

  const login = useCallback(async (credentials: LoginRequest): Promise<void> => {
    const storedUser = await authService.login(credentials)
    setUser(storedUser)
    setStatus('authenticated')
  }, [])

  const logout = useCallback((): void => {
    applyLogout()
    navigate('/login', { replace: true })
  }, [applyLogout, navigate])

  const value = useMemo(
    () => ({ status, user, login, logout }),
    [status, user, login, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
