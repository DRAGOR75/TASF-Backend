import { Response } from 'express'
import { ExtendedRequest, NextFunctionInterface } from '../interfaces'
import { sendSuccessResponse } from '../exceptions'
import { weeklyService } from '../services'

class WeeklyController {
  async getWeeklyTrends(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await weeklyService.getWeeklyTrends(req?.query)
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getWeeklyMonthAndYearFilter(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await weeklyService.getWeeklyMonthsAndYears()
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getWeeklyTrendsByCentre(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await weeklyService.getWeeklyTrendsByCentre(req?.params)
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getWeeklyCentres(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await weeklyService.getAllCentres()
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }
  async getWeeklyRadarByCentre(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await weeklyService.getWeeklyRadar(req)
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }
}

export const weeklyController = new WeeklyController()
