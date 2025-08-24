import {
  convertSerialToDate,
  convertTolowercase,
  replaceWithZero,
} from '../../utils'
export class GrassRootWeeklyCompetitionSheet {
  sheetJson: any[]
  headers: any[]
  rows: any[]
  constructor(sheetJson: any[]) {
    this.sheetJson = sheetJson
    this.headers = this.sheetJson[0].map((val, ind) => {
      return {
        key: Number.isInteger(Number(val))
          ? convertSerialToDate(val)
          : String(val)
              .toLowerCase()
              .split(' ')
              .filter(val => val)
              .join('_'),
        index: ind,
      }
    })
    this.rows = this.sheetJson.filter(
      val =>
        val[0] &&
        Number.isInteger(Number(val[0])) &&
        val.filter(filtered =>
          convertTolowercase(String(filtered)).includes('focusgroup'),
        ).length === 0,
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
    const requiredHeader = this.headers.filter(
      val =>
        /^\d{2}[\/-]\d{2}[\/-]\d{4}$/.test(val?.key) ||
        val?.key.includes('name'),
    )
    const organizedJson = []
    const slNoIndex = this.headers.find(val => val?.key === 'sl_num')?.index
    for (let i = 0; i < this.rows.length; i++) {
      const rows = this.rows[i]
      for (let j = 0; j < requiredHeader.length; j++) {
        const obj = {}
        const key = requiredHeader[j]?.key
        const index = requiredHeader[j]?.index
        const rowValue = rows[index]
        const nameIndex = requiredHeader.find(val =>
          val?.key.includes('name'),
        )?.index

        const athleteName = String(rows[nameIndex])
          .toLowerCase()
          .split(' ')
          .filter(f => f)
          .join(' ')
        const birthIndex = this.headers.findIndex(val =>
          String(val?.key).toLowerCase().includes('dob'),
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
        const coach = convertTolowercase(rows[coachIndex])
          .replaceAll('trainswith', '')
          .split('/')
        if (key !== 'name') {
          obj['slNo'] = Number(rows[slNoIndex])
          obj['athleteName'] = athleteName
          obj['dob'] = convertSerialToDate(rows[birthIndex])
          obj['coach'] = coach
          obj['centre'] = convertTolowercase(rows[centreIndex])
          obj['ifsc_category'] = convertTolowercase(rows[ifscIndex]).replaceAll(
            '-',
            '_',
          )
          obj['national_category'] = convertTolowercase(
            rows[nationalIndex],
          ).replaceAll('-', '_')
          obj['group'] = 'grassroot'
          obj['competitionDate'] = convertSerialToDate(key)
          obj['point'] = replaceWithZero(rowValue)
          organizedJson.push(obj)
        }
      }
    }
    return organizedJson.filter(val => val?.slNo)
  }
}
