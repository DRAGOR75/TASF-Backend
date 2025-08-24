import { Router } from 'express'
import { authMiddleware } from '../middlewares'
import { centreController } from '../controllers'
const centreRouter = Router()
centreRouter.get(
  '/top-ten',
  authMiddleware.verifyToken,
  centreController.getTopCentres,
)
centreRouter.get(
  '/number-of-awards',
  authMiddleware.verifyToken,
  centreController.getAwardByCentre,
)
centreRouter.get(
  '/all-centre',
  authMiddleware.verifyToken,
  centreController.getAllCentre,
)
centreRouter.get(
  '/monthly-trends',
  authMiddleware.verifyToken,
  centreController.getMonthlyTrends,
)
centreRouter.get(
  '/total-attendance/:session',
  authMiddleware.verifyToken,
  centreController.getTotalAttendanceBySessions,
)

export { centreRouter }
