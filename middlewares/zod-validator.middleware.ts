import { Response } from 'express'
import { ExtendedRequest, NextFunctionInterface } from 'interfaces'
import { z } from 'zod'

/**
 * Validation handler middleware
 * @param {z.ZodSchema} schema - The Zod schema to validate against
 * @returns Function Middleware function for validation
 */
const zodValidationHandler =
  (schema: z.ZodSchema) =>
  (req?: ExtendedRequest, res?: Response, next?: NextFunctionInterface) => {
    try {
      // Handle JSON body data
      if (req.is('application/json')) {
        schema.parse(req.body)
      }
      // Handle form data
      else if (req.is('multipart/form-data')) {
        const parsedData = schema.parse({
          ...req.body,
        })
        req.body = parsedData
      } else {
        throw new Error('Unsupported content type')
      }
      next()
    } catch (err) {
      next(err) // Pass the error to the error handler middleware
    }
  }

export { zodValidationHandler }
