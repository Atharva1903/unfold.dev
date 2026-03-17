import Redis from 'ioredis'

let redisClient: Redis | null = null

export function getRedisClient(): Redis {
  if (!redisClient) {
    redisClient = new Redis(process.env.REDIS_URL || 'redis://localhost:6379', {
      maxRetriesPerRequest: 3,
      lazyConnect: true,
    })

    redisClient.on('connect', () => console.log('Redis connected'))
    redisClient.on('error', (err) => console.error('Redis error:', err))
  }
  return redisClient
}

export default getRedisClient
