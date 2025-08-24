import {
  convertSerialToDate,
  convertTolowercase,
  replaceWithZero,
} from '../../utils'
export class FocusGroupWeeklyCompetitionSheet {
  sheetJson: any[]
  headers: any[]
  rows: any[]
  constructor(sheetJson: any[]) {
    this.sheetJson = sheetJson
    this.headers = this.sheetJson[0].map((val, ind) => ({
      key: convertTolowercase(val).replaceAll(' ', ''),
      index: ind,
    }))
    this.rows = this.sheetJson.filter(
      val => val[0] && Number.isInteger(Number(val[0])),
    )
  }

  athleteCentre() {
    const categoryType = 'center'

    const centreIndex = this.headers.findIndex(header =>
      header.key.includes(categoryType),
    )

    const centres = this.rows.map(athlete =>
      convertTolowercase(athlete[centreIndex]),
    )

    return Array.from(new Set(centres))
  }
  coachDetails() {
    const categoryType = 'instructor'

    const coachIndex = this.headers.findIndex(header =>
      header.key.includes(categoryType),
    )

    const coach = this.rows.map(athlete =>
      convertTolowercase(athlete[coachIndex])
        .replaceAll('trainswith', '')
        .split('/'),
    )
    return Array.from(new Set(coach.flat())).filter(val => val)
  }
  competitionRecords() {
    const requiredHeader = this.headers.filter(
      val => !Number.isNaN(Number(val?.key)) || val?.key.includes('name'),
    )
    const slNoIndex = this.headers.find(val => val?.key === 'slno')?.index
    const nameIndex = requiredHeader.find(val =>
      val?.key.includes('name'),
    )?.index
    const birthIndex = this.headers.findIndex(val =>
      String(val?.key).toLowerCase().includes('dob'),
    )
    const centreIndex = this.headers.findIndex(val => val?.key === 'center')
    const ifscIndex = this.headers.findIndex(val =>
      String(val?.key).toLowerCase().includes('ifsc'),
    )
    const nationalIndex = this.headers.findIndex(val =>
      String(val?.key).toLowerCase().includes('national'),
    )
    const coachIndex = this.headers.findIndex(val => val?.key === 'instructor')
    const organizedJson = []
    for (let i = 0; i < this.rows.length; i++) {
      const rows = this.rows[i]
      for (let j = 0; j < requiredHeader.length; j++) {
        const obj = {}
        const key = requiredHeader[j]?.key
        const index = requiredHeader[j]?.index
        const rowValue = rows[index]
        const athleteName = String(rows[nameIndex])
          .toLowerCase()
          .split(' ')
          .filter(f => f)
          .join(' ')

        const coach = convertTolowercase(rows[coachIndex])
          .replaceAll('trainswith', '')
          .split('/')

        if (key !== 'name' && rows[slNoIndex]) {
          obj['slNo'] = Number(rows[slNoIndex])
          obj['athleteName'] = athleteName
          obj['dob'] = convertSerialToDate(rows[birthIndex])
          obj['competitionDate'] = convertSerialToDate(Number(key))
          obj['coach'] = coach
          obj['centre'] = convertTolowercase(rows[centreIndex])
          obj['ifsc_category'] = convertTolowercase(rows[ifscIndex]).replaceAll(
            '-',
            '_',
          )
          obj['national_category'] = convertTolowercase(
            rows[nationalIndex],
          ).replaceAll('-', '_')
          obj['centre'] = convertTolowercase(rows[centreIndex])
          obj['group'] = 'focus-group'
          obj['point'] = replaceWithZero(rowValue)
          organizedJson.push(obj)
        }
      }
    }
    return organizedJson
  }
}
