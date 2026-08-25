import bcrypt from 'bcryptjs'

const SALT_ROUNDS = 12

export function hashPassword(plain: string): Promise<string> {
  return bcrypt.hash(plain, SALT_ROUNDS)
}

export function verifyPassword(plain: string, hash: string): Promise<boolean> {
  return bcrypt.compare(plain, hash)
}

/**
 * Minimum password policy enforced at registration / password reset.
 * Kept simple and explicit rather than a regex nobody can read.
 */
export function isPasswordStrongEnough(plain: string): boolean {
  if (plain.length < 10) return false
  const hasLetter = /[a-zA-Z]/.test(plain)
  const hasDigit = /\d/.test(plain)
  return hasLetter && hasDigit
}
