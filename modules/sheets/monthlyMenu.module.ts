import { convertTolowercase } from '../../utils'

export class MonthlyMenu {
  sheetJson: any[][]
  days: any[]
  rows: any[][]
  headers: any[]
  constructor(sheetJson: any[]) {
    this.sheetJson = sheetJson
    this.days = [
      'MONDAY',
      'TUESDAY',
      'WEDNESDAY',
      'THURSDAY',
      'FRIDAY',
      'SATURDAY',
      'SUNDAY',
    ]
    this.headers = this.sheetJson[1]
      .map((val, ind) => {
        return {
          key: convertTolowercase(String(val))
            .split(/\s*\n\s*|\s+|-\s*|\s*\(.*?\)\s*/)
            .filter(v => v)
            .join(''),
          index: ind,
        }
      })
      .filter(val => val?.key)
    this.rows = this.sheetJson.filter(val => {
      return val.filter(v => v).length > 1
    })
  }

  getFoodMenu() {
    const keys = this.headers.map(val => {
      return this.rows[0][val.index]
    })
    const finalRows = this.rows

    const organizedJson = finalRows.flatMap(row => {
      return this.headers.map((h, i) => {
        return {
          day: row[this.headers[0].index].trim(), // The day (e.g., "MONDAY")
          duration: keys[i], // Key from the keys array
          diet: row[h.index].trim(), // Corresponding diet from the row
        }
      })
    })

    return organizedJson.filter(
      val =>
        val.duration !== 'DAYS' &&
        this.days.includes(String(val?.day).toUpperCase()),
    )
  }
}
