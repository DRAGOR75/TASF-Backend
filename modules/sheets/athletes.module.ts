import { date } from 'drizzle-orm/mysql-core'
import { convertSerialToDate, convertTolowercase } from '../../utils'

export class AcademyAndPotentialAthlete {
  sheetJson: any[]
  academyJson: any[]
  focusJson: any[]
  focusStartIndex: number
  focusEndIndex: number
  disciplineStartIndex: number
  disciplineJson: any[]
  headers: any[]

  constructor(sheetJson: any[]) {
    this.sheetJson = sheetJson
    this.headers = this.sheetJson[1]
      .map(header => convertTolowercase(header).replaceAll(' ', ''))
      .slice(0, 20)
    this.disciplineStartIndex = this.headers.findIndex(disciplineVal =>
      convertTolowercase(disciplineVal).includes('speed'),
    )
    this.focusStartIndex =
      this.sheetJson.findIndex(
        rows => rows[0] && String(rows[0]).toLowerCase().includes('focus'),
      ) + 1
    this.focusEndIndex = this.sheetJson.findIndex(rows => !rows[0])
    this.academyJson = this.sheetJson.slice(2, this.focusStartIndex - 1)
    this.disciplineJson = this.sheetJson.slice(2, this.focusEndIndex)

    this.focusJson = this.sheetJson.slice(
      this.focusStartIndex,
      this.focusEndIndex,
    )
  }

  athleteCentre() {
    const categoryType = 'centre'
    const centreIndex = this.headers.findIndex(header =>
      header.includes(categoryType),
    )

    const focusCentre = this.focusJson.map(athlete =>
      convertTolowercase(athlete[centreIndex]),
    )
    const academyCentre = this.academyJson.map(athlete =>
      convertTolowercase(athlete[centreIndex]),
    )
    return Array.from(new Set([...focusCentre, ...academyCentre].flat()))
  }

  coachDetails() {
    const categoryType = 'coach'

    const coachIndex = this.headers.findIndex(header =>
      header.includes(categoryType),
    )

    const focusCoach = this.focusJson.map(athlete =>
      convertTolowercase(athlete[coachIndex])
        .replaceAll('trainswith', '')
        .split('/'),
    )
    const academyCoach = this.academyJson.map(athlete =>
      convertTolowercase(athlete[coachIndex])
        .replaceAll('trainswith', '')
        .split('/'),
    )
    return Array.from(new Set([...focusCoach, ...academyCoach].flat())).filter(
      val => val,
    )
  }
  athleteDetails() {
    const athleteKeys = this.headers
    const slIndex = athleteKeys.findIndex(i => i === 'slno')
    const nameIndex = athleteKeys.findIndex(i => i === 'name')
    const coachIndex = athleteKeys.findIndex(i => i === 'coach')
    const dobIndex = athleteKeys.findIndex(i => i === 'dob')
    const centreIndex = athleteKeys.findIndex(i => i === 'centre')
    const genderIndex = athleteKeys.findIndex(i => i === 'gender')

    const focusAthlete = this.focusJson.map(athlete => {
      const dob = convertSerialToDate(athlete[dobIndex])

      const athleteName = String(athlete[nameIndex])
        .toLowerCase()
        .split(' ')
        .filter(v => v)
        .join(' ')

      const gender = convertTolowercase(
        athlete[genderIndex] ? athlete[genderIndex] : 'other',
      )
      return {
        sl_no: Number(athlete[slIndex]),
        athlete_name: athleteName,
        coach: convertTolowercase(String(athlete[coachIndex]))
          .replaceAll('trainswith', '')
          .split('/'),
        date_of_birth: dob || '',
        centre: convertTolowercase(String(athlete[centreIndex])),
        group: 'focus-group',
        gender,
      }
    })

    const academyAthlete = this.academyJson.map(athlete => {
      const athleteName = String(athlete[nameIndex])
        .toLowerCase()
        .split(' ')
        .filter(v => v)
        .join(' ')

      const dob = convertSerialToDate(athlete[dobIndex])
      const gender = convertTolowercase(athlete[genderIndex])

      return {
        sl_no: Number(athlete[slIndex]),
        athlete_name: athleteName,
        date_of_birth: dob || '',
        coach: convertTolowercase(String(athlete[coachIndex]))
          .replaceAll('trainswith', '')
          .split('/'),
        centre: convertTolowercase(String(athlete[centreIndex])),
        group: 'academy',
        gender,
      }
    })

    return [focusAthlete, academyAthlete].flat().filter(value => value?.sl_no)
  }
}
