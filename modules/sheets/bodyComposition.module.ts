import { convertTolowercase } from '../../utils'
export class BodyComposition {
  sheetJson: any[]
  headers: any[]
  rows: any[]
  constructor(sheetJson) {
    this.sheetJson = sheetJson
    this.headers = Array.from(
      new Set(
        this.sheetJson[2].map((val, ind) => {
          const headerVal = convertTolowercase(val).replaceAll(' ', '')

          if (
            headerVal.includes('slno.') ||
            headerVal.includes('bmi') ||
            headerVal.includes('supplementation')
          ) {
            return { key: headerVal, index: ind }
          }
        }),
      ),
    ).filter(value => value !== undefined)

    this.rows = this.sheetJson.slice(3, this.sheetJson.length)
  }

  getBMIAndSupplementationReport() {
    const organizedJson = []

    for (let i = 0; i < this.rows.length; i++) {
      const obj: any = {}
      const row = this.rows[i]
      for (let j = 0; j < this.headers.length; j++) {
        const headerVal = this.headers[j]
        const name = row[0]
        const headerIndex = headerVal?.index
        const headerKeyVal = headerVal?.key
        const rowVal = row[headerIndex]
        if (headerKeyVal === 'slno.') {
          obj['slNo'] = Number(rowVal)
        }
        obj['name'] = convertTolowercase(name)
        obj[headerKeyVal] = rowVal
      }
      organizedJson.push(obj)
    }

    return organizedJson.filter(val => val.slNo)
  }
}
