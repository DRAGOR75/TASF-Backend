import { Response } from 'express'
import { ExtendedRequest, NextFunctionInterface } from '../interfaces'
import { leagueService } from '../services'
import { sendSuccessResponse } from '../exceptions'

class LeagueController {
  async getAwardList(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await leagueService.getLeagueList({
        ...req?.query,
        ...req?.params,
      })
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getLeagueYears(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await leagueService.getLeagueYears({
        ...req?.query,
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
export const leagueController = new LeagueController()
