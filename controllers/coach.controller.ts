import { sendSuccessResponse } from '../exceptions'
import { Response } from 'express'
import { ExtendedRequest, NextFunctionInterface } from '../interfaces'
import { coachService } from '../services'

class CoachController {
  async getTopCoachByMedal(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await coachService.getTop4Coaches({
        ...req?.params,
        ...req.query,
      })
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }
}

export const coachController = new CoachController()
