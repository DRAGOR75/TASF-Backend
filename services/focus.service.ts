import { athleteHelper } from '../helpers'

class FocusService {
  getMonthFilter() {
    return athleteHelper.getMOnthAndYearFilterFocusAthletesAttendanceList()
  }

  async getFocusList(req: any) {
    const { items, page } = await req
    const centreFilter =
      req?.listType === 'personal-details'
        ? (
            await athleteHelper.getAthleteCentreForPersonalDetails(
              'focus-group',
            )
          ).rows.map(val => val.centre)
        : (
            await athleteHelper.getAthleteCentreForMonthly('focus-group')
          ).rows.map(val => val.centre)
    const offset = (Number(page) - 1) * Number(items)

    if (req?.listType && req?.listType === 'attendance') {
      if (req?.month && req?.year) {
        const monthAndYearFilter =
          await athleteHelper.getMOnthAndYearFilterFocusAthletesAttendanceList()
        const athleteAttendanceDetails =
          await athleteHelper.getFocusAthletesAttendanceList(
            items,
            offset,
            req?.month,
            req?.year,
            'focus-group',
            { ...req },
            req?.body,
          )
        return {
          athleteAttendanceDetails,
          filter: {
            month: monthAndYearFilter?.month,
            year: monthAndYearFilter?.year,
          },
        }
      } else throw { message: "add query 'month' & 'year'" }
    } else if (req?.listType && req?.listType === 'personal-details') {
      const personalDetails = await athleteHelper.getAthletePersonalList(
        { ...req },
        items,
        'focus-group',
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
            'focus-group',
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
    } else if (req?.listType && req?.listType === 'weekly-competition') {
      if (req?.week) {
        const athleteDetails =
          await athleteHelper.getAthletesWithWeeklyCompetitionList(
            items,
            offset,
            { ...req },
            'focus-group',
            req?.body,
          )
        return {
          athleteDetails,
          filter: {
            centre: centreFilter,
          },
        }
      } else {
        throw { message: 'add query "week" in "yyyy-mm-dd".' }
      }
    } else
      throw {
        message:
          'Add query "listType" like "attendance" or "personal-details" or "monthly-competition" or "weekly-competition"',
      }
  }
}

export const focusService = new FocusService()
