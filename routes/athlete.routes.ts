import { Router } from 'express'
import { authMiddleware } from '../middlewares'
import { athleteController } from '../controllers'
const athleteRouter = Router()
athleteRouter.get('/list', athleteController.getAthleteList)
athleteRouter.get(
  '/top-four',
  authMiddleware.verifyToken,
  athleteController.getTopFourAthletes,
)
athleteRouter.get(
  '/performance-graph',
  authMiddleware.verifyToken,
  athleteController.getPerformanceData,
)
athleteRouter.get(
  '/performance-graph/filters',
  authMiddleware.verifyToken,
  athleteController.performanceGraphFilter,
)
athleteRouter.get(
  '/personal-detail/:athleteId',
  athleteController.getAthletePersonalData,
)
athleteRouter.get(
  '/total-medals/:athleteId',
  athleteController.totalMedalsPerAthlete,
)
athleteRouter.get(
  '/attendance/:athleteId',
  athleteController.totalAttendedSessionsPerAthlete,
)
athleteRouter.get(
  '/monthly-trends/:athleteId',
  athleteController.monthlyTrendsPerAthlete,
)
athleteRouter.get(
  '/weekly-trends/:athleteId',
  athleteController.weeklyTrendsPerAthlete,
)
athleteRouter.get('/leagues/:athleteId', athleteController.athleteLeagues)
athleteRouter.get('/rank/:athleteId', athleteController.athleteRanking)
athleteRouter.get('/process/:athleteId', athleteController.athleteProcess)

athleteRouter.get('/awards/:athleteId', athleteController.awards)

athleteRouter.get(
  '/body-composition/:athleteId',
  athleteController.getBodyCompositionData,
)
athleteRouter.get(
  '/nutrition-comments/:athleteId',
  athleteController.getNutritionistComments,
)
athleteRouter.get(
  '/weekly-competition/list/:id',
  athleteController.getWeeklyAthlete,
)
athleteRouter.get(
  '/monthly-competition/list/:id',
  athleteController.getMonthlyAthlete,
)

athleteRouter.get('/food', athleteController.getFoodSchedule)
export { athleteRouter }
