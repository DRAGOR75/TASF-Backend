import { convertKeysToCamelCase, convertTolowercase } from '../../utils'
import { months } from '../../constants'

export class SAndCAttendance {
  sheetJson: any[][]
  headerIndex: { index: number; key: string }[]
  currentYear: any
  rows: any[][]
  months: any[]

  constructor(sheetJson: any[]) {
    this.months = months
    this.currentYear = new Date().getFullYear()
    this.sheetJson = sheetJson
    this.headerIndex = this.sheetJson[0]
      .map((val, ind) => ({
        key: convertTolowercase(val).replaceAll(' ', ''),
        index: ind,
      }))
      .filter(val => val?.key)

    this.rows = this.sheetJson.slice(3, this.sheetJson.length)
  }

  attendance() {
    const organizedJson = []
    for (let i = 0; i < this.rows.length; i++) {
      const row = this.rows[i]

      for (let j = 0; j < this.headerIndex.length; j++) {
        const headerIndex = this.headerIndex[j]?.index
        const key = convertTolowercase(String(this.headerIndex[j]?.key))

        const rowValue = convertTolowercase(String(row[headerIndex]))

        const athleteName = String(row[this.headerIndex[0].index]).toLowerCase()

        const isIncludeMonth =
          this.months.filter(val => val.startsWith(key)).length !== 0
        if (isIncludeMonth) {
          const monthIndex = this.months.findIndex(val => val.startsWith(key))
          const slIndex = this.headerIndex.find(
            val => val?.key === 'slno',
          ).index

          const obj = {}
          obj['slNo'] = Number(row[slIndex])
          obj['athleteName'] = String(athleteName)
          obj[
            convertKeysToCamelCase(
              convertTolowercase(this.sheetJson[1][headerIndex]).replaceAll(
                ' ',
                '',
              ),
            )
          ] = Number(rowValue) || 0
          obj[
            convertKeysToCamelCase(
              convertTolowercase(this.sheetJson[1][headerIndex + 1]).replaceAll(
                ' ',
                '',
              ),
            )
          ] = Number(row[headerIndex + 1]) || 0
          obj['month'] = monthIndex
          obj['year'] = this.currentYear
          organizedJson.push(obj)
        }
      }
    }

    return organizedJson.filter(val => val?.slNo)
  }
}
