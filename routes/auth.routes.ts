import { authController } from '../controllers'
import { Router } from 'express'
import { loginSchema, resetPasswordSchema, signupSchema } from '../validators'
import { zodValidationHandler, authMiddleware } from '../middlewares'
const authRouter = Router()
authRouter.post(
  '/login',
  zodValidationHandler(loginSchema),
  authController.login,
)
authRouter.post(
  '/reset-password',
  authMiddleware.verifyToken,
  zodValidationHandler(resetPasswordSchema),
  authController.resetUserNameAndPassword,
)
export { authRouter }
