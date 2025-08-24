import { months } from '../../constants'
import {
  convertKeysToCamelCase,
  convertSerialToDate,
  convertTolowercase,
  snakeToCamel,
} from '../../utils'
import { Coach } from './coachSheet.module'
export class MonthlyCompetition {
  sheetJson: any[]
  headers: any[]
  rows: any[]
  months: any[]
  monthsIndex: any[]
  focusIndex: number
  currentYear: any
  constructor(sheetJson: any[]) {
    this.months = months
    this.currentYear = new Date().getFullYear()
    this.sheetJson = sheetJson
    this.headers = this.sheetJson[1].map((val, ind) => ({
      key: convertTolowercase(val).replaceAll(' ', ''),
      index: ind,
    }))
    this.monthsIndex = this.sheetJson[0]
      .map((val, ind) => ({
        key: convertTolowercase(val).replaceAll(' ', ''),
        index: ind,
      }))
      .filter(val => val?.key)

    this.rows = this.sheetJson
    this.focusIndex = this.rows.findIndex(
      val => convertTolowercase(val[0]) === 'sl.',
    )
  }

  athleteCentre() {
    const categoryType = 'centre'

    const centreIndex = this.headers.findIndex(header =>
      header.key.includes(categoryType),
    )

    const centres = this.rows.map(athlete =>
      convertTolowercase(athlete[centreIndex]),
    )

    return Array.from(new Set(centres))
  }

  competitionRecords() {
    const focusJson = []
    const academyJson = []
    const focusRow = this.rows
      .slice(0, this.focusIndex)
      .filter(val => Number.isInteger(val[0]))
    const academyRow = this.rows
      .slice(this.focusIndex, this.rows.length)
      .filter(val => Number.isInteger(val[0]))

    for (let i = 0; i < focusRow.length; i++) {
      const row = focusRow[i]
      for (let j = 0; j < this.headers.length; j++) {
        const athleteName = String(row[1])
          .toLowerCase()
          .split(' ')
          .filter(f => f)
          .join(' ')

        const index = this.headers[j].index

        const birthIndex = this.headers.findIndex(val => val?.key === 'dob')
        const month = this.monthsIndex?.find(val => val?.index === index) || ''
        const rowValue = row[j]

        const isIncludeMonth = this.months?.find(val =>
          String(val).startsWith(month?.key),
        )
        const ifscIndex = this.headers.findIndex(val =>
          String(val?.key).includes('ifsc'),
        )
        const nationalIndex = this.headers.findIndex(val =>
          String(val?.key).includes('national'),
        )
        const slIndex = this.headers.find(val => val.key === 'slno')?.index
        const centreIndex = this.headers.findIndex(val => val?.key === 'centre')
        const coachIndex = this.headers.findIndex(
          val => val?.key === 'instructor',
        )
        const coach = convertTolowercase(row[coachIndex])
          .replaceAll('trainswith', '')
          .split('/')

        if (isIncludeMonth) {
          const monthNumber = this.months.findIndex(val => val === month?.key)
          const obj = {}
          obj['slNo'] = Number(row[slIndex])
          obj['athleteName'] = String(athleteName)
          obj['dob'] = convertSerialToDate(row[birthIndex])
          obj['month'] = Number(monthNumber)
          obj['ifsc_category'] = convertTolowercase(row[ifscIndex])
          obj['national_category'] = convertTolowercase(row[nationalIndex])
          obj[snakeToCamel(this.headers[index]?.key)] = rowValue
          obj[snakeToCamel(this.headers[index + 1]?.key)] = row[index + 1]
          obj[snakeToCamel(this.headers[index + 2]?.key)] = row[index + 2]
          obj[snakeToCamel(this.headers[index + 3]?.key)] = row[index + 3]
          obj['coach'] = coach
          obj['group'] = 'focus-group'
          obj['centre'] = convertTolowercase(row[centreIndex])
          obj['year'] = this.currentYear
          focusJson.push(obj)
        }
      }
    }

    for (let i = 0; i < academyRow.length; i++) {
      const row = academyRow[i]
      for (let j = 0; j < this.headers.length; j++) {
        const athleteName = String(row[1])
          .toLowerCase()
          .split(' ')
          .filter(f => f)
          .join(' ')
        const index = this.headers[j].index
        const slIndex = this.headers.find(val => val.key === 'slno')?.index
        const birthIndex = this.headers.findIndex(val => val?.key === 'dob')
        const month = this.monthsIndex?.find(val => val?.index === index) || ''
        const rowValue = row[j]
        const isIncludeMonth = this.months?.find(val =>
          String(val).startsWith(month?.key),
        )
        const ifscIndex = this.headers.findIndex(val =>
          String(val?.key).toLowerCase().includes('ifsc'),
        )
        const nationalIndex = this.headers.findIndex(val =>
          String(val?.key).toLowerCase().includes('national'),
        )
        const centreIndex = this.headers.findIndex(val => val?.key === 'centre')
        const coachIndex = this.headers.findIndex(
          val => val?.key === 'instructor',
        )
        const coach = convertTolowercase(row[coachIndex])
          .replaceAll('trainswith', '')
          .split('/')
        if (isIncludeMonth) {
          const monthNumber = this.months.findIndex(val => val === month?.key)
          const obj = {}
          obj['slNo'] = Number(row[slIndex])
          obj['athleteName'] = String(athleteName)
          obj['dob'] = convertSerialToDate(row[birthIndex])
          obj['month'] = monthNumber
          obj['ifsc_category'] = convertTolowercase(row[ifscIndex])
          obj['national_category'] = convertTolowercase(row[nationalIndex])
          obj[snakeToCamel(this.headers[index]?.key)] = rowValue
          obj[snakeToCamel(this.headers[index + 1]?.key)] = row[index + 1]
          obj[snakeToCamel(this.headers[index + 2]?.key)] = row[index + 2]
          obj[snakeToCamel(this.headers[index + 3]?.key)] = row[index + 3]
          obj['coach'] = coach
          obj['group'] = 'academy'
          obj['centre'] = convertTolowercase(row[centreIndex])
          obj['year'] = this.currentYear
          academyJson.push(obj)
        }
      }
    }
    return [focusJson, academyJson].flat().filter(val => val?.slNo)
  }
}
