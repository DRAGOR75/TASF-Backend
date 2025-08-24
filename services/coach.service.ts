import { convertKeysToCamelCase } from '../utils'
import { coachHelper } from '../helpers'

class CoachService {
  async getTop4Coaches(query) {
    if (query?.year) {
      const coachesDetails = await coachHelper.getTop4CoachByMaxMedal(
        query?.year,
      )
      return convertKeysToCamelCase(coachesDetails)
    } else throw { message: "add query 'year'." }
  }
}

export const coachService = new CoachService()
