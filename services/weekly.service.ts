import { convertKeysToCamelCase } from '../utils'
import { weeklyHelper } from '../helpers'

class WeeklyService {
  async getWeeklyTrends(req: any) {
    const details = await weeklyHelper.weeklyTrendByGroup(req?.group, req?.year)
    return convertKeysToCamelCase(details)
  }

  async getWeeklyTrendsByCentre(req: any) {
    const details = await weeklyHelper.weeklyTrendByCentre(req?.centre)
    return details
  }

  async getWeeklyMonthsAndYears() {
    const months = await weeklyHelper.getMonthFilter()
    const years = await weeklyHelper.getYearFilter()

    return { months, years }
  }

  async getAllCentres() {
    return await weeklyHelper.weekCentre()
  }
  async getWeeklyRadar(req: any) {
    if (
      req?.query?.radarType === 'weekly' &&
      req?.query?.year &&
      req?.query?.month
    ) {
      if (req.body?.centres) {
        const radarData = await weeklyHelper.WeeklyRadarByWeek(
          req.body.centres,
          req?.query?.year,
          req?.query?.month,
        )
        return radarData
      } else {
        throw { message: 'Please provide centres' }
      }
    } else if (req?.query?.radarType === 'monthly' && req?.query?.year) {
      if (req.body?.centres) {
        const radarData = await weeklyHelper.WeeklyRadarByMonth(
          req.body.centres,
          req?.query?.year,
        )
        return radarData
      } else {
        throw { message: 'Please provide centres' }
      }
    } else {
      throw {
        message:
          'Please provide  a valid "radarType" like "weekly" or "monthly", "year" & "month" ',
      }
    }
  }
}

export const weeklyService = new WeeklyService()
