import { Outlet } from 'react-router'

/** Route wrapper for /login and /register (they render their own split-screen AuthLayout). */
export function AuthLayoutRoute() {
  return <Outlet />
}
