import type { ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import type { Role } from '../../types'

/**
 * Only lets logged-in users through (optionally only a given role).
 * Guests are sent to /login and brought back afterwards; users with the wrong role go home.
 */
export function RequireAuth({ role, children }: { role?: Role; children: ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()

  if (!user) {
    return <Navigate to="/login" replace state={{ from: location.pathname + location.search }} />
  }
  if (role && user.role !== role) {
    return <Navigate to={user.role === 'ADMIN' ? '/admin' : '/courses'} replace />
  }
  return <>{children}</>
}

/**
 * Login/register pages: once a user is logged in they are sent back to the page they were trying
 * to open (if any) or to their home page. This is also what redirects right after a successful login.
 */
export function GuestOnly({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const location = useLocation()
  if (user) {
    const from = (location.state as { from?: string } | null)?.from
    const home = user.role === 'ADMIN' ? '/admin' : '/courses'
    const target = from && !(user.role === 'STUDENT' && from.startsWith('/admin')) ? from : home
    return <Navigate to={target} replace />
  }
  return <>{children}</>
}
