import { Router } from 'express'
import { authenticate } from '../middleware/auth'

export const applicationsRouter = Router()
export const projectsRouter = Router()
export const usersRouter = Router()
export const notificationsRouter = Router()

// ─── Applications — Sprint 3 ──────────────────────────────────────────────────
applicationsRouter.get('/', authenticate, (_req, res) => {
  res.json({ message: 'Applications routes — implemented in Sprint 3' })
})

// ─── Projects — Sprint 4 ──────────────────────────────────────────────────────
projectsRouter.get('/', authenticate, (_req, res) => {
  res.json({ message: 'Projects routes — implemented in Sprint 4' })
})

// ─── Users ────────────────────────────────────────────────────────────────────
usersRouter.get('/profile/:id', authenticate, async (req, res, next) => {
  try {
    const { prisma } = await import('@unfold/db')
    const user = await prisma.user.findUnique({
      where: { id: req.params.id },
      select: {
        id: true, name: true, role: true, avatarUrl: true,
        bio: true, skills: true, domain: true, location: true,
        githubUrl: true, portfolioUrl: true, isAvailable: true,
        createdAt: true,
        _count: { select: { projectsOwned: true, teamMemberships: true } },
      },
    })
    if (!user) return res.status(404).json({ error: 'User not found' })
    res.json({ user })
  } catch (err) {
    next(err)
  }
})

// ─── Notifications — Sprint 5 ─────────────────────────────────────────────────
notificationsRouter.get('/', authenticate, (_req, res) => {
  res.json({ message: 'Notifications routes — implemented in Sprint 5' })
})
