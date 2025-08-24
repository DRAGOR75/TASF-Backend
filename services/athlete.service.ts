import { convertKeysToCamelCase } from '../utils'
import { athleteHelper, centreHelper, weeklyHelper } from '../helpers'

class AthleteService {
  async getTopFourAthleteByMaxWinMedal(query) {
    if (query?.year) {
      const athleteDetails = await athleteHelper.getTopFourAthleteByMaxMedal(
        query?.year,
        query?.group,
      )
      return convertKeysToCamelCase(athleteDetails)
    } else throw { message: "add query 'year'." }
  }

  async getGroupPerformanceGraph(query) {
    if (query?.group && query?.year && query?.ifsc && query?.national) {
      const graphDetails = await athleteHelper.athleteOverAllPerformance(
        query.group,
        query.year,
        query,
      )
      return convertKeysToCamelCase(graphDetails)
    } else {
      throw {
        message: 'add filter of "group" and "year" and "national" and "ifsc"',
      }
    }
  }

  async performanceGraphFilter(query) {
    const graphFilterDetails = await athleteHelper.performanceGraphFilter(query)
    return graphFilterDetails
  }

  async grassRootTotalAttendance(query) {
    if (query?.month && query?.year) {
      const graphDetails =
        await athleteHelper.getGrassRootTotalAttendanceByMonth(
          query.month,
          query.year,
        )
      return convertKeysToCamelCase(graphDetails)
    } else {
      throw { message: 'add filter of "month".' }
    }
  }

  async athletePersonalDetails(query) {
    if (query?.athleteId) {
      const athleteDetails = await athleteHelper.getAthletePersonalDetails(
        query?.athleteId,
      )
      return athleteDetails
    } else throw { message: 'Please provide athlete id' }
  }

  async athleteMonthlyCompetitionDetails(query) {
    if (query?.athleteId) {
      if (query?.month && query?.year) {
        const monthlyDetails =
          await athleteHelper.athleteMonthlyCompetitionDetailsByYear(
            query?.athleteId,
            query?.month,
            query?.year,
          )
        return monthlyDetails
      } else throw { message: 'Please provide query like "month" and "year". ' }
    } else throw { message: 'Please provide athlete id' }
  }

  async athleteWeeklyCompetitionDetails(query) {
    if (query?.athleteId) {
      if (query?.year) {
        const weeklyDetails =
          await athleteHelper.athleteWeeklyCompetitionDetailsByYear(
            query?.athleteId,
            query?.year,
          )
        return weeklyDetails
      } else throw { message: 'Please provide query like "year". ' }
    } else throw { message: 'Please provide athlete id' }
  }

  async athleteTotalMedals(query) {
    if (query?.athleteId) {
      if (query?.year) {
        const athleteDetails = await athleteHelper.getTotalMedalsByAthlete(
          query?.athleteId,
          query?.year,
        )
        const goldWinLeagueDetails =
          await athleteHelper.athleteLeaguesGoldByAthlete(
            query?.athleteId,
            query?.year,
          )
        const silverWinLeagueDetails =
          await athleteHelper.athleteLeaguesSilverByAthlete(
            query?.athleteId,
            query?.year,
          )
        const bronzeWinLeagueDetails =
          await athleteHelper.athleteLeaguesBronzeByAthlete(
            query?.athleteId,
            query?.year,
          )
        return {
          totalMedals: athleteDetails,
          gold: goldWinLeagueDetails,
          silver: silverWinLeagueDetails,
          bronze: bronzeWinLeagueDetails,
        }
      } else throw { message: 'Please add query "year"' }
    } else throw { message: 'Please provide athlete id' }
  }

  async athleteTotalLeagues(query) {
    if (query?.athleteId) {
      if (query?.year) {
        const athleteLeagueDetails = await athleteHelper.athleteLeagueDetails(
          query?.athleteId,
          query?.year,
        )
        return athleteLeagueDetails
      } else throw { message: 'Please add query "year"' }
    } else throw { message: 'Please provide athlete id ' }
  }

  async athleteTotalSessions(query) {
    if (query?.athleteId) {
      if (query?.session === 'academy-climbing') {
        const academyClimbingDetails =
          await centreHelper.getAcademyClimbingTotalAttendanceByAthlete(
            query?.athleteId,
            query?.year,
          )
        return academyClimbingDetails
      } else if (query?.session === 'massage') {
        const massageDetails =
          await centreHelper.getMassageTotalAttendanceByAthlete(
            query?.athleteId,
            query?.year,
          )
        return massageDetails
      } else if (query?.session === 'physio') {
        const physioDetails =
          await centreHelper.getPhysioTotalAttendanceByAthlete(
            query?.athleteId,
            query?.year,
          )
        return physioDetails
      } else if (query?.session === 's-and-c') {
        const sAndCDetails =
          await centreHelper.getSAndCTotalAttendanceByAthlete(
            query?.athleteId,
            query?.year,
          )
        return sAndCDetails
      }
      throw {
        message:
          'Please add query "session" like "academy-climbing" or "massage" or "physio" or "s-and-c".',
      }
    } else throw { message: 'Please provide athlete id' }
  }

  async athleteRanking(query) {
    if (query?.athleteId) {
      const rankByCentre = await athleteHelper.athleteRankInCentre(
        query?.athleteId,
      )
      const rankByGroup = await athleteHelper.athleteRankInGroup(
        query?.athleteId,
      )
      const rankByWeekly = await athleteHelper.athleteRankInWeeklyCompetition(
        query?.athleteId,
      )
      return {
        category: rankByGroup,
        centre: rankByCentre,
        weekly: rankByWeekly,
      }
    } else throw { message: 'add athlete Id after api route ' }
  }

  async athleteProcess(query) {
    if (query?.athleteId) {
      if (query?.graphType === 'month') {
        const process = await weeklyHelper.weeklyGrowthPerMonthOfAthlete(
          query?.athleteId,
          query?.year,
        )
        return process
      } else if (query?.graphType === 'year') {
        const process = await weeklyHelper.weeklyGrowthPerYearOfAthlete(
          query?.athleteId,
        )
        return process
      } else {
        throw { message: 'add query "GraphType" like "month" or "year"' }
      }
    } else throw { message: 'add athlete Id after api route ' }
  }

  async athleteMonthlyProcess(query) {
    if (query?.athleteId) {
      const details = await athleteHelper.monthlyGrowthPerYear(
        query?.athleteId,
        query?.year,
      )
      return details.map(val => ({
        ...val,
        leadHold: Number(val?.leadHold),
        boulderingCalc: Number(val?.boulderingCalc),
      }))
    } else throw { message: 'add athlete Id after api route ' }
  }

  async athleteList(query) {
    const list = await athleteHelper.athleteList(query?.group)
    return list
  }

  async awards(query) {
    if (query?.athleteId && query?.year) {
      const leagueDetails = await athleteHelper.getTotalAwardsByAthleteId(
        query?.athleteId,
        query?.year,
      )
      return leagueDetails
    } else throw { message: 'athleteId or league name or year missing ' }
  }

  async weeklyAthleteList(query) {
    const list = await weeklyHelper.weeklyAthleteList(query?.id, query?.year)
    return list
  }

  async monthlyAthleteList(query) {
    const list = await weeklyHelper.monthlyAthleteList(query?.id, query?.year)
    return list
  }

  async getFoodSchedule() {
    const list = await athleteHelper.getFoodSchedule()
    return list
  }

  async monthlyFilter(query) {
    if (query?.group) {
      const monthFilter = await athleteHelper.getAthleteMonthAndYearForMonthly(
        query?.group,
      )
      const centreFilter = await athleteHelper.getAthleteCentreForMonthly(
        query?.group,
      )
      return {
        month: [...new Set(monthFilter.rows.map(val => val?.month))],
        year: [...new Set(monthFilter.rows.map(val => val?.year))],
        centre: centreFilter.rows.map(val => val.centre),
      }
    } else throw { message: "add query 'group'" }
  }

  async categoriesFilter(query) {
    if (query?.group && query?.categoryType) {
      const categoryFilter = await athleteHelper.getAthleteCategory(query)
      return categoryFilter.rows.map(val => val.category)
    } else
      throw {
        message:
          "add query 'group' of like 'focus-group' or 'grassroot' or 'academy' or 'all', 'categoryType' like 'ifsc' or 'national'.",
      }
  }

  async nutritionistComments(query) {
    if (query?.athleteId) {
      const details = await athleteHelper.nutritionistComments(query?.athleteId)
      return details
    } else throw { message: "add query 'athleteId' " }
  }

  async bodyComposition(query) {
    if (query?.athleteId) {
      const details = await athleteHelper.bodyComposition(query?.athleteId)
      return details
    } else throw { message: "add query 'athleteId' " }
  }

  async monthlyMonthAndYear() {
    const filter = await athleteHelper.monthlyMonthAndYear()
    return filter
  }
}

export const athleteService = new AthleteService()
