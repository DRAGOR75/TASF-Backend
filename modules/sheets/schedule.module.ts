import { convertTolowercase } from '../../utils'

export class CentreSchedule {
  sheetJson: any[]
  focusGroupScheduleArr: any[]
  grassRootScheduleArr: any[]
  focusHeader: any[]
  grassRootHeader: any[]
  grassRootIndex: number
  shift: any[]
  days: any[]
  constructor(sheetJson: any[]) {
    this.sheetJson = sheetJson
    this.shift = ['morning', 'evening']
    this.days = [
      'monday',
      'tuesday',
      'wednesday',
      'thursday',
      'friday',
      'saturday',
      'sunday',
    ]
    this.focusHeader = this.sheetJson
      .filter(val =>
        convertTolowercase(val).replaceAll(' ', '').includes('day'),
      )[0]
      .map((val: string) => convertTolowercase(val).replaceAll(' ', ''))
    this.grassRootHeader = this.sheetJson
      .filter(val => convertTolowercase(val[0]) === 'centre')[0]
      .map((val: string) => convertTolowercase(val).replaceAll(' ', ''))

    this.grassRootIndex = this.sheetJson.findIndex(val =>
      convertTolowercase(val[0]).includes('grassroot'),
    )

    this.focusGroupScheduleArr = this.sheetJson.slice(
      2,
      this.grassRootIndex - 2,
    )
    this.grassRootScheduleArr = this.sheetJson.slice(
      this.grassRootIndex + 3,
      this.sheetJson.length,
    )
  }

  athleteCentre() {
    const centreIndex = this.grassRootHeader.findIndex(val =>
      val.includes('centre'),
    )

    const centres = this.grassRootScheduleArr.map(val =>
      convertTolowercase(val[centreIndex]),
    )

    centres.push('focusgroup')
    return Array.from(new Set(centres))
  }

  grassRootSchedule() {
    const schedule = []

    for (let i = 0; i < this.grassRootScheduleArr.length; i++) {
      const grassRootRows = this.grassRootScheduleArr[i]
      for (let j = 1; j < this.grassRootHeader[i].length; j++) {
        const centre = convertTolowercase(this.grassRootScheduleArr[i][0])
        if (convertTolowercase(this.grassRootHeader[i][j]) !== '') {
          const timeIndex = (j - 1) % 2 // alternating between 0 (morning) and 1 (evening)
          const dayIndex = Math.floor((j - 1) / 2) // calculating day based on column index
          const row = grassRootRows[j]
          schedule.push({
            centre,
            day: this.days[dayIndex],
            time: this.shift[timeIndex],
            schedule: convertTolowercase(row),
          })
        }
      }
    }

    return schedule
  }

  focusGroupSchedule() {
    const dayIndex = this.focusHeader.findIndex(val => val.includes('day'))
    const timeIndex = this.focusHeader.findIndex(val => val.includes('time'))
    const scheduleIndex = this.focusHeader.findIndex(val =>
      val.includes('schedule'),
    )
    return this.focusGroupScheduleArr.map(row => ({
      day: convertTolowercase(row[dayIndex]),
      time: convertTolowercase(row[timeIndex]).replaceAll('_', '-'),
      schedule: convertTolowercase(row[scheduleIndex]),
      centre: 'focusgroup',
    }))
  }

  allSchedules() {
    const grassRootSchedule = this.grassRootSchedule()
    const focusSchedule = this.focusGroupSchedule()
    return [focusSchedule, grassRootSchedule].flat()
  }
}
