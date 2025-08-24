import {
  cleanLeadHoldData,
  convertKeysToCamelCase,
  convertSerialToDate,
  convertTimeFormat,
  convertTolowercase,
  convertYYYYMMDDtoDDMMYYYY,
  replaceInvalidBolderingValues,
} from '../utils'
import { db, pgClient } from '../database'
import {
  athleteCentre,
  athletesPersonalInfo,
  bloodReport,
  bodyComposition,
  categories,
  centreSchedule,
  coach,
  food,
  injuryReport,
  uploadExcel,
} from '../database/postgres/models'
import XLSX from 'xlsx'
import { eq, notInArray, sql } from 'drizzle-orm'
import { authHelper } from './auth.helper'
import { SERVER_CONFIG } from '../config'
class UploadHelper {
  convertTableToJSON(
    sheets: { [x: string]: XLSX.WorkSheet },
    sheetName: string | any,
  ) {
    const sheet = XLSX.utils.sheet_to_json(sheets[sheetName], {
      header: 1,
      defval: '',
      blankrows: false,
    })

    return sheet
  }

  async addCategoriesFromTable(categoriesArr: any[]) {
    try {
      const updatedArr = categoriesArr.map(item => {
        // Check if age contains '>' or '<'
        if (item.age.includes('>')) {
          return {
            ...item,
            age: String(Number(item.age.replace('>', '')) + 1),
          }
        } else if (item.age.includes('<')) {
          return {
            ...item,
            age: String(Number(item.age.replace('<', '')) - 1),
          }
        }
        return item
      })
      await db.delete(categories)
      return db.insert(categories).values(updatedArr).returning()
    } catch (error) {
      console.log(error)
    }
  }

  async addAthleteCentreFromTable(athleteCentreArr: any) {
    return db
      .insert(athleteCentre)
      .values(
        athleteCentreArr.map((centre: any) => ({ centre: centre })) as any,
      )
      .onConflictDoNothing({
        target: [athleteCentre.centre],
      })
      .returning()
  }

  async addCoachDetailsFromTable(coachArr: any[]) {
    const allCoaches = [...new Set([coachArr].flat())]
    const valueString = allCoaches.map((val: any) => `('${val}')`).join(',')
    const query = `INSERT INTO coach (coach_name) VALUES ${valueString} ON CONFLICT (coach_name) DO NOTHING;`
    return pgClient.query(query)
  }

  async getAllCentre() {
    return db.select().from(athleteCentre)
  }

  async addCentreScheduleFromTable(scheduleArr: any, centres: any[]) {
    const scheduleWithCentreId = scheduleArr.map(
      (schedule: { centre: string; day: any; time: any; schedule: any }) => {
        const centreId = centres.find(val => val.centre === schedule.centre)?.id
        return {
          centreId: Number(centreId),
          day: schedule.day,
          time: schedule.time,
          schedule: schedule.schedule,
        }
      },
    )
    await db.delete(centreSchedule)
    return db.insert(centreSchedule).values(scheduleWithCentreId).returning()
  }

  async getAllCoaches() {
    return db.select().from(coach)
  }

  async addAthleteDetails(athleteArr: any[], coaches: any[], centres: any[]) {
    const athleteDetailsArr = await convertKeysToCamelCase(
      athleteArr.map((athlete: any) => {
        return {
          ...athlete,
          coach:
            athlete?.coach
              ?.map(
                (coach: any) =>
                  coaches.find((val: { coach: any }) => val?.coach === coach)
                    ?.id,
              )
              .filter(val => val !== 'undefined') || [],
          centre:
            centres.find(
              (val: { centre: any }) =>
                convertTolowercase(val?.centre) ===
                convertTolowercase(athlete?.centre),
            )?.id || 0,
          dateOfBirth: convertSerialToDate(athlete?.date_of_birth),
          dateOfIssue: convertSerialToDate(athlete?.date_of_issue),
          validTill: convertSerialToDate(athlete?.valid_till),
          contactNo: athlete.contact_no,
        }
      }),
    )

    const valueString = await athleteDetailsArr
      .map(
        val =>
          `(${String(val?.slNo)},'${String(val?.athleteName).replaceAll("'", '&apos;') || ''}','${String(val?.gender).replaceAll("'", '&apos;') || ''}',TO_DATE('${val?.dateOfBirth}','DD/MM/YYYY'),${val?.centre || 0},'${String(val?.group).replaceAll("'", '&apos;') || ''}','${JSON.stringify(val?.coach || [])}','${val?.fatherName ? String(val?.fatherName).replaceAll("'", '&apos;') : ''}','${val?.motherName ? String(val?.motherName).replaceAll("'", '&apos;') : ''}','${val?.bloodGroup || ''}','${val?.mrNos ? String(val?.mrNos).replaceAll("'", '&apos;') : ''}','${val?.schoolName ? String(val?.schoolName).replaceAll("'", '&apos;') : ''}','${val?.class ? String(val?.class).replaceAll("'", '&apos;') : ''}','${val?.hostelRoomNo ? String(val?.hostelRoomNo).replaceAll("'", '&apos;') : ''}','${val?.aadharCardNo || ''}','${val?.dobCertificate ? String(val?.dobCertificate).replaceAll("'", '&apos;') : ''}','${val?.passportNo ? String(val?.passportNo).replaceAll("'", '&apos;') : ''}','${val?.dateOfIssue || ''}','${val?.validTill || ''}','${JSON.stringify(val?.contactNo || [])}')`,
      )
      .join(',')
    const query = `INSERT INTO athletes_personal_info (sl_no, athlete_name, gender, date_of_birth, centre, "group", coach, father_name, mother_name, blood_group, mr_nos, school_name, class, hostel_room_no, aadhar_no, date_of_birth_certificate, passport_no, date_of_issue, valid_till, emergency_contact_no ) VALUES ${valueString} ON CONFLICT (sl_no) DO UPDATE SET athlete_name = EXCLUDED.athlete_name, gender = EXCLUDED.gender, date_of_birth = EXCLUDED.date_of_birth, centre = EXCLUDED.centre, "group" = EXCLUDED."group", coach = EXCLUDED.coach, father_name = EXCLUDED.father_name, mother_name = EXCLUDED.mother_name, blood_group = EXCLUDED.blood_group, mr_nos = EXCLUDED.mr_nos, school_name = EXCLUDED.school_name, class = EXCLUDED.class, hostel_room_no = EXCLUDED.hostel_room_no, aadhar_no = EXCLUDED.aadhar_no, date_of_birth_certificate = EXCLUDED.date_of_birth_certificate, passport_no = EXCLUDED.passport_no, date_of_issue = EXCLUDED.date_of_issue, valid_till = EXCLUDED.valid_till, emergency_contact_no = EXCLUDED.emergency_contact_no`

    return pgClient.query(query)
  }

  async getAllAthlete() {
    return db.select().from(athletesPersonalInfo)
  }

  async addLeagueDetails(leagueDetails: any[], athleteDetails: any[]) {
    const leagueDetailsWithAthleteId = leagueDetails
      .map(league => {
        const athleteId = athleteDetails.filter(
          val => Number(val?.slNo) === Number(league?.slNo),
        )[0]?.id
        if (athleteId)
          return {
            athleteId,
            athleteName: league?.athleteName,
            leagueName: league?.leagueName,
            year: league?.year,
            gold: league?.gold,
            silver: league?.silver,
            bronze: league?.bronze,
            ifsc_category: league?.ifsc_category,
            national_category: league?.national_category,
          }
      })
      .filter(val => val?.athleteId)
    const valueString = leagueDetailsWithAthleteId
      .map(
        val =>
          `('${String(val?.athleteId).replaceAll("'", '&apos;')}','${String(val?.leagueName).replaceAll("'", '&apos;')}',${val?.year},${val?.gold},${val?.silver},${val?.bronze},'${val?.ifsc_category}','${val?.national_category}')`,
      )
      .join(',')
    const query = `INSERT INTO league_details (athlete_id ,league_name ,league_year ,gold ,silver ,bronze, ifsc_category, national_category) VALUES ${valueString} ON CONFLICT (athlete_id, league_name, league_year) DO UPDATE SET gold = EXCLUDED.gold, "silver" = EXCLUDED."silver", bronze = EXCLUDED.bronze,ifsc_category=EXCLUDED.ifsc_category, national_category=EXCLUDED.national_category`
    return pgClient.query(query)
  }

  async addAthleteAttendance(
    grassRoot: any[],
    focus: any[],
    athleteDetails: any[],
  ) {
    const rowObj = {}
    const athleteAttendanceArr = [grassRoot, focus].flat()
    const athleteAttendanceWithAthleteId = athleteAttendanceArr
      .map(attendanceDetails => {
        const athleteId = athleteDetails.find(val => {
          return Number(val?.slNo) === Number(attendanceDetails?.slNo)
        })?.id

        if (athleteId)
          return {
            athleteId,
            year: attendanceDetails?.year,
            group: attendanceDetails?.group,
            month: attendanceDetails?.month,
            attendance: attendanceDetails?.attendance,
            athleteName: attendanceDetails?.athleteName,
            ifsc_category: attendanceDetails?.ifsc_category,
            national_category: attendanceDetails?.national_category,
          }
      })
      .filter(val => val?.athleteId)
    for (let i = 0; i < athleteAttendanceWithAthleteId.length; i++) {
      const athleteDetailsValue = athleteAttendanceWithAthleteId[i]
      rowObj[
        `${athleteDetailsValue?.athleteId}_${athleteDetailsValue?.year}_${athleteDetailsValue?.month}`
      ] = athleteDetailsValue
    }
    const rowValueArr = Array.from(Object.values(rowObj))
    const valueString = rowValueArr.map(
      (val: any) =>
        `('${String(val?.athleteId).replaceAll("'", '&apos;')}',${Number(val?.month)},${val?.year},${val?.attendance}, '${val?.ifsc_category}', '${val?.national_category}','${val?.group}')`,
    )
    const query = `INSERT INTO athlete_attendance (athlete_id ,month ,year ,attendance,ifsc_category,national_category, "group") VALUES ${valueString} ON CONFLICT (athlete_id, month, year,"group") DO UPDATE SET attendance = EXCLUDED.attendance,ifsc_category = EXCLUDED.ifsc_category,national_category = EXCLUDED.national_category`

    return pgClient.query(query)
  }
  async addAcademyClimbingAttendance(
    academyClimbingData: any[],
    athleteDetails: any[],
  ) {
    const academyClimbingDataWithAthleteId = academyClimbingData
      .map(
        (attendance: {
          slNo: any
          athleteName: string
          year: any
          month: any
          attendedSession: any
        }) => {
          const athleteId = athleteDetails.filter(
            val => Number(val?.slNo) === Number(attendance?.slNo),
          )[0]?.id
          if (athleteId) {
            return {
              athleteId,
              year: attendance?.year,
              month: attendance?.month,
              attendedSession: Number(attendance?.attendedSession),
            }
          }
        },
      )
      .filter(val => val?.athleteId)
    const valueString = academyClimbingDataWithAthleteId.map(
      val =>
        `('${String(val?.athleteId).replaceAll("'", '&apos;')}',${Number(val?.month)},${val?.year},${val?.attendedSession})`,
    )
    const query = `INSERT INTO academy_climbing_attendance (athlete_id ,month ,year ,attended_sessions) VALUES ${valueString} ON CONFLICT (athlete_id, month, year) DO UPDATE SET attended_sessions = EXCLUDED.attended_sessions`

    return pgClient.query(query)
  }

  async addPhysioAttendance(physioData: any[], athleteDetails: any[]) {
    const physioDataWithAthleteId = physioData
      .map(
        (attendance: {
          slNo: any
          attended: any
          sessions: any
          athleteName: string
          leagueName: any
          year: any
          month: any
        }) => {
          const athleteId = athleteDetails.filter(
            val => Number(val?.slNo) === Number(attendance?.slNo),
          )[0]?.id
          if (athleteId)
            return {
              athleteId,
              year: Number(attendance?.year),
              month: attendance?.month,
              attendedSession: attendance?.attended,
              totalSession: attendance?.sessions,
            }
        },
      )
      .filter(val => val?.athleteId)
    const valueString = physioDataWithAthleteId
      .map(
        val =>
          `('${String(val?.athleteId).replaceAll("'", '&apos;')}',${Number(val?.month)},${val?.year},${val?.attendedSession},${val?.totalSession})`,
      )
      .join(',')
    const query = `INSERT INTO physio_attendance (athlete_id ,month ,year ,attended_sessions,total_sessions) VALUES ${valueString} ON CONFLICT (athlete_id, month, year) DO UPDATE SET attended_sessions = EXCLUDED.attended_sessions ,total_sessions = EXCLUDED.total_sessions`
    return pgClient.query(query)
  }

  async addMassageAttendance(massageData: any[], athleteDetails: any[]) {
    const massageDataWithAthleteId = massageData
      .map(
        (attendance: {
          slNo: any
          sessionsattended: any
          totalsessions: any
          athleteName: any
          leagueName: any
          year: any
          month: any
        }) => {
          const athleteId = athleteDetails.filter(
            val => Number(val?.slNo) === Number(attendance?.slNo),
          )[0]?.id
          if (athleteId)
            return {
              athleteId,
              year: attendance?.year,
              month: attendance?.month,
              attendedSession: Number(attendance?.sessionsattended),
              totalSession: Number(attendance?.totalsessions),
            }
        },
      )
      .filter(val => val?.athleteId)
    const valueString = massageDataWithAthleteId
      .map(
        val =>
          `('${String(val?.athleteId).replaceAll("'", '&apos;')}','${String(val?.month).replaceAll("'", '&apos;')}',${val?.year},${val?.attendedSession},${val?.totalSession})`,
      )
      .join(',')
    const query = `INSERT INTO massage_attendance (athlete_id ,month ,year ,attended_sessions,total_sessions) VALUES ${valueString} ON CONFLICT (athlete_id, month, year) DO UPDATE SET attended_sessions = EXCLUDED.attended_sessions ,total_sessions = EXCLUDED.total_sessions`
    return pgClient.query(query)
  }

  async addSAndCAttendance(sAndCData: any[], athleteDetails: any[]) {
    const sAndCDataWithAthleteId = sAndCData
      .map(
        (attendance: {
          slNo: any
          sessionsattended: any
          totalsessions: any
          athleteName: string
          leagueName: any
          year: any
          month: any
        }) => {
          const athleteId = athleteDetails.filter(
            val => Number(val?.slNo) === Number(attendance?.slNo),
          )[0]?.id
          if (athleteId)
            return {
              athleteId,
              leagueName: attendance?.leagueName,
              year: attendance?.year,
              month: attendance?.month,
              attendedSession: Number(attendance?.sessionsattended),
              totalSession: Number(attendance?.totalsessions),
            }
        },
      )
      .filter(val => val?.athleteId)
    const valueString = sAndCDataWithAthleteId
      .map(
        val =>
          `('${String(val?.athleteId).replaceAll("'", '&apos;')}','${String(val?.month).replaceAll("'", '&apos;')}',${val?.year},${val?.attendedSession},${val?.totalSession})`,
      )
      .join(',')
    const query = `INSERT INTO s_and_c_attendance (athlete_id ,month ,year ,attended_sessions,total_sessions) VALUES ${valueString} ON CONFLICT (athlete_id, month, year) DO UPDATE SET attended_sessions = EXCLUDED.attended_sessions ,total_sessions = EXCLUDED.total_sessions`
    return pgClient.query(query)
  }

  async addBloodReport(bloodReportDetails: any[], athleteDetails: any[]) {
    const bloodReportWithAthleteId = bloodReportDetails.map(
      (report: { comments: any; slNo: string }) => {
        const athleteId = athleteDetails.filter(
          val => Number(val?.slNo) === Number(report?.slNo),
        )[0]?.id
        return {
          athleteId,
          comments: report?.comments,
        }
      },
    )

    await db.delete(bloodReport)
    return db.insert(bloodReport).values(bloodReportWithAthleteId)
  }

  async addBodyComposition(bodyCompositionVal: any[], athleteDetails: any[]) {
    const bodyReportWithAthleteId = bodyCompositionVal
      .map(
        (report: {
          supplementation: any
          bmi: any
          slNo: any
          lastName: any
        }) => {
          const athleteId = athleteDetails.filter(
            val => Number(val?.slNo) === Number(report?.slNo),
          )[0]?.id
          if (athleteId)
            return {
              athleteId,
              bmi: report?.bmi,
              supplementation: report?.supplementation,
            }
        },
      )
      .filter(val => val?.athleteId)
    await db.delete(bodyComposition)
    return db
      .insert(bodyComposition)
      .values(bodyReportWithAthleteId)
      .returning()
  }
  async addInjuryReport(injuryReportDetails: any[], athleteDetails: any[]) {
    const injuryReportWithAthleteId = injuryReportDetails.map(
      (report: { lastUpdate: any; firstName: string; lastName: any }) => {
        const athleteId = athleteDetails.filter(
          val =>
            val?.firstName === report?.firstName &&
            val?.lastName &&
            report?.lastName,
        )[0]?.id
        return {
          athleteId,
          lastUpdate: report?.lastUpdate,
        }
      },
    )
    await db.delete(injuryReport)
    return db.insert(injuryReport).values(injuryReportWithAthleteId).returning()
  }

  async addMonthlyCompetition(
    monthlyCompetitionRecord: any[],
    athleteDetails: any[],
    coaches: any[],
    centres: any[],
  ) {
    const rowObj = {}
    monthlyCompetitionRecord.forEach((monthlyRecords: any) => {
      const athleteId = athleteDetails.filter(
        (val: { slNo: any; athleteName: any }) => {
          return Number(val?.slNo) === Number(monthlyRecords?.slNo)
        },
      )[0]

      const coachIds = monthlyRecords.coach
        .map(val => {
          const coachDetails = coaches.filter(v => v.coach === val)[0]
          return coachDetails?.id
        })
        .filter(val => val)

      const centreId = centres.filter(
        val => val?.centre === monthlyRecords?.centre,
      )[0]?.id

      if (athleteId?.id && athleteId?.group) {
        rowObj[
          `${athleteId?.id}_${monthlyRecords?.year}_${monthlyRecords.month}`
        ] = {
          athleteId: athleteId.id,
          leadTime: convertTimeFormat(monthlyRecords?.leadTime),
          leadHold: cleanLeadHoldData(monthlyRecords?.leadHold),
          bouldering: replaceInvalidBolderingValues(monthlyRecords?.bouldering),
          speedTime: convertTimeFormat(monthlyRecords?.speedTime),
          group: athleteId?.group,
          year: monthlyRecords?.year,
          month: monthlyRecords?.month,
          ifsc_category: monthlyRecords?.ifsc_category,
          national_category: monthlyRecords?.national_category,
          coach: coachIds,
          centre: centreId,
        }
      }
    })
    const rowValueArr = Array.from(Object.values(rowObj))

    const valueString = rowValueArr
      .map(
        (val: any) =>
          `('${String(val?.athleteId).replaceAll("'", '&apos;')}','${String(val?.month).replaceAll("'", '&apos;')}',${val?.year},'${val?.bouldering}','${val?.leadTime}',${val?.leadHold},'${val?.speedTime}','${JSON.stringify(val?.coach)}','${val?.centre}','${val.group}','${val.ifsc_category}','${val.national_category}')`,
      )
      .join(',')
    const query = `INSERT INTO monthly_competition (athlete_id ,month ,year ,bouldering, lead_time, lead_hold, speed_time, coach, centre,"group",ifsc_category,national_category ) VALUES ${valueString} ON CONFLICT (athlete_id, month, year,"group") DO UPDATE SET bouldering = EXCLUDED.bouldering, lead_time = EXCLUDED.lead_time, lead_hold = EXCLUDED.lead_hold ,speed_time = EXCLUDED.speed_time ,coach= EXCLUDED.coach, centre= EXCLUDED.centre,"group"= EXCLUDED.group,ifsc_category= EXCLUDED.ifsc_category,national_category= EXCLUDED.national_category`
    return pgClient.query(query)
  }

  async addWeeklyCompRecords(
    weeklyCompRecords: any[],
    athleteDetails: any[],
    coaches: any[],
    centres: any[],
  ) {
    const rowObj = {}
    weeklyCompRecords.forEach((weeklyRecords: any) => {
      const athleteId = athleteDetails.filter(
        (val: { slNo: any; athleteName: any }) =>
          Number(val?.slNo) === Number(weeklyRecords?.slNo),
      )[0]?.id
      const coachIds = weeklyRecords.coach
        .map(val => {
          const coachDetails = coaches.filter(v => v.coach === val)[0]
          return coachDetails?.id
        })
        .filter(val => val)

      const centreId = centres.filter(
        val => val?.centre === weeklyRecords?.centre,
      )[0]?.id
      if (athleteId)
        rowObj[`${athleteId}_${weeklyRecords?.competitionDate}`] = {
          athleteId,
          competitionDate: weeklyRecords?.competitionDate,
          coach: coachIds,
          centre: centreId,
          point: weeklyRecords?.point,
          group: weeklyRecords?.group,
          ifsc_category: weeklyRecords?.ifsc_category,
          national_category: weeklyRecords?.national_category,
        }
    })
    const rowValueArr = Array.from(Object.values(rowObj))

    const valueString = rowValueArr.map(
      (val: any) =>
        `('${String(val?.athleteId).replaceAll("'", '&apos;')}',to_date('${val?.competitionDate}', 'DD/MM/YYYY'),${val?.point},'${JSON.stringify(val?.coach || [])}',${val?.centre},'${val.group}','${val.ifsc_category}','${val.national_category}')`,
    )
    const query = `INSERT INTO weekly_competition (athlete_id, competition_date, point, coach, centre, "group",ifsc_category,national_category ) VALUES ${valueString} ON CONFLICT (athlete_id, competition_date,"group") DO UPDATE SET point = EXCLUDED.point, coach=EXCLUDED.coach, centre=EXCLUDED.centre,ifsc_category=EXCLUDED.ifsc_category,national_category=EXCLUDED.national_category`
    return pgClient.query(query)
  }

  async getAthleteAndCoachDetailsUserAuthGeneration() {
    const userAuthDetails = (await authHelper.getAllUserAuth()).map(
      val => val?.id,
    )
    const athletesNotInUserAuth = await db
      .select({
        id: athletesPersonalInfo.id,
        name: athletesPersonalInfo.athleteName,
        dateOfBirth: athletesPersonalInfo.dateOfBirth,
      })
      .from(athletesPersonalInfo)
      .where(notInArray(athletesPersonalInfo.id, userAuthDetails))
    const coachNotInUserAuth = await db
      .select({
        name: coach.coach,
        id: coach.id,
      })
      .from(coach)
      .where(notInArray(coach.id, userAuthDetails))
    return {
      coachDetails: coachNotInUserAuth,
      athleteDetails: athletesNotInUserAuth,
    }
  }

  extractRepeatedItems(arr) {
    const itemCount = {}
    const repeatedItems = []
    arr.forEach(item => {
      itemCount[item] = (itemCount[item] || 0) + 1
    })
    for (const item in itemCount) {
      if (itemCount[item] > 1) {
        repeatedItems.push(item)
      }
    }
    return repeatedItems
  }

  async addImageByAthleteId(fileUrl, profileId) {
    const userDetails = await db
      .update(athletesPersonalInfo)
      .set({ profileImg: fileUrl })
      .where(eq(athletesPersonalInfo.id, profileId))
      .returning({
        athleteId: athletesPersonalInfo.id,
        profileImg: sql`CASE 
                  WHEN ${athletesPersonalInfo.profileImg} IS NOT NULL AND ${athletesPersonalInfo.profileImg} != '' 
                  THEN ${SERVER_CONFIG.BACKEND_URL} || ${athletesPersonalInfo.profileImg}
                  ELSE '' 
                END`,
      })
    return userDetails
  }

  async insertExcelDetails(fileUrl, fileName) {
    const fileDetails = await db
      .insert(uploadExcel)
      .values({ filePath: fileUrl, fileName: fileName })
      .returning()
    return fileDetails
  }

  async uploadFoodSchedule(foodDetails) {
    await db.delete(food)
    await db.insert(food).values(foodDetails)
  }
}

export const uploadHelper = new UploadHelper()
