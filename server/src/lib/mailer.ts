import nodemailer from 'nodemailer'
import { env } from '../config/env.js'

/**
 * When SMTP_HOST isn't set (local dev without mail credentials), fall back to
 * nodemailer's json transport: it "sends" successfully without any network call,
 * so the rest of the app behaves exactly like production while the email itself
 * is only logged, never delivered.
 */
const transporter = env.SMTP_HOST
  ? nodemailer.createTransport({
      host: env.SMTP_HOST,
      port: env.SMTP_PORT,
      secure: env.SMTP_SECURE,
      auth: env.SMTP_USER && env.SMTP_PASSWORD ? { user: env.SMTP_USER, pass: env.SMTP_PASSWORD } : undefined,
    })
  : nodemailer.createTransport({ jsonTransport: true })

interface SendMailInput {
  to: string
  subject: string
  html: string
  text: string
}

/** Fire-and-forget transactional email. Never throws — a delivery failure must not break the request it's attached to. */
export async function sendMail({ to, subject, html, text }: SendMailInput): Promise<void> {
  try {
    await transporter.sendMail({ from: env.SMTP_FROM, to, subject, html, text })
    if (!env.SMTP_HOST) {
      console.info(`[mailer] SMTP not configured — logged instead of sent: "${subject}" to ${to}`)
    }
  } catch (err) {
    console.error('Failed to send email:', err)
  }
}
