import { Request } from 'express'
import { convertSerialToDate, convertTolowercase } from '../../utils'
import * as XLSX from 'xlsx'
export class PersonalDetails {
  sheetJson: any[]
  constructor(sheetJson: any[]) {
    this.sheetJson = sheetJson
  }

  athleteCentre() {
    const rowLength = this.sheetJson[1].filter((f: any) => f).length
    const centreIndex = this.sheetJson[1]
      .filter((f: any) => f)
      .map((v: any) => convertTolowercase(String(v)))
      .findIndex((i: string | string[]) => i.includes('centre'))

    const centreList = this.sheetJson
      .slice(1, this.sheetJson.length)
      .filter(f => f[0])
      .map(v => convertTolowercase(v.slice(0, rowLength)[centreIndex]))
    return [...new Set(centreList)]
  }

  personalDetails() {
    const headers = this.sheetJson[1].map(v =>
      String(v)
        .split(' ')
        .filter(f => f)
        .join('_')
        .replaceAll("'s", '')
        .toLowerCase(),
    )
    const rows = this.sheetJson.slice(2, this.sheetJson.length)
    const organizedJson = []

    for (let i = 0; i < rows.length; i++) {
      const obj = {}
      const row = rows[i]

      for (let h = 0; h < headers.length; h++) {
        const key = headers[h]
        const value = row[h]
        if (key === 'name') {
          const athleteName = String(value)
            .toLowerCase()
            .split(' ')
            .filter(v => v)
            .join(' ')
          obj['athlete_name'] = athleteName
        } else if (key.includes('contact_no')) {
          obj['contact_no'] = String(value).split('/')
        } else if (key.includes('centre')) {
          obj[key] = String(value).replaceAll(' ', '')
        } else if (key.includes('sl_no')) {
          obj['sl_no'] = Number(value)
        } else if (
          key.includes('date_of_birth') ||
          key.includes('valid_till') ||
          key.includes('date_of_issue')
        ) {
          obj[key] = convertSerialToDate(value)
        } else {
          obj[key] = String(value)
            .split(' ')
            .filter(f => f)
            .join(' ')
            .toLowerCase()
        }
      }
      organizedJson.push(obj)
    }
    return organizedJson.filter(val => val?.sl_no)
  }
}
