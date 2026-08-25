import QRCode from 'qrcode'
import { prisma } from '../../lib/prisma.js'
import { Errors } from '../../lib/errors.js'
import { generateTotpSecret, buildOtpAuthUri, verifyTotpCode, generateBackupCodes, hashBackupCode } from '../../lib/totp.js'

export async function getStatus(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { twoFactorEnabled: true } })
  if (!user) throw Errors.notFound('User not found.')
  return { enabled: user.twoFactorEnabled }
}

export async function setupTwoFactor(userId: string) {
  const user = await prisma.user.findUnique({ where: { id: userId }, select: { id: true, email: true } })
  if (!user) throw Errors.notFound('User not found.')

  const secret = generateTotpSecret()
  // Stored without flipping twoFactorEnabled — re-running setup before confirming just issues a fresh QR.
  await prisma.user.update({ where: { id: user.id }, data: { twoFactorSecret: secret } })

  const otpauthUrl = buildOtpAuthUri(secret, user.email)
  const qrCodeDataUrl = await QRCode.toDataURL(otpauthUrl)
  return { secret, otpauthUrl, qrCodeDataUrl }
}

export async function enableTwoFactor(userId: string, code: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user || !user.twoFactorSecret) throw Errors.badRequest('Start setup before enabling 2FA.')
  if (!verifyTotpCode(user.twoFactorSecret, code)) throw Errors.badRequest('Invalid verification code.')

  const backupCodes = generateBackupCodes()
  await prisma.user.update({
    where: { id: userId },
    data: { twoFactorEnabled: true, twoFactorBackupCodes: backupCodes.map(hashBackupCode) },
  })
  // Plaintext codes are returned exactly once here — only their hashes are ever persisted.
  return { backupCodes }
}

export async function disableTwoFactor(userId: string, code: string) {
  const user = await prisma.user.findUnique({ where: { id: userId } })
  if (!user || !user.twoFactorEnabled) throw Errors.badRequest('2FA is not enabled.')

  const okTotp = user.twoFactorSecret ? verifyTotpCode(user.twoFactorSecret, code) : false
  const okBackup = !okTotp && user.twoFactorBackupCodes.includes(hashBackupCode(code))
  if (!okTotp && !okBackup) throw Errors.badRequest('Invalid verification code.')

  await prisma.user.update({
    where: { id: userId },
    data: { twoFactorEnabled: false, twoFactorSecret: null, twoFactorBackupCodes: [] },
  })
}
