import { Response } from 'express'
import { ExtendedRequest, NextFunctionInterface } from 'interfaces'
import { z } from 'zod'

/**
 * Error handler middleware
 * @param {Error} err - The error object
 * @param {Object} req - The Express request object
 * @param {Object} res - The Express response object
 * @param {Function} next - The next middleware function
 */
const zodErrorHandler = (
  err,
  req: ExtendedRequest,
  res: Response,
  next: NextFunctionInterface,
) => {
  if (err instanceof z.ZodError) {
    // Handle Zod validation errors
    const formattedErrors = err.errors.map(issue => ({
      path: issue.path.join('.'),
      message: issue.message,
    }))

    return res.status(400).json({
      status: 'error',
      message: 'Validation failed',
      errors: formattedErrors,
    })
  }

  // Handle other types of errors
  res.status(500).json({
    status: 'error',
    message: 'An unexpected error occurred',
  })
}

module.exports = zodErrorHandler
