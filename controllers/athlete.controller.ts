import { sendSuccessResponse } from '../exceptions'
import { Response } from 'express'
import { ExtendedRequest, NextFunctionInterface } from '../interfaces'
import {
  academyService,
  athleteService,
  focusService,
  grassRootService,
} from '../services'

class AthleteController {
  async getAcademyAthleteList(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await academyService.getAcademyList({
        ...req.query,
        ...req.user,
        body: req.body,
      })
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getGrassRootAthleteList(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await grassRootService.getGrassRootList({
        ...req.query,
        ...req.user,
      })
      sendSuccessResponse(res, {
        data: response,
        message: 'Athlete list successfully',
      })
    } catch (error) {
      next(error)
    }
  }

  async getGrassRootCentreList(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await grassRootService.getGrassRootCentre({
        ...req.query,
        ...req.user,
      })
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getFocusAthleteList(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await focusService.getFocusList({
        ...req.query,
        ...req.user,
        body: req.body,
      })
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getFocusAttendanceMOnthAndYearFilter(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await focusService.getMonthFilter()
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getAcademyAttendanceMOnthAndYearFilter(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await academyService.getMonthFilter()
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getTopFourAthletes(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.getTopFourAthleteByMaxWinMedal({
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

  async getPerformanceData(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.getGroupPerformanceGraph(req?.query)
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async performanceGraphFilter(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.performanceGraphFilter({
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

  async getGrassRootTotalAttendanceData(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.grassRootTotalAttendance(
        req?.params,
      )
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getAthletePersonalData(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.athletePersonalDetails(req?.params)
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async totalMedalsPerAthlete(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.athleteTotalMedals({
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

  async totalAttendedSessionsPerAthlete(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.athleteTotalSessions({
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

  async monthlyTrendsPerAthlete(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.athleteMonthlyCompetitionDetails({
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

  async weeklyTrendsPerAthlete(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.athleteWeeklyCompetitionDetails({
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

  async athleteLeagues(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.athleteTotalLeagues({
        ...req.params,
        ...req?.query,
      })
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async athleteRanking(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.athleteRanking({
        ...req.params,
      })
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async athleteProcess(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.athleteProcess({
        ...req.params,
        ...req?.query,
      })
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async athleteMonthlyProcess(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.athleteMonthlyProcess({
        ...req.params,
        ...req?.query,
      })
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async getAthleteList(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.athleteList(req?.query)
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async awards(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.awards({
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

  async getWeeklyAthlete(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.weeklyAthleteList({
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

  async getMonthlyAthlete(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.monthlyAthleteList({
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

  async getFoodSchedule(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.getFoodSchedule()
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }

  async monthlyFilter(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.monthlyFilter({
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
  async categoriesFilter(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.categoriesFilter({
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

  async getNutritionistComments(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.nutritionistComments({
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

  async getBodyCompositionData(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.bodyComposition({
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

  async getMonthlyMonthAndYearFilter(
    req: ExtendedRequest,
    res: Response,
    next: NextFunctionInterface,
  ) {
    try {
      const response = await athleteService.monthlyMonthAndYear()
      sendSuccessResponse(res, {
        data: response,
      })
    } catch (error) {
      next(error)
    }
  }
}

export const athleteController = new AthleteController()
