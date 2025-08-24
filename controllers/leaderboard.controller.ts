import { Response } from 'express'
import { ExtendedRequest, NextFunctionInterface } from '../interfaces'
import { sendSuccessResponse } from '../exceptions'
import { leaderBoardService } from '../services'

class LeaderBoardController {
  async getLeaderboardTop3Athlete(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await leaderBoardService.getLeaderBoardTop3Athlete(
        req.query,
      )
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getWeekFilter(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await leaderBoardService.getWeekFilter()
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }
  async getLeaderBoardList(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await leaderBoardService.getLeaderBoardList({
        ...req.query,
        ...req?.params,
      })
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }
}
export const leaderBoardController = new LeaderBoardController()
