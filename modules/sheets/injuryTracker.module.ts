import XLSX from 'xlsx'
export class InjuryUpdate {
  sheetJson: any[]
  headers: any[]
  athletesRows: any[]
  coachesRows: any[]
  coachStartIndex: number
  constructor(sheetJson) {
    this.sheetJson = sheetJson
    this.coachStartIndex = this.sheetJson.findIndex(val =>
      String(val[0]).toLowerCase().includes('instructors'),
    )
    this.headers = [
      {
        key: 'name',
        index: this.sheetJson[0].findIndex(val =>
          String(val).toLowerCase().includes('name'),
        ),
      },
      {
        key: 'lastUpdate',
        index: this.sheetJson[0].filter(item => Number(item) !== 0).length - 1,
      },
    ]

    this.athletesRows = this.sheetJson.slice(3, this.coachStartIndex)
    this.coachesRows = this.sheetJson.slice(
      this.coachStartIndex + 1,
      this.sheetJson.filter(val => val[0]).length,
    )
  }

  injuryUpdate() {
    const organizedJson = []
    const allData = [this.athletesRows, this.coachesRows].flat()
    for (let i = 0; i < allData.length; i++) {
      const row = allData[i]
      const obj = {}
      for (let j = 0; j < this.headers.length; j++) {
        const key = this.headers[j]?.key
        const headerIndex = this.headers[j]?.index
        const rowValue = row[headerIndex]
        const nameArr =
          key === 'name'
            ? String(rowValue)
                .toLowerCase()
                .split(' ')
                .filter(f => f)
            : []
        const lastName = nameArr.length === 1 ? '' : nameArr[nameArr.length - 1]

        const firstName =
          nameArr.length === 1
            ? nameArr[0]
            : nameArr.slice(0, nameArr.length - 1).join(' ')

        if (key === 'name') {
          obj['firstName'] = firstName
          obj['lastName'] = lastName
        } else obj[key] = rowValue
      }
      organizedJson.push(obj)
    }

    return organizedJson
  }
}
