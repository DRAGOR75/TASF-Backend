import { convertTolowercase } from '../../utils'

export class GrassrootCategories {
  sheetJson: any[]
  ifscIndex: number
  nationalIndex: number
  ifscCategory: any[]
  nationalCategory: any[]
  rows: any[]
  constructor(sheetJson: any[]) {
    this.sheetJson = sheetJson
    this.rows = this.sheetJson.slice(2, this.sheetJson.length)

    this.ifscIndex = this.sheetJson[0].findIndex(val =>
      String(val).toLowerCase().includes('ifsc'),
    )
    this.nationalIndex = this.sheetJson[0].findIndex(val =>
      String(val).toLowerCase().includes('national'),
    )

    this.ifscCategory = this.rows
      .map(val => {
        return {
          age: String(val[this.ifscIndex]),
          category: convertTolowercase(String(val[this.ifscIndex + 1])),
          type: 'ifsc',
          group: 'grassroot',
        }
      })
      .filter(val => val?.age && val?.category)
    this.nationalCategory = this.rows
      .map(val => {
        return {
          age: String(val[this.nationalIndex]),
          group: 'grassroot',
          type: 'national',
          category: convertTolowercase(String(val[this.nationalIndex + 1])),
        }
      })
      .filter(val => val?.age && val?.category)
  }

  allCategories() {
    return [this.nationalCategory, this.ifscCategory].flat()
  }
}
