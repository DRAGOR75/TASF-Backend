import { Router } from 'express'
import { authMiddleware } from '../middlewares'
import { coachController } from '../controllers'
const coachRouter = Router()
coachRouter.get(
  '/top-four',
  authMiddleware.verifyToken,
  coachController.getTopCoachByMedal,
)
export { coachRouter }
