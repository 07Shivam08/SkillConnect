import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { authApi, type LoginPayload, type RegisterPayload } from '../api/auth'
import { setAuthToken, setUnauthorizedHandler } from '../api/client'
import type { AuthResponse, User } from '../types'

const STORAGE_KEY = 'skillconnect.auth'

interface StoredSession {
  token: string
  user: User
  expiresAt: number // epoch milliseconds
}

interface AuthContextValue {
  user: User | null
  isAuthenticated: boolean
  isAdmin: boolean
  isStudent: boolean
  /** True when the last session ended because the token expired. */
  sessionExpired: boolean
  login: (payload: LoginPayload) => Promise<User>
  register: (payload: RegisterPayload) => Promise<User>
  logout: () => void
}

const AuthContext = createContext<AuthContextValue | null>(null)

/** Reads a saved session, ignoring it if the token has already expired. */
function loadSession(): StoredSession | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return null
    const session = JSON.parse(raw) as StoredSession
    if (!session.token || Date.now() >= session.expiresAt) {
      localStorage.removeItem(STORAGE_KEY)
      return null
    }
    return session
  } catch {
    return null
  }
}

/**
 * Keeps track of who is logged in. The JWT and user are saved in localStorage so a page refresh
 * keeps the user logged in until the token expires.
 */
export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<StoredSession | null>(() => {
    const s = loadSession()
    setAuthToken(s?.token ?? null) // set before the first render so early requests carry the token
    return s
  })
  const [sessionExpired, setSessionExpired] = useState(false)

  const saveSession = useCallback((response: AuthResponse) => {
    const next: StoredSession = {
      token: response.token,
      user: response.user,
      expiresAt: Date.now() + response.expiresIn * 1000,
    }
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next))
    setAuthToken(next.token)
    setSession(next)
    setSessionExpired(false)
    return next.user
  }, [])

  const logout = useCallback(() => {
    localStorage.removeItem(STORAGE_KEY)
    setAuthToken(null)
    setSession(null)
  }, [])

  // If any API call answers 401, the token is no longer valid: log out.
  useEffect(() => {
    setUnauthorizedHandler(() => {
      setSessionExpired(true)
      logout()
    })
    return () => setUnauthorizedHandler(null)
  }, [logout])

  // Log out automatically when the token's time is up.
  useEffect(() => {
    if (!session) return
    const timer = window.setTimeout(() => {
      setSessionExpired(true)
      logout()
    }, Math.max(session.expiresAt - Date.now(), 0))
    return () => window.clearTimeout(timer)
  }, [session, logout])

  const login = useCallback(async (payload: LoginPayload) => saveSession(await authApi.login(payload)), [saveSession])
  const register = useCallback(
    async (payload: RegisterPayload) => saveSession(await authApi.register(payload)),
    [saveSession],
  )

  const value = useMemo<AuthContextValue>(() => {
    const user = session?.user ?? null
    return {
      user,
      isAuthenticated: user !== null,
      isAdmin: user?.role === 'ADMIN',
      isStudent: user?.role === 'STUDENT',
      sessionExpired,
      login,
      register,
      logout,
    }
  }, [session, sessionExpired, login, register, logout])

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth must be used inside <AuthProvider>')
  return context
}
