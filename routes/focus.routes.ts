import { Router } from 'express'
import { authMiddleware } from '../middlewares'
import { athleteController } from '../controllers'
const focusRouter = Router()
focusRouter.post(
  '/athlete/list',
  authMiddleware.verifyToken,
  athleteController.getFocusAthleteList,
)
export { focusRouter }
