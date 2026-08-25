import crypto from 'node:crypto'
import { authenticator } from 'otplib'
import { hashToken } from './jwt.js'

const ISSUER = 'Eden Datawize'

export function generateTotpSecret(): string {
  return authenticator.generateSecret()
}

export function buildOtpAuthUri(secret: string, email: string): string {
  return authenticator.keyuri(email, ISSUER, secret)
}

export function verifyTotpCode(secret: string, code: string): boolean {
  try {
    return authenticator.verify({ token: code, secret })
  } catch {
    return false
  }
}

/** Backup codes are formatted like "XXXX-XXXX" for readability, drawn from crypto-random bytes. */
export function generateBackupCodes(count = 8): string[] {
  const codes: string[] = []
  for (let i = 0; i < count; i++) {
    const raw = crypto.randomBytes(5).toString('hex').toUpperCase().slice(0, 8)
    codes.push(`${raw.slice(0, 4)}-${raw.slice(4, 8)}`)
  }
  return codes
}

/** Normalizes user input (case, dashes) before hashing so lookups are forgiving of formatting. */
export function normalizeBackupCode(code: string): string {
  return code.trim().toUpperCase().replace(/[^A-Z0-9]/g, '')
}

export function hashBackupCode(code: string): string {
  return hashToken(normalizeBackupCode(code))
}
