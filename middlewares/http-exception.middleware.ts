import { NextFunctionInterface } from '../interfaces'
import { HttpException } from '../exceptions'
import { sendErrorResponse } from '../utils'
import { Request, Response } from 'express'

export function HandleHttpException(
  error: HttpException,
  req: Request,
  res: Response,
  next: NextFunctionInterface,
) {
  if (!(error instanceof HttpException)) {
    next(error)
    return
  }
  const message = error.message.message || error.message
  return sendErrorResponse(res, { message }, error.getStatus())
}
