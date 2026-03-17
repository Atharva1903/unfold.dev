import { Server, Socket } from 'socket.io'
import { verifyAccessToken } from '../utils/jwt'

export function setupSocketHandlers(io: Server) {
  // Auth middleware for Socket.io
  io.use((socket, next) => {
    const token = socket.handshake.auth?.token
    if (!token) return next(new Error('Authentication required'))
    try {
      const payload = verifyAccessToken(token)
      socket.data.user = payload
      next()
    } catch {
      next(new Error('Invalid token'))
    }
  })

  io.on('connection', (socket: Socket) => {
    const user = socket.data.user
    console.log(`Socket connected: ${user.userId} (${user.role})`)

    socket.join(`user:${user.userId}`)

    socket.on('join:project', (projectId: string) => {
      socket.join(`project:${projectId}`)
      socket.to(`project:${projectId}`).emit('presence:update', {
        userId: user.userId, online: true,
      })
    })

    socket.on('leave:project', (projectId: string) => {
      socket.leave(`project:${projectId}`)
      socket.to(`project:${projectId}`).emit('presence:update', {
        userId: user.userId, online: false,
      })
    })

    socket.on('message:send', (data: { conversationId: string; content: string }) => {
      io.to(`project:${data.conversationId}`).emit('message:new', {
        ...data, senderId: user.userId, sentAt: new Date().toISOString(),
      })
    })

    socket.on('task:move', (data: { taskId: string; status: string; projectId: string }) => {
      socket.to(`project:${data.projectId}`).emit('task:updated', data)
    })

    socket.on('disconnect', () => {
      console.log(`Socket disconnected: ${user.userId}`)
    })
  })
}
