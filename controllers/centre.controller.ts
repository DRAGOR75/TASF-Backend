import { Response } from 'express'
import { ExtendedRequest, NextFunctionInterface } from '../interfaces'
import { sendSuccessResponse } from '../exceptions'
import { centreService } from '../services'
import { athleteHelper } from '../helpers'
class CentreController {
  async getTopCentres(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await centreService.getTopCentre({
        ...req?.params,
        ...req?.query,
      })
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async trainingAttendanceFilter(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response =
        await athleteHelper.getTrainingAttendanceMonthAndYearFilter()
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getLeagueYearFilter(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await centreService.getLeagueYearFilter()
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getMonthlyTrends(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await centreService.getMonthlyTrends({
        ...req?.params,
        ...req?.query,
      })
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getAwardByCentre(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await centreService.getTotalAwardsByCentres(req?.query)
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getAllCentre(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await centreService.getAllCentre()
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getMonthlyCentre(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await centreService.getMonthlyCentre()
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getTotalAttendanceBySessions(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await centreService.getTotalAttendance(req?.params)
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }
}

export const centreController = new CentreController()
