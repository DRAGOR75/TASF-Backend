import { leagueHelper } from '../helpers'

class LeagueService {
  async getLeagueList(query) {
    if (query?.year) {
      const leagueList = await leagueHelper.getLeagueNames(
        query?.year,
        query?.athleteId,
      )
      return leagueList
    } else throw { message: "add query 'year'" }
  }
  async getLeagueYears(query) {
    const leagueList = await leagueHelper.getLeagueYear(query?.athleteId)
    return leagueList
  }
}
export const leagueService = new LeagueService()
