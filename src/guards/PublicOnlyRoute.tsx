import type { ReactNode } from 'react'
import { Navigate } from 'react-router-dom'
import { useAuth } from '../context/authContext'
import { Loading } from '../components/Loading'

export function PublicOnlyRoute({ children }: { children: ReactNode }) {
  const { status } = useAuth()

  if (status === 'restoring') return <Loading label="Checking your session…" />
  if (status === 'authenticated') return <Navigate to="/dashboard" replace />
  return <>{children}</>
}
