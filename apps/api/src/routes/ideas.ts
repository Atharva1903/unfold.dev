import { Router, Request, Response, NextFunction } from 'express'
import { z } from 'zod'
import { prisma, IdeaStatus } from '@unfold/db'
import { authenticate, requireRole } from '../middleware/auth'
import { AppError } from '../middleware/errorHandler'

export const ideasRouter = Router()

// ─── GET /api/ideas — public feed (developer view) ────────────────────────────
ideasRouter.get('/', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = Math.max(1, Number(req.query.page) || 1)
    const limit = Math.min(24, Number(req.query.limit) || 12)
    const skip = (page - 1) * limit
    const domain = req.query.domain as string | undefined
    const search = req.query.search as string | undefined
    const status = (req.query.status as IdeaStatus) || undefined

    const where: any = {
      status: status || { in: ['OPEN', 'RECRUITING'] as IdeaStatus[] },
      ...(domain && { domain }),
      ...(search && {
        OR: [
          { title: { contains: search, mode: 'insensitive' } },
          { teaser: { contains: search, mode: 'insensitive' } },
          { tags: { has: search } },
        ],
      }),
    }

    const [ideas, total] = await Promise.all([
      prisma.idea.findMany({
        where,
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          title: true,
          teaser: true,        // always public
          domain: true,
          tags: true,
          status: true,
          teamSizeTarget: true,
          createdAt: true,
          owner: {
            select: { id: true, name: true, avatarUrl: true, domain: true },
          },
          _count: { select: { applications: true } },
        },
      }),
      prisma.idea.count({ where }),
    ])

    // Check if current developer has a signed NDA for each idea
    const ideaIds = ideas.map(i => i.id)
    const signedNdas = req.user?.role === 'DEVELOPER'
      ? await prisma.ndaAgreement.findMany({
          where: {
            ideaId: { in: ideaIds },
            requesterId: req.user.userId,
            status: 'SIGNED',
          },
          select: { ideaId: true },
        })
      : []

    const signedIdeaIds = new Set(signedNdas.map(n => n.ideaId))

    const ideasWithLockStatus = ideas.map(idea => ({
      ...idea,
      isLocked: !signedIdeaIds.has(idea.id),
      applicationCount: idea._count.applications,
    }))

    res.json({
      ideas: ideasWithLockStatus,
      pagination: {
        page, limit, total,
        totalPages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    })
  } catch (err) {
    next(err)
  }
})

// ─── POST /api/ideas — create idea (owner only) ───────────────────────────────
const createIdeaSchema = z.object({
  title: z.string().min(5).max(120),
  teaser: z.string().min(20).max(300),
  fullDescription: z.string().min(50),
  domain: z.string().min(2).max(100),
  tags: z.array(z.string()).min(1).max(10),
  teamSizeTarget: z.number().int().min(1).max(20).optional(),
  status: z.enum(['DRAFT', 'OPEN']).default('DRAFT'),
})

ideasRouter.post(
  '/',
  authenticate,
  requireRole('IDEA_OWNER'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const body = createIdeaSchema.parse(req.body)

      const idea = await prisma.idea.create({
        data: {
          ...body,
          ownerId: req.user!.userId,
        },
        include: {
          owner: { select: { id: true, name: true, avatarUrl: true } },
        },
      })

      res.status(201).json({ idea })
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation failed', details: err.errors })
      }
      next(err)
    }
  }
)

// ─── GET /api/ideas/:id — single idea ────────────────────────────────────────
ideasRouter.get('/:id', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const idea = await prisma.idea.findUnique({
      where: { id: req.params.id },
      include: {
        owner: {
          select: {
            id: true, name: true, avatarUrl: true,
            domain: true, location: true,
            _count: { select: { projectsOwned: true } },
          },
        },
        _count: { select: { applications: true } },
      },
    })

    if (!idea) throw new AppError('Idea not found', 404)

    // Check if developer has a signed NDA — if yes, include full description
    let hasSignedNda = false
    if (req.user?.role === 'DEVELOPER') {
      const nda = await prisma.ndaAgreement.findUnique({
        where: { ideaId_requesterId: { ideaId: idea.id, requesterId: req.user.userId } },
      })
      hasSignedNda = nda?.status === 'SIGNED'
    }

    // Owners always see their own full description
    const isOwner = idea.ownerId === req.user?.userId

    res.json({
      idea: {
        ...idea,
        fullDescription: hasSignedNda || isOwner ? idea.fullDescription : null,
        isLocked: !hasSignedNda && !isOwner,
        applicationCount: idea._count.applications,
      },
    })
  } catch (err) {
    next(err)
  }
})

// ─── PATCH /api/ideas/:id — update idea (owner only) ─────────────────────────
ideasRouter.patch(
  '/:id',
  authenticate,
  requireRole('IDEA_OWNER'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const idea = await prisma.idea.findUnique({ where: { id: req.params.id } })
      if (!idea) throw new AppError('Idea not found', 404)
      if (idea.ownerId !== req.user!.userId) throw new AppError('Forbidden', 403)
      if (idea.status === 'IN_PROGRESS' || idea.status === 'COMPLETED') {
        throw new AppError('Cannot edit an idea that is in progress or completed', 400)
      }

      const updateSchema = createIdeaSchema.partial()
      const body = updateSchema.parse(req.body)

      const updated = await prisma.idea.update({
        where: { id: req.params.id },
        data: body,
      })

      res.json({ idea: updated })
    } catch (err) {
      if (err instanceof z.ZodError) {
        return res.status(400).json({ error: 'Validation failed', details: err.errors })
      }
      next(err)
    }
  }
)

// ─── DELETE /api/ideas/:id — close idea (owner only) ─────────────────────────
ideasRouter.delete(
  '/:id',
  authenticate,
  requireRole('IDEA_OWNER'),
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const idea = await prisma.idea.findUnique({ where: { id: req.params.id } })
      if (!idea) throw new AppError('Idea not found', 404)
      if (idea.ownerId !== req.user!.userId) throw new AppError('Forbidden', 403)

      // Soft close — decline all pending applications and mark as CLOSED
      await prisma.$transaction([
        prisma.application.updateMany({
          where: { ideaId: idea.id, status: 'PENDING' },
          data: { status: 'DECLINED' },
        }),
        prisma.idea.update({
          where: { id: idea.id },
          data: { status: 'CLOSED' },
        }),
      ])

      res.json({ message: 'Idea closed successfully' })
    } catch (err) {
      next(err)
    }
  }
)
