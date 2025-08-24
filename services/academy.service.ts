import { athleteHelper } from '../helpers'

class AcademyService {
  async getMonthFilter() {
    const filter = await athleteHelper.getAcademyAttendanceMOnthFilterList()
    return filter
  }

  async getAcademyList(req: any) {
    const { items, page } = await req

    const centreFilter =
      req?.listType === 'personal-details'
        ? (
            await athleteHelper.getAthleteCentreForPersonalDetails('academy')
          ).rows.map(val => val.centre)
        : (await athleteHelper.getAthleteCentreForMonthly('academy')).rows.map(
            val => val.centre,
          )
    const offset = (Number(page) - 1) * Number(items)

    if (req?.listType && req?.listType === 'attendance') {
      const athleteAttendanceDetails =
        await athleteHelper.getAthletesAttendanceList(
          items,
          offset,
          req?.month,
          req?.year,
          'academy',
          { ...req },
          req?.body,
        )
      return athleteAttendanceDetails
    } else if (req?.listType && req?.listType === 'personal-details') {
      const personalDetails = await athleteHelper.getAthletePersonalList(
        { ...req },
        items,
        'academy',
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
            'academy',
            req?.body,
          )
        const monthFilter =
          await athleteHelper.monthAndYearFilterForMonthlyCompetition()
        return {
          athleteDetails: athleteDetails,
          filter: {
            centre: centreFilter,
            monthFilter,
          },
        }
      } else throw { message: 'add query "month" and "year"' }
    } else
      throw {
        message:
          'Add query "listType" like "attendance" or "personal-details" or "monthly-competition"',
      }
  }
}

export const academyService = new AcademyService()
