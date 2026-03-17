import { Router, Request, Response, NextFunction } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { prisma } from '@unfold/db'
import { generateTokenPair, verifyRefreshToken } from '../utils/jwt'
import { authenticate } from '../middleware/auth'
import { AppError } from '../middleware/errorHandler'

export const authRouter = Router()

// ─── Schemas ──────────────────────────────────────────────────────────────────
const registerSchema = z.object({
  name: z.string().min(2).max(100),
  email: z.string().email(),
  password: z
    .string()
    .min(8)
    .regex(/[A-Z]/, 'Must contain uppercase letter')
    .regex(/[0-9]/, 'Must contain a number')
    .regex(/[^A-Za-z0-9]/, 'Must contain a special character'),
  role: z.enum(['IDEA_OWNER', 'DEVELOPER']),
})

const loginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(1),
})

// ─── POST /api/auth/register ──────────────────────────────────────────────────
authRouter.post('/register', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = registerSchema.parse(req.body)

    // Check if email already in use
    const existing = await prisma.user.findUnique({
      where: { email: body.email },
    })
    if (existing) {
      throw new AppError('Email already registered', 409, 'EMAIL_IN_USE')
    }

    const passwordHash = await bcrypt.hash(body.password, 12)

    const user = await prisma.user.create({
      data: {
        name: body.name,
        email: body.email,
        passwordHash,
        role: body.role,
        // TODO Sprint 1: send verification email via Resend
        emailVerified: false,
      },
      select: {
        id: true, name: true, email: true, role: true,
        avatarUrl: true, createdAt: true,
      },
    })

    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    // Set refresh token as HttpOnly cookie
    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    })

    res.status(201).json({
      user,
      accessToken: tokens.accessToken,
    })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.errors })
    }
    next(err)
  }
})

// ─── POST /api/auth/login ─────────────────────────────────────────────────────
authRouter.post('/login', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const body = loginSchema.parse(req.body)

    const user = await prisma.user.findUnique({ where: { email: body.email } })

    if (!user || !user.passwordHash) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS')
    }

    const passwordValid = await bcrypt.compare(body.password, user.passwordHash)
    if (!passwordValid) {
      throw new AppError('Invalid email or password', 401, 'INVALID_CREDENTIALS')
    }

    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    res.json({
      user: {
        id: user.id, name: user.name, email: user.email,
        role: user.role, avatarUrl: user.avatarUrl,
      },
      accessToken: tokens.accessToken,
    })
  } catch (err) {
    if (err instanceof z.ZodError) {
      return res.status(400).json({ error: 'Validation failed', details: err.errors })
    }
    next(err)
  }
})

// ─── POST /api/auth/refresh ───────────────────────────────────────────────────
authRouter.post('/refresh', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const refreshToken = req.cookies?.refreshToken

    if (!refreshToken) {
      throw new AppError('Refresh token missing', 401, 'NO_REFRESH_TOKEN')
    }

    const payload = verifyRefreshToken(refreshToken)

    // Verify user still exists
    const user = await prisma.user.findUnique({ where: { id: payload.userId } })
    if (!user) {
      throw new AppError('User not found', 401, 'USER_NOT_FOUND')
    }

    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    res.cookie('refreshToken', tokens.refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 7 * 24 * 60 * 60 * 1000,
    })

    res.json({ accessToken: tokens.accessToken })
  } catch (err) {
    next(err)
  }
})

// ─── POST /api/auth/logout ────────────────────────────────────────────────────
authRouter.post('/logout', authenticate, (_req: Request, res: Response) => {
  res.clearCookie('refreshToken')
  res.json({ message: 'Logged out successfully' })
})

// ─── GET /api/auth/me ─────────────────────────────────────────────────────────
authRouter.get('/me', authenticate, async (req: Request, res: Response, next: NextFunction) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.userId },
      select: {
        id: true, name: true, email: true, role: true,
        avatarUrl: true, bio: true, skills: true, domain: true,
        location: true, githubUrl: true, portfolioUrl: true,
        isAvailable: true, emailVerified: true, createdAt: true,
      },
    })
    if (!user) throw new AppError('User not found', 404)
    res.json({ user })
  } catch (err) {
    next(err)
  }
})

// ─── GET /api/auth/github ─────────────────────────────────────────────────────
// GitHub OAuth — redirects to GitHub
authRouter.get('/github', (_req: Request, res: Response) => {
  const params = new URLSearchParams({
    client_id: process.env.GITHUB_CLIENT_ID!,
    redirect_uri: process.env.GITHUB_CALLBACK_URL!,
    scope: 'read:user user:email',
  })
  res.redirect(`https://github.com/login/oauth/authorize?${params}`)
})

// ─── GET /api/auth/github/callback ───────────────────────────────────────────
authRouter.get('/github/callback', async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { code } = req.query

    if (!code) throw new AppError('GitHub OAuth code missing', 400)

    // Exchange code for access token
    const tokenRes = await fetch('https://github.com/login/oauth/access_token', {
      method: 'POST',
      headers: { Accept: 'application/json', 'Content-Type': 'application/json' },
      body: JSON.stringify({
        client_id: process.env.GITHUB_CLIENT_ID,
        client_secret: process.env.GITHUB_CLIENT_SECRET,
        code,
      }),
    })
    const tokenData = await tokenRes.json() as { access_token?: string; error?: string }

    if (!tokenData.access_token) {
      throw new AppError('GitHub OAuth failed', 400, 'GITHUB_AUTH_FAILED')
    }

    // Fetch GitHub user profile
    const [profileRes, emailsRes] = await Promise.all([
      fetch('https://api.github.com/user', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }),
      fetch('https://api.github.com/user/emails', {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }),
    ])

    const profile = await profileRes.json() as {
      id: number; login: string; name: string;
      avatar_url: string; html_url: string; bio: string;
    }
    const emails = await emailsRes.json() as Array<{ email: string; primary: boolean; verified: boolean }>
    const primaryEmail = emails.find(e => e.primary && e.verified)?.email

    if (!primaryEmail) {
      throw new AppError('No verified email on GitHub account', 400)
    }

    // Upsert user — create if new, update avatar/name if existing
    const user = await prisma.user.upsert({
      where: { githubId: String(profile.id) },
      update: {
        avatarUrl: profile.avatar_url,
        githubUrl: profile.html_url,
      },
      create: {
        name: profile.name || profile.login,
        email: primaryEmail,
        githubId: String(profile.id),
        githubUsername: profile.login,
        avatarUrl: profile.avatar_url,
        githubUrl: profile.html_url,
        bio: profile.bio,
        role: 'DEVELOPER', // GitHub OAuth is developer-only
        emailVerified: true,
      },
    })

    const tokens = generateTokenPair({
      userId: user.id,
      email: user.email,
      role: user.role,
    })

    // Redirect to frontend with access token in query param
    // Frontend will store it and clear the URL
    const isNewUser = !user.skills?.length && !user.bio
    const redirectPath = isNewUser ? '/onboarding' : '/browse'

    res.redirect(
      `${process.env.FRONTEND_URL}${redirectPath}?token=${tokens.accessToken}&refresh=true`
    )
  } catch (err) {
    next(err)
  }
})
