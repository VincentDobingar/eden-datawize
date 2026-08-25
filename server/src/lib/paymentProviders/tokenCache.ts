interface CachedToken {
  token: string
  expiresAt: number
}

/**
 * Caches an OAuth-style access token in memory, refreshing it shortly before it expires.
 * Shared by paypalProvider and paypackProvider, which both sit on top of a
 * client-credentials-style token endpoint.
 */
export function createTokenCache(fetchToken: () => Promise<{ token: string; expiresInSeconds: number }>) {
  let cached: CachedToken | null = null

  return async function getToken(): Promise<string> {
    if (cached && cached.expiresAt > Date.now()) return cached.token

    const { token, expiresInSeconds } = await fetchToken()
    cached = { token, expiresAt: Date.now() + (expiresInSeconds - 30) * 1000 }
    return cached.token
  }
}
