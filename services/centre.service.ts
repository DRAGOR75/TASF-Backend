import { athleteHelper, centreHelper } from '../helpers'

class CentreService {
  async getTopCentre(req) {
    if (!req?.year) {
      throw { message: 'please add query "year".' }
    }
    const centreDetails = await centreHelper.getTopCentre(req?.year)
    return centreDetails
  }
  async getTotalAwardsByCentres(query) {
    if (query?.centre && query.year) {
      const awardDetails = await centreHelper.getTotalAwardsByCentres(
        query.centre,
        query.year,
      )
      return awardDetails
    } else {
      throw { message: 'please add query "centre" & "year". ' }
    }
  }

  async getMonthlyTrends(query) {
    if (query?.centre) {
      const monthlyData = await centreHelper.monthlyTrends(
        query?.compType,
        query?.centre,
        query?.year,
        query?.ifsc,
        query?.national,
      )
      return monthlyData
    } else throw { message: "add query called 'centre'" }
  }

  async getAllCentre() {
    const centres = await centreHelper.getAllCentre()
    return { centre: centres.map(val => val?.centre) }
  }

  async getMonthlyCentre() {
    const centres = await centreHelper.getMonthlyCentre()
    return { centre: centres }
  }

  async getLeagueYearFilter() {
    const leagueYear = await athleteHelper.getLeagueYearFilter()
    return leagueYear
  }

  async getTotalAttendance(query) {
    if (query?.session === 'academy-climbing') {
      const attendanceDetails =
        await centreHelper.getTotalAttendanceByAcademyClimbingSession()
      return attendanceDetails
    } else if (query?.session === 'massage') {
      const attendanceDetails =
        await centreHelper.getTotalAttendanceByMassageSession()
      return attendanceDetails
    } else if (query?.session === 'physio') {
      const attendanceDetails =
        await centreHelper.getTotalAttendanceByPhysioSession()
      return attendanceDetails
    } else if (query?.session === 's-and-c') {
      const attendanceDetails =
        await centreHelper.getTotalAttendanceBySAndCSession()
      return attendanceDetails
    } else
      throw {
        message:
          'add session type like "academy-climbing" or "massage" or "physio" or "s-and-c".',
      }
  }
}

export const centreService = new CentreService()
