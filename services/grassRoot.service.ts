import { athleteHelper } from '../helpers'

class GrassRootService {
  async getGrassRootList(req: any) {
    const { items, page } = await req
    const centreFilter =
      req?.listType === 'personal-details'
        ? (
            await athleteHelper.getAthleteCentreForPersonalDetails('grassroot')
          ).rows.map(val => val.centre)
        : req?.listType === 'weekly-competition'
          ? (
              await athleteHelper.getAthleteCentreForWeekly('grassroot')
            ).rows.map(val => val.centre)
          : (
              await athleteHelper.getAthleteCentreForMonthly('grassroot')
            ).rows.map(val => val.centre)

    const offset = (Number(page) - 1) * Number(items)

    if (req?.listType && req?.listType === 'weekly-competition') {
      if (req?.month && req?.year) {
        const athleteDetails =
          await athleteHelper.getAthletesWithWeeklyCompetitionList(
            items,
            offset,
            { ...req },
            'grassroot',
            req?.body,
          )
        return {
          athleteDetails,
          filter: {
            centre: centreFilter,
          },
        }
      } else {
        throw { message: 'add query "month" and "year".' }
      }
    } else if (req?.listType && req?.listType === 'personal-details') {
      const personalDetails = await athleteHelper.getAthletePersonalList(
        { ...req },
        items,
        'grassroot',
        offset,
        req?.body,
      )
      return {
        personalDetails,
        filter: {
          centre: centreFilter,
        },
      }
    } else if (req?.listType && req?.listType === 'monthly-competition') {
      if (req?.month && req?.year) {
        const athleteDetails =
          await athleteHelper.getAthletesWithMonthlyCompetitionList(
            items,
            offset,
            { ...req },
            'grassroot',
            req?.body,
          )
        return {
          athleteDetails: athleteDetails,
          filter: {
            centre: centreFilter,
          },
        }
      } else throw { message: 'add query "month" and "year"' }
    } else
      throw {
        message:
          'Add query "listType" like "weekly-competition" or  "monthly-competition" or "personal-details".',
      }
  }

  async getGrassRootCentre(req: any) {
    const offset = (Number(req?.page) - 1) * Number(req.items)
    const centreDetails = await athleteHelper.getCentreDetails(
      Number(req.items),
      Number(offset),
      'grassroot',
      req,
    )
    return centreDetails
  }
}
export const grassRootService = new GrassRootService()
