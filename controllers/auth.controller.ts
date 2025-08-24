import { AUTH_CONFIG } from '../config'
import { authService } from '../services'
import { Response } from 'express'
import { ExtendedRequest } from '../interfaces'
import { sendSuccessResponse } from '../exceptions'
class AuthController {
  async login(req: ExtendedRequest, res: Response, next) {
    try {
      const loggedUser = await authService.userLoginService(req)
      sendSuccessResponse(res, { data: loggedUser })
    } catch (error) {
      console.log('ERROR: ', error)
      next(error)
    }
  }

  async resetUserNameAndPassword(req: ExtendedRequest, res: Response, next) {
    try {
      const response = await authService.resetUserAndPassword({
        ...req.body,
        ...req.user,
      })
      sendSuccessResponse(res, {
        data: response,
        message: 'Password reset successfully',
      })
    } catch (error) {
      console.log('ERROR: ', error)
      next(error)
    }
  }
}

export const authController = new AuthController()
