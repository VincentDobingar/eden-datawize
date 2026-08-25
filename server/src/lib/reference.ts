import crypto from 'node:crypto'

/** Human-friendly unique reference, e.g. ENR-7K2QARM4. Not a security token. */
export function generateReference(prefix: string): string {
  const random = crypto.randomBytes(6).toString('base64url').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 8)
  return `${prefix}-${random}`
}
