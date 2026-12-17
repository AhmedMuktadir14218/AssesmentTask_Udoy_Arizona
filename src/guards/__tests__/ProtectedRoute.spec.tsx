import { afterEach, describe, expect, it } from 'vitest'
import { cleanup, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { AuthContext } from '../../context/authContext'
import type { AuthContextValue, AuthStatus } from '../../context/authContext'
import { ProtectedRoute } from '../ProtectedRoute'

function authContextValue(status: AuthStatus): AuthContextValue {
  return {
    status,
    user:
      status === 'authenticated'
        ? { username: 'candidate-test', displayName: 'Test' }
        : null,
    login: async () => {},
    logout: () => {},
  }
}

function renderGuard(status: AuthStatus): void {
  render(
    <MemoryRouter initialEntries={['/dashboard']}>
      <AuthContext.Provider value={authContextValue(status)}>
        <Routes>
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <p>dashboard content</p>
              </ProtectedRoute>
            }
          />
          <Route path="/login" element={<p>login page</p>} />
        </Routes>
      </AuthContext.Provider>
    </MemoryRouter>,
  )
}

describe('ProtectedRoute', () => {
  afterEach(() => {
    cleanup()
  })

  it('renders the protected content for authenticated users', () => {
    renderGuard('authenticated')
    expect(screen.getByText('dashboard content')).toBeInTheDocument()
  })

  it('redirects unauthenticated users to the login page', () => {
    renderGuard('unauthenticated')
    expect(screen.getByText('login page')).toBeInTheDocument()
    expect(screen.queryByText('dashboard content')).not.toBeInTheDocument()
  })

  it('shows a loading state while the session is being restored', () => {
    renderGuard('restoring')
    expect(screen.getByRole('status')).toBeInTheDocument()
    expect(screen.queryByText('dashboard content')).not.toBeInTheDocument()
  })
})
