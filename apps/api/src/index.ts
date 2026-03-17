import 'dotenv/config'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import morgan from 'morgan'
import { createServer } from 'http'
import { Server as SocketServer } from 'socket.io'
import { rateLimit } from 'express-rate-limit'

import { authRouter } from './routes/auth'
import { ideasRouter } from './routes/ideas'
import { applicationsRouter } from './routes/applications'
import { projectsRouter } from './routes/projects'
import { usersRouter } from './routes/users'
import { notificationsRouter } from './routes/notifications'
import { errorHandler } from './middleware/errorHandler'
import { setupSocketHandlers } from './socket/handlers'

const app = express()
const httpServer = createServer(app)

// ─── Socket.io Setup ─────────────────────────────────────────────────────────
export const io = new SocketServer(httpServer, {
  cors: {
    origin: process.env.FRONTEND_URL || 'http://localhost:3000',
    methods: ['GET', 'POST'],
    credentials: true,
  },
})

setupSocketHandlers(io)

// ─── Middleware ───────────────────────────────────────────────────────────────
app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true }))
app.use(morgan(process.env.NODE_ENV === 'development' ? 'dev' : 'combined'))

// Rate limiting — 100 req/min per IP for authenticated routes
const limiter = rateLimit({
  windowMs: 60 * 1000,
  max: 100,
  message: { error: 'Too many requests, please try again in a minute.' },
  standardHeaders: true,
  legacyHeaders: false,
})
app.use('/api', limiter)

// ─── Health Check ────────────────────────────────────────────────────────────
app.get('/health', (_req, res) => {
  res.json({
    status: 'ok',
    service: 'unfold-api',
    timestamp: new Date().toISOString(),
    version: '1.0.0',
  })
})

// ─── Routes ──────────────────────────────────────────────────────────────────
app.use('/api/auth', authRouter)
app.use('/api/ideas', ideasRouter)
app.use('/api/applications', applicationsRouter)
app.use('/api/projects', projectsRouter)
app.use('/api/users', usersRouter)
app.use('/api/notifications', notificationsRouter)

// 404 handler
app.use((_req, res) => {
  res.status(404).json({ error: 'Route not found' })
})

// Global error handler — must be last
app.use(errorHandler)

// ─── Start Server ─────────────────────────────────────────────────────────────
const PORT = process.env.PORT || 4000

httpServer.listen(PORT, () => {
  console.log(`
╔═══════════════════════════════════════╗
║        Unfold.dev API Server          ║
╠═══════════════════════════════════════╣
║  Port    : ${PORT}                       ║
║  Env     : ${process.env.NODE_ENV || 'development'}              ║
║  Health  : http://localhost:${PORT}/health ║
╚═══════════════════════════════════════╝
  `)
})

export default app
