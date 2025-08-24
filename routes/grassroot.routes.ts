import { Router } from 'express'
import { authMiddleware } from '../middlewares'
import { athleteController } from '../controllers'
const grassRootRouter = Router()
grassRootRouter.get(
  '/athlete/list',
  authMiddleware.verifyToken,
  athleteController.getGrassRootAthleteList,
)
grassRootRouter.get(
  '/centre/list',
  authMiddleware.verifyToken,
  athleteController.getGrassRootCentreList,
)
grassRootRouter.get(
  '/centre/attendance/:month/:year',
  authMiddleware.verifyToken,
  athleteController.getGrassRootTotalAttendanceData,
)
export { grassRootRouter }
