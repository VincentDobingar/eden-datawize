import type { Request, Response } from 'express'
import * as service from './service.js'

export async function list(req: Request, res: Response) {
  res.json(await service.listSessions(req.query as never))
}

export async function get(req: Request, res: Response) {
  res.json(await service.getSession(req.params.id))
}

export async function create(req: Request, res: Response) {
  res.status(201).json(await service.createSession(req.body))
}

export async function update(req: Request, res: Response) {
  res.json(await service.updateSession(req.params.id, req.body))
}

export async function remove(req: Request, res: Response) {
  await service.deleteSession(req.params.id)
  res.status(204).send()
}
