import { prisma } from '../../lib/prisma.js'
import { Errors } from '../../lib/errors.js'
import { generateReference } from '../../lib/reference.js'
import { sendMail } from '../../lib/mailer.js'
import { enrollmentConfirmationEmail } from '../../lib/emailTemplates.js'
import { getProviderForMethod, getProviderByKey } from '../../lib/paymentProviders/registry.js'
import type { WebhookContext, WebhookEvent } from '../../lib/paymentProviders/types.js'
import type { Prisma } from '@prisma/client'

export async function initiatePayment(enrollmentId: string) {
  const enrollment = await prisma.enrollment.findUnique({ where: { id: enrollmentId }, include: { course: true } })
  if (!enrollment) throw Errors.notFound('Enrollment not found.')
  if (!enrollment.paymentMethodId) throw Errors.badRequest('This enrollment has no payment method set.')
  if (enrollment.amount == null || !enrollment.currency) throw Errors.badRequest('This enrollment has no price set.')

  const provider = getProviderForMethod(enrollment.paymentMethodId)
  const reference = generateReference('PAY')
  const amount = Number(enrollment.amount)

  const result = await provider.initiate({ amount, currency: enrollment.currency, reference, phone: enrollment.phone })

  const payment = await prisma.payment.create({
    data: {
      enrollmentId: enrollment.id,
      amount: enrollment.amount,
      currency: enrollment.currency,
      methodId: enrollment.paymentMethodId,
      provider: provider.key,
      providerRef: result.providerRef,
      reference,
      status: 'PENDING',
    },
  })

  return { paymentId: payment.id, providerRef: result.providerRef, instructions: result.instructions }
}

/**
 * Providers whose parseWebhook() really checks who sent the event. The others must stay out of this
 * list: the stub has no signature, and the MTN MoMo and GIMACPAY ones are not verified yet, so
 * anyone could call their public webhook and mark a payment as paid. Until then their outcomes are
 * confirmed by an admin through simulatePayment() below.
 */
const VERIFIED_WEBHOOKS = new Set(['paypal', 'paypack'])

export async function handleWebhook(providerKey: string, body: unknown, ctx: WebhookContext) {
  const provider = getProviderByKey(providerKey)
  if (!provider || !VERIFIED_WEBHOOKS.has(provider.key)) throw Errors.notFound('Unknown payment provider.')

  const event = await provider.parseWebhook(body, ctx)
  return reconcile(event, provider.key)
}

/**
 * Applies a webhook event's outcome to its Payment/Enrollment. Split out from handleWebhook so
 * simulatePayment can drive the same reconciliation without going through a provider's own
 * parseWebhook (which would otherwise require a real signature/shape for paypal/paypack/gimacpay —
 * the whole point of the admin simulate tool is to force an outcome without a real webhook).
 */
async function reconcile(event: WebhookEvent, provider: string | null) {
  const payment = await prisma.payment.findFirst({ where: { provider, providerRef: event.providerRef } })
  if (!payment) throw Errors.notFound('Payment not found for this provider reference.')

  // Idempotency: real providers retry webhooks — a payment already in a terminal state is a no-op.
  if (payment.status === 'PAID' || payment.status === 'FAILED') return payment

  const updated = await prisma.payment.update({
    where: { id: payment.id },
    data: { status: event.status, rawPayload: event.raw as Prisma.InputJsonValue },
  })

  if (event.status === 'PAID' && payment.enrollmentId) {
    const before = await prisma.enrollment.findUnique({ where: { id: payment.enrollmentId }, select: { status: true } })

    const enrollment = await prisma.enrollment.update({
      where: { id: payment.enrollmentId },
      data: {
        paymentStatus: 'PAID',
        ...(before?.status === 'PENDING' ? { status: 'CONFIRMED' as const } : {}),
      },
      include: { course: true },
    })
    const lang = enrollment.language === 'en' ? 'en' : 'fr'
    const courseTitle = lang === 'en' ? enrollment.course.titleEn : enrollment.course.titleFr
    const { subject, html, text } = enrollmentConfirmationEmail(lang, {
      firstName: enrollment.firstName,
      reference: enrollment.reference,
      courseTitle,
    })
    await sendMail({ to: enrollment.email, subject, html, text })
  } else if (event.status === 'FAILED' && payment.enrollmentId) {
    await prisma.enrollment.update({ where: { id: payment.enrollmentId }, data: { paymentStatus: 'FAILED' } })
  }

  return updated
}

export async function simulatePayment(paymentId: string, status: 'PAID' | 'FAILED') {
  const payment = await prisma.payment.findUnique({ where: { id: paymentId } })
  if (!payment) throw Errors.notFound('Payment not found.')
  if (!payment.providerRef) throw Errors.badRequest('This payment has no provider reference yet.')

  return reconcile({ providerRef: payment.providerRef, status, raw: { simulated: true, status } }, payment.provider)
}
