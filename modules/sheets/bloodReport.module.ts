import { hasOwnEntityKind } from 'drizzle-orm'
import XLSX from 'xlsx'
export class BloodReport {
  sheetJson: any[]
  headers: any[]
  rowLastIndex: number

  rows: any[]
  constructor(sheetJson: any[]) {
    this.sheetJson = sheetJson
    this.rowLastIndex = this.sheetJson[2].findIndex(val =>
      String(val).toLowerCase().split(' ').includes('comment'),
    )
    this.rows = this.sheetJson
      .map(val => val.slice(0, this.rowLastIndex + 1))
      .slice(3, this.sheetJson.length)

    this.headers = [
      {
        key: 'slNo',
        index: 0,
      },
      {
        key: 'name',
        index: this.sheetJson[1].findIndex(val =>
          String(val).toLowerCase().split(' ').includes('name'),
        ),
      },
      {
        key: 'comments',
        index: this.sheetJson[2].findIndex(val =>
          String(val).toLowerCase().split(' ').includes('comment'),
        ),
      },
    ]
  }

  comments() {
    const organizedJson = []
    for (let i = 0; i < this.rows.length; i++) {
      const obj = {}
      const row = this.rows[i]
      for (let j = 0; j < this.headers.length; j++) {
        const key = this.headers[j]?.key
        const headerIndex = this.headers[j]?.index
        const athleteName = String(row[headerIndex])
          .toLowerCase()
          .split(' ')
          .filter(f => f)
          .join(' ')

        if (
          row[headerIndex] &&
          String(row[headerIndex]).toLowerCase() !== 'name'
        ) {
          if (key === 'name') {
            obj['athleteName'] = athleteName
          } else obj[key] = row[headerIndex]
        }
      }
      if (obj.hasOwnProperty('comments') && obj.hasOwnProperty('athleteName'))
        organizedJson.push(obj)
    }
    return organizedJson.filter(val => val?.slNo)
  }
}
