import { Router } from 'express'
import { authMiddleware } from '../middlewares'
import { leaderBoardController } from '../controllers'
const leaderBoardRouter = Router()
leaderBoardRouter.get(
  '/top-three-athlete',
  authMiddleware.verifyToken,
  leaderBoardController.getLeaderboardTop3Athlete,
)
leaderBoardRouter.get(
  '/list',
  authMiddleware.verifyToken,
  leaderBoardController.getLeaderBoardList,
)
leaderBoardRouter.get(
  '/week-filter',
  authMiddleware.verifyToken,
  leaderBoardController.getWeekFilter,
)
export { leaderBoardRouter }
