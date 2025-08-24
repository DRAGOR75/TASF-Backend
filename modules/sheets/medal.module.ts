import * as XLSX from 'xlsx'
import { convertTolowercase } from '../../utils'
export class MedalTally {
  sheetJson: any[]
  categoryType: { ifsc: string; national: string }
  years: any[]
  leagues: any[]
  headerIndex: any[]
  requiredHeaders: any[]
  currentLeague: string
  rows: any[]
  constructor(sheetJson: any[]) {
    this.rows = sheetJson.slice(3, sheetJson.length)
    this.requiredHeaders = ['name', 'gold', 'silver', 'bronze']
    this.sheetJson = sheetJson
    this.categoryType = { ifsc: 'ifsc', national: 'national' }
    this.years = Array.from(
      new Set(
        this.sheetJson[0]
          .map(val => String(val).match(/\b\d{4}\b/))
          .filter(Boolean)
          .map(match => Number(match[0])),
      ),
    )
    this.currentLeague = ''
    this.leagues = this.sheetJson[0].map((val, index) => {
      const belowRow = this.sheetJson[1][index]
        .trim()
        .toLowerCase()
        .replace(/\s+/g, '_')
      const leagueName = val
        .trim()
        .toLowerCase()
        .replace(/\s+\d{4}/, '')
        .replace(/\s+/g, '_')

      if (leagueName) {
        this.currentLeague = leagueName
      }

      return leagueName === '' && belowRow !== ''
        ? this.currentLeague + '_' + belowRow
        : leagueName === '' && belowRow === ''
          ? ''
          : leagueName !== '' && belowRow !== ''
            ? leagueName + '_' + belowRow
            : leagueName
    })

    this.headerIndex = this.sheetJson[2]
      .map((val, index) =>
        this.requiredHeaders.includes(String(val).toLowerCase().trim())
          ? { key: String(val).toLowerCase().trim(), index }
          : val.toLowerCase().includes('ifsc') ||
              String(val).toLowerCase().includes('national')
            ? { key: String(val).toLowerCase().trim(), index }
            : null,
      )
      .filter(index => index !== null)
  }

  leagueDetails() {
    const organizedJson = []
    for (let i = 0; i < this.rows.length; i++) {
      let obj = {}
      let currentYear = 0
      let currentLeague = ''
      const row = this.rows[i]
      for (let j = 0; j < this.headerIndex.length; j++) {
        const headerInd = this.headerIndex[j].index
        const key = String(this.headerIndex[j].key)
          .toLowerCase()
          .includes('ifsc')
          ? 'ifsc_category'
          : String(this.headerIndex[j].key).toLowerCase().includes('national')
            ? 'national_category'
            : this.headerIndex[j].key

        const rowValue = row[headerInd]
        const leagueName = this.leagues[headerInd]
        const year = Number(
          this.sheetJson[0][headerInd]
            .split(' ')
            .filter(val => Number.isInteger(Number(val)))
            .join(''),
        )
        const years = Array.from(
          new Set(
            this.sheetJson[0].map(val =>
              Number(
                String(val)
                  .split(' ')
                  .filter(val => Number.isInteger(Number(val)))
                  .join(''),
              ),
            ),
          ),
        ).filter(val => val !== 0)

        const athleteName = String(row[1]).toLowerCase()

        const ifscArr = this.headerIndex.filter(val =>
          String(val.key).includes('ifsc'),
        )
        const nationalArr = this.headerIndex.filter(val =>
          String(val.key).includes('national'),
        )

        obj['athleteName'] = athleteName
        obj['slNo'] = row[0]

        if (headerInd !== 0) {
          if (currentLeague === '' && leagueName !== '') {
            obj['leagueName'] = leagueName
            obj[key] = String(rowValue).trim() !== '' ? rowValue : 0
            obj['year'] = year
            const ifscIndex =
              ifscArr[years.findIndex(val => val === year)].index
            const nationalIndex =
              nationalArr[years.findIndex(val => val === year)].index
            obj['ifsc_category'] = convertTolowercase(
              row[ifscIndex],
            ).replaceAll('-', '_')
            obj['national_category'] = convertTolowercase(
              row[nationalIndex],
            ).replaceAll('-', '_')
            currentLeague = leagueName
            currentYear = year
          } else if (currentLeague !== '' && leagueName === '') {
            obj['leagueName'] = currentLeague
            obj[key] = String(rowValue).trim() !== '' ? rowValue : 0
            obj['year'] = currentYear
            const ifscIndex =
              ifscArr[years.findIndex(val => val === currentYear)].index
            const nationalIndex =
              nationalArr[years.findIndex(val => val === currentYear)].index
            obj['ifsc_category'] = convertTolowercase(
              row[ifscIndex],
            ).replaceAll('-', '_')
            obj['national_category'] = convertTolowercase(
              row[nationalIndex],
            ).replaceAll('-', '_')
          } else if (
            currentLeague !== '' &&
            leagueName !== '' &&
            currentLeague !== leagueName
          ) {
            organizedJson.push(obj)
            obj = {}

            obj['slNo'] = row[0]
            obj['athleteName'] = athleteName
            obj['leagueName'] = leagueName
            obj[key] = String(rowValue).trim() !== '' ? rowValue : 0
            currentLeague = leagueName

            if (year !== 0) {
              currentYear = year
              obj['year'] = currentYear
              const ifscIndex =
                ifscArr[years.findIndex(val => val === currentYear)].index
              const nationalIndex =
                nationalArr[years.findIndex(val => val === currentYear)].index
              obj['ifsc_category'] = convertTolowercase(
                row[ifscIndex],
              ).replaceAll('-', '_')
              obj['national_category'] = convertTolowercase(
                row[nationalIndex],
              ).replaceAll('-', '_')
            } else {
              obj['year'] = currentYear
              const ifscIndex =
                ifscArr[years.findIndex(val => val === currentYear)].index
              const nationalIndex =
                nationalArr[years.findIndex(val => val === currentYear)].index
              obj['ifsc_category'] = convertTolowercase(
                row[ifscIndex],
              ).replaceAll('-', '_')
              obj['national_category'] = convertTolowercase(
                row[nationalIndex],
              ).replaceAll('-', '_')
            }
          }
          if (j === this.headerIndex.length - 1) {
            organizedJson.push(obj)
          }
        }
      }
    }
    return organizedJson.filter(val => val?.slNo)
  }
}
