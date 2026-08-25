import type { Request, Response } from 'express'
import * as service from './service.js'
import { ADMIN_ROLES } from '../../middleware/auth.js'

function isAdminRequest(req: Request): boolean {
  return !!req.user && [...ADMIN_ROLES, 'COURSE_MANAGER'].includes(req.user.role)
}

export async function list(req: Request, res: Response) {
  const courses = await service.listCourses(req.query as never, isAdminRequest(req))
  res.json(courses)
}

export async function getBySlug(req: Request, res: Response) {
  const course = await service.getCourseBySlug(req.params.slug)
  res.json(course)
}

export async function create(req: Request, res: Response) {
  const course = await service.createCourse(req.body)
  res.status(201).json(course)
}

export async function update(req: Request, res: Response) {
  const course = await service.updateCourse(req.params.slug, req.body)
  res.json(course)
}

export async function remove(req: Request, res: Response) {
  await service.deleteCourse(req.params.slug)
  res.status(204).send()
}

export async function addModule(req: Request, res: Response) {
  const module_ = await service.addModule(req.params.slug, req.body)
  res.status(201).json(module_)
}

export async function updateModule(req: Request, res: Response) {
  const module_ = await service.updateModule(req.params.moduleId, req.body)
  res.json(module_)
}

export async function deleteModule(req: Request, res: Response) {
  await service.deleteModule(req.params.moduleId)
  res.status(204).send()
}
