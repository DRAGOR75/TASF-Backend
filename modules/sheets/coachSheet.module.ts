import { coachSplitter, convertTolowercase } from '../../utils'
import XLSX from 'xlsx'

export class Coach {
  sheetJson: any[]
  headers: any[]
  rows: any[]
  constructor(sheetJson: any[]) {
    this.sheetJson = sheetJson
    this.headers = this.sheetJson[1].map(val =>
      convertTolowercase(val).replaceAll(' ', ''),
    )
    this.rows = this.sheetJson.slice(3, this.sheetJson.length)
  }

  athleteCentre() {
    const centreIndex = this.headers.findIndex((i: string | string[]) =>
      i.includes('centre'),
    )
    const centreList = this.rows.map(row =>
      convertTolowercase(row[0]).replaceAll('\r\n', '').replaceAll('\n', ''),
    )
    return Array.from(new Set(centreList))
  }

  maleCoachDetails() {
    const centreIndex = this.headers.findIndex(val => val.includes('centre'))
    const maleCoachIndex = this.headers.findIndex(
      val => convertTolowercase(val).replaceAll(' ', '') === 'male',
    )
    const maleCoaches = []
    for (let i = 0; i < this.rows.length; i++) {
      const row = this.rows[i]
      const centre = convertTolowercase(row[centreIndex]).replaceAll('\r\n', '')
      const coaches = coachSplitter(row[maleCoachIndex])
      coaches.forEach(coach => {
        maleCoaches.push({ centre, coach })
      })
    }
    return maleCoaches
  }

  femaleCoachDetails() {
    const centreIndex = this.headers.findIndex(val => val.includes('centre'))
    const femaleCoachIndex = this.headers.findIndex(val =>
      val.includes('female'),
    )
    const femaleCoaches = []
    for (let i = 0; i < this.rows.length; i++) {
      const row = this.rows[i]
      const centre = convertTolowercase(row[centreIndex])
        .replaceAll('\r\n', '')
        .replaceAll('\n', '')
      const coaches = coachSplitter(row[femaleCoachIndex])
      coaches.forEach(coach => {
        femaleCoaches.push({ centre, coach })
      })
    }
    return femaleCoaches
  }

  AllCoach() {
    const maleCoaches = this.maleCoachDetails().map(val => ({
      ...val,
      gender: 'male',
    }))
    const femaleCoaches = this.femaleCoachDetails().map(val => ({
      ...val,
      gender: 'female',
    }))

    return Array.from(new Set([maleCoaches, femaleCoaches].flat()))
  }
}
