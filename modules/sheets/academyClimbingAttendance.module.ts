import { convertTolowercase } from '../../utils'
import { months } from '../../constants'

export class AcademyClimbingAttendance {
  sheetJson: any[]
  months: any[]
  currentYear: any
  rows: any[]
  headers: any[]
  constructor(sheetJson) {
    this.currentYear = new Date().getFullYear()
    this.months = months
    this.sheetJson = sheetJson
    this.headers = this.sheetJson[1].map(val =>
      String(val).replaceAll(' ', '').toLowerCase(),
    )
    this.rows = this.sheetJson.slice(3, this.sheetJson.length)
  }

  attendance() {
    const organizedJson = []
    for (let i = 0; i < this.rows.length; i++) {
      const row = this.rows[i]
      for (let j = 0; j < this.headers.length; j++) {
        const athleteName = String(row[1])
          .toLowerCase()
          .split(' ')
          .filter(v => v)
          .join(' ')
        const rowValue = row[j]
        const headerValue = convertTolowercase(String(this.headers[j]))
        const slNoIndex = this.headers.findIndex(val => val === 'slno')
        const isIncludeMonth = this.months.includes(headerValue)

        if (isIncludeMonth) {
          const monthIndex = this.months.findIndex(val => val === headerValue)
          const attendance = row
            .map(val => convertTolowercase(String(val)))
            .includes('focusgrp')
            ? null
            : Number(
                String(rowValue)
                  .split('')
                  .filter(val => Number.isInteger(Number(val)))
                  .join(''),
              )
          if (attendance !== null) {
            const obj = {}
            obj['slNo'] = Number(row[slNoIndex])
            obj['athleteName'] = String(athleteName)
            obj['attendedSession'] = attendance || 0
            obj['month'] = monthIndex
            obj['year'] = this.currentYear
            organizedJson.push(obj)
          }
        }
      }
    }
    return organizedJson.filter(val => val?.slNo)
  }
}
