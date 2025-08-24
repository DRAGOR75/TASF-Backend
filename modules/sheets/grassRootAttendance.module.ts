import { convertSerialToDate, convertTolowercase } from '../../utils'
import { months } from '../../constants'

export class GrassRootMasterSheetAttendance {
  sheetJson: any[]
  headers: any[]
  rows: any[]
  months: any[]
  currentYear: any
  constructor(sheetJson: any[]) {
    this.currentYear = new Date().getFullYear()
    this.months = months
    this.sheetJson = sheetJson
    this.headers = this.sheetJson[0].map(val =>
      convertTolowercase(val).replaceAll(' ', ''),
    )
    this.rows = this.sheetJson.filter(
      val => val[0] && Number.isInteger(Number(val[0])),
    )
  }

  athleteCentre() {
    const categoryType = 'centre'

    const centreIndex = this.headers.findIndex(header =>
      header.includes(categoryType),
    )

    const centres = this.rows.map(athlete =>
      convertTolowercase(athlete[centreIndex]),
    )

    return Array.from(new Set(centres))
  }
  coachDetails() {
    const categoryType = 'instructor'

    const coachIndex = this.headers.findIndex(header =>
      header.includes(categoryType),
    )

    const coach = this.rows.map(athlete =>
      convertTolowercase(athlete[coachIndex])
        .replaceAll('trainswith', '')
        .split('/'),
    )
    return Array.from(new Set(coach.flat())).filter(val => val)
  }

  athleteDetails() {
    const athleteKeys = this.headers

    const slIndex = athleteKeys.findIndex(val => val === 'slno')

    const nameIndex = athleteKeys.findIndex(val => val === 'name')
    const coachIndex = athleteKeys.findIndex(val => val === 'instructor')
    const centreIndex = athleteKeys.findIndex(val => val === 'centre')
    const dobIndex = athleteKeys.findIndex(val => val.includes('dob'))
    const genderIndex = athleteKeys.findIndex(val => val === 'gender')

    const athletes = this.rows.map(athlete => {
      const gender = convertTolowercase(
        athlete[genderIndex] ? athlete[genderIndex] : 'other',
      )

      const dob = convertSerialToDate(athlete[dobIndex])
      return {
        sl_no: Number(athlete[slIndex]),
        athlete_name: String(athlete[nameIndex])
          .toLowerCase()
          .split(' ')
          .filter(v => v)
          .join(' '),
        coach: convertTolowercase(String(athlete[coachIndex]))
          .replaceAll('trainswith', '')
          .split('/'),
        date_of_birth: dob,
        centre: convertTolowercase(String(athlete[centreIndex])),
        group: 'grassroot',

        gender,
      }
    })
    return athletes.flat().filter(value => value?.sl_no)
  }

  attendance() {
    const organizedJson = []

    const dobIndex = this.headers.findIndex(val => val === 'dob')
    const slNoIndex = this.headers.findIndex(val => {
      return (
        convertTolowercase(val).replaceAll(' ', '').replaceAll(' ', '') ===
        'slno'
      )
    })
    const ifscIndex = this.headers.findIndex(val =>
      String(val).toLowerCase().includes('ifsc'),
    )
    const nationalIndex = this.headers.findIndex(val =>
      String(val).toLowerCase().includes('national'),
    )
    for (let i = 0; i < this.rows.length; i++) {
      const row = this.rows[i]
      for (let j = 0; j < this.headers.length; j++) {
        const rowValue = row[j]
        const dob = row[dobIndex]
        const headerValue = String(this.headers[j])
        headerValue.trim().toLowerCase()

        const isIncludeMonth = this.months.includes(headerValue)
        const athleteName = String(row[1]).toLowerCase()
        if (isIncludeMonth) {
          const monthIndex = this.months.findIndex(val => val === headerValue)
          const attendance = row
            .map(val => String(val).toLowerCase().replaceAll(' ', ''))
            .includes('focusgrp')
            ? null
            : Number(
                String(rowValue)
                  .split('')
                  .filter(val => Number.isInteger(Number(val)))
                  .join(''),
              )
          if (attendance !== null) {
            const obj = {}
            obj['slNo'] = Number(row[slNoIndex])
            obj['athleteName'] = String(athleteName)
            obj['attendance'] = attendance || 0
            obj['group'] = 'grassroot'
            obj['month'] = monthIndex
            obj['date_of_birth'] = convertSerialToDate(dob)
            obj['year'] = this.currentYear
            obj['ifsc_category'] = convertTolowercase(
              String(row[ifscIndex]),
            ).replaceAll('-', '_')
            obj['national_category'] = convertTolowercase(
              String(row[nationalIndex]),
            ).replaceAll('-', '_')
            organizedJson.push(obj)
          }
        }
      }
    }

    return organizedJson.filter(val => val?.slNo)
  }
}
