import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { API_BASE_URL } from '@/lib/apiBase'
import {
  clearTokens, confirmEmailVerification, confirmPasswordReset, fetchProfile, getStoredTokens, login as loginRequest,
  logoutRequest, refreshTokenPair, register as registerRequest, requestPasswordReset, storeTokens,
  verifyTwoFactorLogin as verifyTwoFactorLoginRequest,
  type AuthUser, type RegisterInput, type TokenPair, type TwoFactorRequired,
} from '@/lib/authClient'

export class ApiFetchError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

interface AuthContextValue {
  user: AuthUser | null
  isLoading: boolean
  login: (email: string, password: string) => Promise<AuthUser | TwoFactorRequired>
  verifyTwoFactorLogin: (challengeToken: string, code: string) => Promise<AuthUser>
  register: (input: RegisterInput) => Promise<AuthUser>
  logout: () => Promise<void>
  requestPasswordReset: typeof requestPasswordReset
  confirmPasswordReset: typeof confirmPasswordReset
  confirmEmailVerification: typeof confirmEmailVerification
  /** Re-syncs `user` from the server without a full logout (e.g. after toggling 2FA). */
  refreshProfile: () => Promise<AuthUser | null>
  /** Authenticated fetch: attaches the bearer token and retries once after a silent refresh on 401. */
  apiFetch: <T = unknown>(path: string, init?: RequestInit) => Promise<T>
}

const AuthContext = createContext<AuthContextValue | null>(null)

/** Roles allowed into /administration — mirrors the union of roles the dashboard and enrollments endpoints accept. */
export const ADMIN_PORTAL_ROLES = ['SUPER_ADMIN', 'ADMIN', 'ENROLLMENT_MANAGER', 'FINANCE_MANAGER']

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const tokensRef = useRef<TokenPair | null>(null)

  const applyTokens = useCallback((tokens: TokenPair) => {
    tokensRef.current = tokens
    storeTokens(tokens)
  }, [])

  const clearSession = useCallback(() => {
    tokensRef.current = null
    clearTokens()
    setUser(null)
  }, [])

  useEffect(() => {
    const stored = getStoredTokens()
    if (!stored) {
      setIsLoading(false)
      return
    }
    tokensRef.current = stored
    fetchProfile(stored.accessToken)
      .then((profile) => setUser(profile))
      .catch(async () => {
        try {
          const refreshed = await refreshTokenPair(stored.refreshToken)
          applyTokens(refreshed)
          const profile = await fetchProfile(refreshed.accessToken)
          setUser(profile)
        } catch {
          clearSession()
        }
      })
      .finally(() => setIsLoading(false))
  }, [applyTokens, clearSession])

  const login = useCallback(async (email: string, password: string) => {
    const result = await loginRequest(email, password)
    if ('twoFactorRequired' in result) return result
    applyTokens(result)
    const profile = await fetchProfile(result.accessToken)
    setUser(profile)
    return profile
  }, [applyTokens])

  const verifyTwoFactorLogin = useCallback(async (challengeToken: string, code: string) => {
    const tokens = await verifyTwoFactorLoginRequest(challengeToken, code)
    applyTokens(tokens)
    const profile = await fetchProfile(tokens.accessToken)
    setUser(profile)
    return profile
  }, [applyTokens])

  const refreshProfile = useCallback(async () => {
    if (!tokensRef.current) return null
    const profile = await fetchProfile(tokensRef.current.accessToken)
    setUser(profile)
    return profile
  }, [])

  const register = useCallback(async (input: RegisterInput) => {
    const tokens = await registerRequest(input)
    applyTokens(tokens)
    const profile = await fetchProfile(tokens.accessToken)
    setUser(profile)
    return profile
  }, [applyTokens])

  const logout = useCallback(async () => {
    const tokens = tokensRef.current
    clearSession()
    if (tokens) await logoutRequest(tokens.refreshToken)
  }, [clearSession])

  const apiFetch = useCallback(async <T,>(path: string, init: RequestInit = {}): Promise<T> => {
    async function attempt(accessToken: string | undefined): Promise<Response> {
      return fetch(`${API_BASE_URL}${path}`, {
        ...init,
        headers: {
          ...(init.body ? { 'Content-Type': 'application/json' } : {}),
          ...init.headers,
          ...(accessToken ? { Authorization: `Bearer ${accessToken}` } : {}),
        },
      })
    }

    let res = await attempt(tokensRef.current?.accessToken)

    if (res.status === 401 && tokensRef.current) {
      try {
        const refreshed = await refreshTokenPair(tokensRef.current.refreshToken)
        applyTokens(refreshed)
        res = await attempt(refreshed.accessToken)
      } catch {
        clearSession()
        throw new ApiFetchError('Session expired. Please log in again.', 401)
      }
    }

    const data = res.status === 204 ? {} : await res.json().catch(() => ({}))
    if (!res.ok) {
      const message = (data as { error?: { message?: string } }).error?.message ?? `Request failed (${res.status})`
      throw new ApiFetchError(message, res.status)
    }
    return data as T
  }, [applyTokens, clearSession])

  return (
    <AuthContext.Provider
      value={{
        user, isLoading, login, verifyTwoFactorLogin, register, logout,
        requestPasswordReset, confirmPasswordReset, confirmEmailVerification, refreshProfile, apiFetch,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth(): AuthContextValue {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within an AuthProvider')
  return ctx
}
