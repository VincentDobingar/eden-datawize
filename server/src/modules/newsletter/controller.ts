import type { Request, Response } from 'express'
import { prisma } from '../../lib/prisma.js'

export async function subscribe(req: Request, res: Response) {
  const { email, firstName } = req.body
  const subscriber = await prisma.newsletterSubscriber.upsert({
    where: { email },
    update: { status: 'SUBSCRIBED', firstName },
    create: { email, firstName, status: 'SUBSCRIBED' },
  })
  res.status(201).json({ id: subscriber.id })
}

export async function unsubscribe(req: Request, res: Response) {
  await prisma.newsletterSubscriber.updateMany({
    where: { email: req.body.email },
    data: { status: 'UNSUBSCRIBED' },
  })
  res.json({ message: 'Unsubscribed.' })
}

export async function list(_req: Request, res: Response) {
  res.json(await prisma.newsletterSubscriber.findMany({ orderBy: { createdAt: 'desc' } }))
}
