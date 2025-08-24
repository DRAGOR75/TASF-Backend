import { convertKeysToCamelCase } from '../utils'
import { athleteHelper, weeklyHelper } from '../helpers'

class LeaderBoardService {
  async getLeaderBoardTop3Athlete(req: any) {
    const compType = await req?.competitionType

    if (compType === 'weekly') {
      const details = await weeklyHelper.weeklyTop3Athlete(
        req?.week,
        req?.ifsc,
        req?.group,
      )
      return convertKeysToCamelCase(details)
    } else if (compType === 'monthly') {
      if (req?.month && req?.ifsc && req?.group && req?.year) {
        const details = await weeklyHelper.MonthlyTop3Athlete(
          req?.month,
          req?.ifsc,
          req?.group,
          req?.year,
        )
        return details
      } else
        throw {
          message: "add query like 'month' and 'ifsc' and 'group' and 'year'",
        }
    } else {
      throw {
        message:
          'Please add query type "competitionType" is "weekly" or "monthly"',
      }
    }
  }

  async getLeaderBoardList(req: any) {
    const { items, page }: any = await req

    const offset = (Number(page) - 1) * Number(items)
    if (req?.competitionType === 'weekly') {
      const details = await weeklyHelper.weeklyAthleteRankList(
        req?.week,
        items,
        offset,
        req?.search,
        req?.ifsc,
        req?.national,
        req?.gender,
      )
      return convertKeysToCamelCase(details)
    } else if (req?.competitionType === 'monthly') {
      const details = await athleteHelper.monthlyAthleteRankList(
        req?.month,
        req?.year,
        items,
        offset,
        req?.search,
        req?.ifsc,
        req?.national,
        req?.gender,
      )
      return details
    } else {
      throw {
        message:
          'Please add query type "competitionType" is "weekly" or "monthly"',
      }
    }
  }

  async getWeekFilter() {
    const filter = await weeklyHelper.getWeekFilter()
    return filter
  }
}

export const leaderBoardService = new LeaderBoardService()
