import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { errorMessage } from '../api/apiError'
import { useAuth } from '../context/authContext'

interface LoginLocationState {
  from?: string
  reason?: 'expired'
}

function readLocationState(state: unknown): LoginLocationState {
  if (typeof state !== 'object' || state === null) return {}
  const candidate = state as Record<string, unknown>
  return {
    from: typeof candidate.from === 'string' ? candidate.from : undefined,
    reason: candidate.reason === 'expired' ? 'expired' : undefined,
  }
}

export function LoginPage() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const locationState = readLocationState(location.state)

  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const errorRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (error !== null) errorRef.current?.focus()
  }, [error])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault()
    if (submitting) return
    const trimmedUsername = username.trim()
    if (trimmedUsername.length === 0 || password.length === 0) {
      setError('Enter both a username and a password.')
      return
    }
    setSubmitting(true)
    setError(null)
    try {
      await login({ username: trimmedUsername, password })
      navigate(locationState.from ?? '/dashboard', { replace: true })
    } catch (cause) {
      setError(errorMessage(cause))
      setSubmitting(false)
    }
  }

  return (
    <div className="container auth-page">
      <div className="auth-card">
        <h1 className="auth-card__title">Log in</h1>
        <p className="auth-card__subtitle">Access your dashboard and chat with Aria.</p>

        {locationState.reason === 'expired' && (
          <div className="banner banner--warning" role="status">
            Your session expired. Please log in again.
          </div>
        )}
        {error !== null && (
          <div className="banner banner--error" role="alert" tabIndex={-1} ref={errorRef}>
            {error}
          </div>
        )}

        <form
          className="auth-form"
          onSubmit={(event) => {
            void handleSubmit(event)
          }}
        >
          <div className="field">
            <label className="field__label" htmlFor="login-username">
              Username
            </label>
            <input
              id="login-username"
              className="field__input"
              type="text"
              value={username}
              onChange={(event) => setUsername(event.target.value)}
              autoComplete="username"
              autoCapitalize="none"
              spellCheck={false}
              required
              autoFocus
              placeholder="candidate-you"
            />
          </div>
          <div className="field">
            <label className="field__label" htmlFor="login-password">
              Password
            </label>
            <input
              id="login-password"
              className="field__input"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              autoComplete="current-password"
              required
              placeholder="Your password"
            />
          </div>
          <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
            {submitting ? 'Logging in…' : 'Log in'}
          </button>
        </form>

        <div className="auth-card__hint">
          <p className="auth-card__hint-title">Demo credentials</p>
          <p>
            username <code>candidate-&lt;yourname&gt;</code>
          </p>
          <p>
            password <code>password123</code>
          </p>
        </div>
      </div>
    </div>
  )
}
