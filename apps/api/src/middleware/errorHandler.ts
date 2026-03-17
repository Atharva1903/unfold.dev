import { Request, Response, NextFunction } from 'express'

export class AppError extends Error {
  constructor(
    public message: string,
    public statusCode: number = 500,
    public code?: string
  ) {
    super(message)
    this.name = 'AppError'
  }
}

export function errorHandler(
  err: Error,
  _req: Request,
  res: Response,
  _next: NextFunction
) {
  // Known application error
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({
      error: err.message,
      code: err.code,
    })
  }

  // Prisma unique constraint violation
  if (err.message?.includes('Unique constraint failed')) {
    return res.status(409).json({
      error: 'This record already exists',
      code: 'DUPLICATE_RECORD',
    })
  }

  // Prisma record not found
  if (err.message?.includes('Record to update not found') ||
      err.message?.includes('No record found')) {
    return res.status(404).json({
      error: 'Resource not found',
      code: 'NOT_FOUND',
    })
  }

  // Unknown error — log it in development
  if (process.env.NODE_ENV === 'development') {
    console.error('Unhandled error:', err)
  }

  res.status(500).json({
    error: 'Internal server error',
    code: 'INTERNAL_ERROR',
    ...(process.env.NODE_ENV === 'development' && { detail: err.message }),
  })
}
