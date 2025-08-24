import XLSX from 'xlsx'
import { ExtendedRequest, SHEET_NAME } from '../interfaces'
import {
  convertTolowercase,
  generateStaticPassword,
  generateUsername,
  getFilePreviewUrl,
  hashPassword,
  mergePersonalDetails,
  uploadFile,
  uploadImage,
} from '../utils'
import { readFileSync, writeFileSync } from 'fs'
import { authHelper, uploadHelper } from '../helpers'
import {
  GrassrootCategories,
  FocusCategories,
  AcademyCategories,
  AcademyAndPotentialAthlete,
  GrassRootMasterSheetAttendance,
  FocusGroupAttendance,
  Coach,
  CentreSchedule,
  PersonalDetails,
  FocusGroupWeeklyCompetitionSheet,
  MedalTally,
  AcademyClimbingAttendance,
  MassageAttendance,
  SAndCAttendance,
  MonthlyCompetition,
  GrassRootWeeklyCompetitionSheet,
  BodyComposition,
  BloodReport,
  InjuryUpdate,
  PhysioAttendance,
  MonthlyMenu,
} from '../modules/sheets'
import { SERVER_CONFIG, USER_ROLE } from '../config'
class UploadService {
  async uploadXlsx(req: ExtendedRequest) {
    try {
      const userExists = await authHelper.isExistUserName(req?.user?.authId)
      const excelDetails = await uploadFile(req.file)
      const excelUrl = excelDetails.Location.split('/').slice(3).join('/')
      const excelKeyArr = excelDetails.Key.split('/')

      const { Sheets } = XLSX.read(req.file.buffer, {
        type: 'buffer',
        cellStyles: true,
      })

      const sheetsJson = {}
      Object.entries(SHEET_NAME).map(([key, val]: any) => {
        sheetsJson[val] = uploadHelper.convertTableToJSON(Sheets, val)
      })

      const grassRootCategories = new GrassrootCategories(
        sheetsJson[SHEET_NAME.GRASSROOT_CATEGORY],
      )
      const focusCategories = new FocusCategories(
        sheetsJson[SHEET_NAME.FOCUS_CATEGORY],
      )
      const academyCategories = new AcademyCategories(
        sheetsJson[SHEET_NAME.ACADEMY_CATEGORY],
      )
      const academyAndPotentialAthlete = new AcademyAndPotentialAthlete(
        sheetsJson[SHEET_NAME.ACADEMY_FOCUS_ATHLETE],
      )
      const grassRootAttendance = new GrassRootMasterSheetAttendance(
        sheetsJson[SHEET_NAME.GRASSROOT_ATTENDANT],
      )
      const focusAttendance = new FocusGroupAttendance(
        sheetsJson[SHEET_NAME.FOCUS_GROUP_ATTENDANT],
      )
      const grassRootWeeklyComp = new GrassRootWeeklyCompetitionSheet(
        sheetsJson[SHEET_NAME.GRASSROOT_WEEKLY_COMP],
      )
      const focusWeeklyComp = new FocusGroupWeeklyCompetitionSheet(
        sheetsJson[SHEET_NAME.FOCUS_GROUP_WEEKLY_COMP],
      )
      const medalTally = new MedalTally(sheetsJson[SHEET_NAME.MEDAL_TALLY])
      const personalInfo = new PersonalDetails(
        sheetsJson[SHEET_NAME.PERSONAL_DETAILS],
      )
      const academyClimbingAttendance = new AcademyClimbingAttendance(
        sheetsJson[SHEET_NAME.ACADEMY_ATTENDANT],
      )
      const physioAttendance = new PhysioAttendance(
        sheetsJson[SHEET_NAME.PHYSIO_ATTENDANT],
      )
      const massageAttendance = new MassageAttendance(
        sheetsJson[SHEET_NAME.MASSAGE_ATTENDANT],
      )
      const sAndCClimbingAttendance = new SAndCAttendance(
        sheetsJson[SHEET_NAME.S_AND_C_ATTENDANT],
      )
      const bloodReport = new BloodReport(sheetsJson[SHEET_NAME.BLOOD_REPORT])
      const bodyComposition = new BodyComposition(
        sheetsJson[SHEET_NAME.BODY_COMPOSITION],
      )

      const monthlyMenu =
        sheetsJson[SHEET_NAME.MONTHLY_MENU].length &&
        new MonthlyMenu(sheetsJson[SHEET_NAME.MONTHLY_MENU])
      const injuryUpdates = new InjuryUpdate(
        sheetsJson[SHEET_NAME.INJURY_TRACKING],
      )
      const monthlyCompetition = new MonthlyCompetition(
        sheetsJson[SHEET_NAME.MONTHLY_COMP],
      )

      if (!!sheetsJson[SHEET_NAME.MONTHLY_MENU].length) {
        const foodDetails = monthlyMenu.getFoodMenu()
        await uploadHelper.uploadFoodSchedule(foodDetails)
      }

      await this.insertCategories(
        grassRootCategories.allCategories(),
        focusCategories.allCategories(),
        academyCategories.allCategories(),
      )

      await uploadHelper.addAthleteCentreFromTable(
        Array.from(
          new Set(
            [
              academyAndPotentialAthlete.athleteCentre(),
              grassRootAttendance.athleteCentre(),
              focusAttendance.athleteCentre(),
              personalInfo.athleteCentre(),
              grassRootWeeklyComp.athleteCentre(),
              focusWeeklyComp.athleteCentre(),
              monthlyCompetition.athleteCentre(),
            ].flat(),
          ),
        ),
      )
      const centreFromDb = await uploadHelper.getAllCentre()
      await uploadHelper.addCoachDetailsFromTable(
        [
          Array.from(
            new Set(
              [
                academyAndPotentialAthlete.coachDetails(),
                grassRootAttendance.coachDetails(),
                focusWeeklyComp.coachDetails(),
              ].flat(),
            ),
          ),
        ].flat(),
      )

      const athletePersonalDetails = personalInfo.personalDetails()

      const athleteDetailsArr = this.removeDuplicatesFromAthleteDetails(
        [
          academyAndPotentialAthlete.athleteDetails(),
          grassRootAttendance.athleteDetails(),
        ].flat(),
      )
      const combinedDetails = mergePersonalDetails(
        athleteDetailsArr,
        athletePersonalDetails,
      )
      const coaches = await uploadHelper.getAllCoaches()

      await uploadHelper.addAthleteDetails(
        combinedDetails,
        coaches,
        centreFromDb,
      )
      const leagueDetailsFromExcel = medalTally.leagueDetails()
      const athleteDetails = await uploadHelper.getAllAthlete()
      await uploadHelper.addLeagueDetails(
        leagueDetailsFromExcel,
        athleteDetails,
      )

      const grassRootAthleteAttendance = grassRootAttendance.attendance()
      const focusAthleteAttendance = focusAttendance.attendance()
      await uploadHelper.addAthleteAttendance(
        grassRootAthleteAttendance,
        focusAthleteAttendance,
        athleteDetails,
      )
      const academyClimbingAttendanceDetails =
        academyClimbingAttendance.attendance()
      await uploadHelper.addAcademyClimbingAttendance(
        academyClimbingAttendanceDetails,
        athleteDetails,
      )
      const physioAttendanceDetails = physioAttendance.attendance()
      await uploadHelper.addPhysioAttendance(
        physioAttendanceDetails,
        athleteDetails,
      )
      const massageAttendanceDetails = massageAttendance.attendance()

      await uploadHelper.addMassageAttendance(
        massageAttendanceDetails,
        athleteDetails,
      )
      const sAndCAttendanceDetails = sAndCClimbingAttendance.attendance()
      await uploadHelper.addSAndCAttendance(
        sAndCAttendanceDetails,
        athleteDetails,
      )
      const bloodReportData = bloodReport.comments()
      await uploadHelper.addBloodReport(bloodReportData, athleteDetails)
      const bodyCompositionDetails =
        bodyComposition.getBMIAndSupplementationReport()
      await uploadHelper.addBodyComposition(
        bodyCompositionDetails,
        athleteDetails,
      )
      const injuryUpdateDetails = injuryUpdates.injuryUpdate()
      await uploadHelper.addInjuryReport(injuryUpdateDetails, athleteDetails)
      const monthlyCompetitionDetail = monthlyCompetition.competitionRecords()

      await uploadHelper.addMonthlyCompetition(
        monthlyCompetitionDetail,
        athleteDetails,
        coaches,
        centreFromDb,
      )

      const grassRootWeeklyCompRecord = grassRootWeeklyComp.competitionRecords()
      const focusWeeklyCompRecord = focusWeeklyComp.competitionRecords()
      await uploadHelper?.addWeeklyCompRecords(
        [grassRootWeeklyCompRecord, focusWeeklyCompRecord].flat(),
        athleteDetails,
        coaches,
        centreFromDb,
      )
      await this.bindUserProfileWithAthleteAndCoach()
      await uploadHelper.insertExcelDetails(
        `/${excelUrl}`,
        excelKeyArr.slice(2, excelKeyArr.length)[0],
      )
    } catch (error) {
      throw error
    }
  }

  async insertCategories(grassroot, focus, academy) {
    const allCategories = Array.from(
      new Set([grassroot, focus, academy].flat()),
    )
    return await uploadHelper.addCategoriesFromTable(allCategories)
  }

  async bindUserProfileWithAthleteAndCoach() {
    const { athleteDetails, coachDetails } =
      await uploadHelper.getAthleteAndCoachDetailsUserAuthGeneration()

    const userAuth = (await authHelper.getAllUserAuth()).map(
      val => val?.profileId,
    )

    const athleteUserAuthProfile = await Promise.all(
      athleteDetails
        .map(async (athlete: any, index) => {
          const password = await hashPassword(
            generateStaticPassword(athlete.name),
          )
          const username = convertTolowercase(
            await generateUsername(
              convertTolowercase(String(athlete.name)).replaceAll(' ', ''),
              athlete.dateOfBirth,
              '',
              index,
            ),
          )
          const isNotExist = !userAuth.includes(athlete.id)
          if (isNotExist)
            return {
              username,
              password: password,
              role: USER_ROLE.USER,
              profileId: athlete.id,
            }
        })
        .filter(val => !!val),
    )

    const coachUserAuthProfile = await Promise.all(
      coachDetails
        .map(async (coach: any, index) => {
          const password = await hashPassword(
            generateStaticPassword(coach.name),
          )
          const username = await convertTolowercase(
            await generateUsername('', '', coach.name, index),
          )
          const isNotExist = !userAuth.includes(coach.id)
          if (isNotExist)
            return {
              username,
              password: password,
              profileId: coach.id,
              role: USER_ROLE.COACH,
            }
        })
        .filter(val => !!val),
    )

    await authHelper.insertUserProfile(
      [athleteUserAuthProfile, coachUserAuthProfile].flat(),
    )
  }

  removeDuplicatesFromAthleteDetails = arr => {
    const map = new Map()
    arr.forEach(item => {
      const key = `${item.sl_no}`
      if (map.has(key)) {
        const existingItem = map.get(key)
        const priority = { 'focus-group': 3, grassroot: 2, academy: 1 }
        if (priority[item.group] > priority[existingItem.group]) {
          map.set(key, item) // Replace with the item that has a higher priority group
        }
      } else {
        map.set(key, item)
      }
    })
    return Array.from(map.values())
  }

  async addImg(req) {
    const fileDetails = await uploadImage(req?.file)
    const fileUrl = `/file/${fileDetails?.Key?.split('uploads/image/').join('')}`
    const userDetails = await uploadHelper.addImageByAthleteId(
      fileUrl,
      req.params.profileId,
    )
    return userDetails
  }
}
export const uploadService = new UploadService()
