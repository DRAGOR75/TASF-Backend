import { Router } from 'express'
import { authMiddleware } from '../middlewares'
import { weeklyController } from '../controllers'
const weeklyRouter = Router()
weeklyRouter.get(
  '/trends',
  authMiddleware.verifyToken,
  weeklyController.getWeeklyTrends,
)

weeklyRouter.post(
  '/radar',
  authMiddleware.verifyToken,
  weeklyController.getWeeklyRadarByCentre,
)

weeklyRouter.get(
  '/centre',
  authMiddleware.verifyToken,
  weeklyController.getWeeklyCentres,
)
weeklyRouter.get(
  '/trends-by-centre/:centre',
  authMiddleware.verifyToken,
  weeklyController.getWeeklyTrendsByCentre,
)

export { weeklyRouter }
