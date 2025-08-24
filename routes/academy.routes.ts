import { Router } from 'express'
import { authMiddleware } from '../middlewares'
import { athleteController } from '../controllers'
const academyRouter = Router()
academyRouter.post(
  '/athlete/list',
  authMiddleware.verifyToken,
  athleteController.getAcademyAthleteList,
)
academyRouter.get(
  '/monthly-process/:athleteId',
  athleteController.athleteMonthlyProcess,
)

export { academyRouter }
