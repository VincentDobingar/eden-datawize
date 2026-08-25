import { API_BASE_URL } from './apiBase'

export interface AuthUser {
  id: string
  email: string
  firstName: string
  lastName: string
  role: string
  countryCode: string | null
  preferredLanguage: string
  emailVerified: boolean
  twoFactorEnabled: boolean
}

export interface TokenPair {
  accessToken: string
  refreshToken: string
}

const ACCESS_TOKEN_KEY = 'edw_access_token'
const REFRESH_TOKEN_KEY = 'edw_refresh_token'

function readStorage(key: string): string | null {
  try {
    return window.localStorage.getItem(key)
  } catch {
    return null
  }
}

function writeStorage(key: string, value: string): void {
  try {
    window.localStorage.setItem(key, value)
  } catch {
    /* ignore */
  }
}

function removeStorage(key: string): void {
  try {
    window.localStorage.removeItem(key)
  } catch {
    /* ignore */
  }
}

export function getStoredTokens(): TokenPair | null {
  const accessToken = readStorage(ACCESS_TOKEN_KEY)
  const refreshToken = readStorage(REFRESH_TOKEN_KEY)
  if (!accessToken || !refreshToken) return null
  return { accessToken, refreshToken }
}

export function storeTokens(tokens: TokenPair): void {
  writeStorage(ACCESS_TOKEN_KEY, tokens.accessToken)
  writeStorage(REFRESH_TOKEN_KEY, tokens.refreshToken)
}

export function clearTokens(): void {
  removeStorage(ACCESS_TOKEN_KEY)
  removeStorage(REFRESH_TOKEN_KEY)
}

export class AuthApiError extends Error {
  status: number

  constructor(message: string, status: number) {
    super(message)
    this.status = status
  }
}

async function parseJsonOrThrow(res: Response): Promise<unknown> {
  const data = res.status === 204 ? {} : await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = (data as { error?: { message?: string } }).error?.message ?? `Request failed (${res.status})`
    throw new AuthApiError(message, res.status)
  }
  return data
}

function postJson(path: string, body: Record<string, unknown>): Promise<unknown> {
  return fetch(`${API_BASE_URL}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  }).then(parseJsonOrThrow)
}

export interface TwoFactorRequired {
  twoFactorRequired: true
  challengeToken: string
}

export function login(email: string, password: string): Promise<TokenPair | TwoFactorRequired> {
  return postJson('/auth/login', { email, password }) as Promise<TokenPair | TwoFactorRequired>
}

export function verifyTwoFactorLogin(challengeToken: string, code: string): Promise<TokenPair> {
  return postJson('/auth/login/verify-2fa', { challengeToken, code }) as Promise<TokenPair>
}

export interface RegisterInput {
  firstName: string
  lastName: string
  email: string
  password: string
  countryCode?: string
  preferredLanguage: 'fr' | 'en'
}

export function register(input: RegisterInput): Promise<TokenPair> {
  return postJson('/auth/register', { ...input }) as Promise<TokenPair>
}

export function refreshTokenPair(refreshToken: string): Promise<TokenPair> {
  return postJson('/auth/refresh', { refreshToken }) as Promise<TokenPair>
}

export async function logoutRequest(refreshToken: string): Promise<void> {
  await postJson('/auth/logout', { refreshToken }).catch(() => {})
}

export async function requestPasswordReset(email: string): Promise<void> {
  await postJson('/auth/forgot-password', { email })
}

export async function confirmPasswordReset(token: string, password: string): Promise<void> {
  await postJson('/auth/reset-password', { token, password })
}

export async function confirmEmailVerification(token: string): Promise<void> {
  await postJson('/auth/verify-email', { token })
}

export async function fetchProfile(accessToken: string): Promise<AuthUser> {
  const res = await fetch(`${API_BASE_URL}/auth/me`, {
    headers: { Authorization: `Bearer ${accessToken}` },
  })
  return parseJsonOrThrow(res) as Promise<AuthUser>
}
