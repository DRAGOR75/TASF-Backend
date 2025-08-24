import { convertSerialToDate, convertTolowercase } from '../../utils'
import { months } from '../../constants'

export class FocusGroupAttendance {
  sheetJson: any[]
  headers: any[]
  rows: any[]
  months: any[]
  currentYear: any
  constructor(sheetJson: any[]) {
    this.currentYear = new Date().getFullYear()
    this.months = months
    this.sheetJson = sheetJson
    this.headers = this.sheetJson[0].map(val =>
      convertTolowercase(val).replaceAll(' ', ''),
    )
    this.rows = this.sheetJson.filter(
      val => val[0] && Number.isInteger(Number(val[0])),
    )
  }

  athleteCentre() {
    const categoryType = 'center'

    const centreIndex = this.headers.findIndex(header =>
      header.includes(categoryType),
    )

    const centres = this.rows.map(athlete =>
      convertTolowercase(athlete[centreIndex]),
    )

    return Array.from(new Set(centres))
  }
  attendance() {
    const organizedJson = []
    const dobIndex = this.headers.findIndex(val => val === 'dob')
    const slNoIndex = this.headers.findIndex(val => val === 'slno')
    const ifscIndex = this.headers.findIndex(val =>
      String(val).toLowerCase().includes('ifsc'),
    )
    const nationalIndex = this.headers.findIndex(val =>
      String(val).toLowerCase().includes('national'),
    )
    for (let i = 0; i < this.rows.length; i++) {
      const row = this.rows[i]
      for (let j = 0; j < this.headers.length; j++) {
        const athleteName = String(row[1]).toLowerCase()
        const headerValue = String(this.headers[j]).trim().toLowerCase()
        const isIncludeMonth = this.months.includes(headerValue)

        if (isIncludeMonth) {
          const monthIndex = this.months.findIndex(val => val === headerValue)
          const attendance = Number(
            String(athleteName)
              .split('')
              .filter(val => Number.isInteger(Number(val)))
              .join(''),
          )

          const obj = {}
          obj['slNo'] = Number(row[slNoIndex])
          obj['athleteName'] = athleteName
          obj['group'] = 'focus-group'
          obj['attendance'] = Number(row[j]) || 0
          obj['month'] = monthIndex
          obj['dob'] = convertSerialToDate(row[dobIndex])
          obj['year'] = this.currentYear
          obj['ifsc_category'] = convertTolowercase(
            String(row[ifscIndex]),
          ).replaceAll('-', '_')
          obj['national_category'] = convertTolowercase(
            String(row[nationalIndex]),
          ).replaceAll('-', '_')
          organizedJson.push(obj)
        }
      }
    }

    return organizedJson.filter(val => val.slNo)
  }
}
