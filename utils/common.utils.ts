import { sql } from 'drizzle-orm'
import { MINIO_CONFIG } from '../config'
import { s3 } from './upload.utils'
import {
  athleteCentre,
  athletesPersonalInfo,
  coach,
  monthlyCompetition,
  weeklyCompetition,
} from '../database/postgres/models'

function isSnakeCase(key) {
  return key.includes('_')
}

function snakeToCamel(snakeStr) {
  return snakeStr
    .toLowerCase()
    .replace(/_([a-z])/g, (_, letter) => letter.toUpperCase())
}

function convertKeysToCamelCase(obj) {
  if (Array.isArray(obj)) {
    return obj.map(item => convertKeysToCamelCase(item))
  } else if (obj !== null && typeof obj === 'object') {
    return Object.keys(obj).reduce((acc, key) => {
      const camelKey = isSnakeCase(key) ? snakeToCamel(key) : key
      acc[camelKey] = convertKeysToCamelCase(obj[key])
      return acc
    }, {})
  }
  return obj
}

export function replaceWithZero(value) {
  if (
    value === null ||
    value === 'Ab' ||
    !value ||
    Number.isNaN(Number(value))
  ) {
    return 0
  } else if (/^\s*$/.test(String(value))) {
    return 0
  } else {
    return Number(value)
  }
}
function mergePersonalDetails(arr1, arr2) {
  const merged = [...arr1]

  arr2.forEach(obj2 => {
    const matchIndex = merged.findIndex(obj1 => obj1.sl_no === obj2.sl_no)
    if (matchIndex !== -1) {
      merged[matchIndex] = { ...merged[matchIndex], ...obj2 }
    } else {
      merged.push(obj2)
    }
  })

  return merged
}

function convertSerialToDate(serial) {
  const srNo = Number(serial)
  if (serial) {
    if (!Number.isNaN(srNo)) {
      const excelEpoch = new Date(1899, 11, 30)
      const date = new Date(excelEpoch.getTime() + serial * 24 * 60 * 60 * 1000)
      const day = String(date.getDate()).padStart(2, '0')
      const month = String(date.getMonth() + 1).padStart(2, '0')
      const year = date.getFullYear()
      return `${day}/${month}/${year}`
    } else {
      return String(serial).replaceAll('-', '/')
    }
  } else {
    return serial
  }
}
export function extractNumber(input) {
  if (typeof input !== 'string' || input.trim() === '') {
    return 0 // Return 0 for empty strings
  }

  // Extract all numeric characters from the input string
  const numbers = input.replace(/[^\d]/g, '')

  // If digits are found, return them as a number, otherwise return 0
  return numbers.length > 0 ? Number(numbers) : 0
}
export function convertYYYYMMDDtoDDMMYYYY(date) {
  const splittedDate = date.split(/[-\/]/)
  const year = splittedDate[0]
  const month = splittedDate[1]
  const day = splittedDate[2]
  return `${day}/${month}/${year}`
}

function mergeObjects(obj1, obj2) {
  const merged = {}

  for (const key in obj1) {
    if (obj1.hasOwnProperty(key)) {
      if (key in obj2) {
        if (
          typeof obj1[key] === 'object' &&
          typeof obj2[key] === 'object' &&
          !Array.isArray(obj1[key])
        ) {
          merged[key] = mergeObjects(obj1[key], obj2[key])
        } else if (Array.isArray(obj1[key]) && Array.isArray(obj2[key])) {
          // Merge arrays and remove duplicates
          merged[key] = [...new Set([...obj1[key], ...obj2[key]])]
        } else if (obj1[key] === obj2[key]) {
          merged[key] = obj1[key]
        } else {
          merged[key] = [obj1[key], obj2[key]]
        }
      } else {
        merged[key] = obj1[key]
      }
    }
  }

  for (const key in obj2) {
    if (obj2.hasOwnProperty(key) && !(key in obj1)) {
      merged[key] = obj2[key]
    }
  }

  return merged
}

function mergeAuthData(data) {
  return data.reduce((acc, item) => {
    const existing = acc.find(entry => entry?.id === item?.id)
    if (existing) {
      const merged = mergeObjects(existing, item)
      acc = acc.map(entry => (entry.id === item.id ? merged : entry))
    } else {
      acc.push(item)
    }
    return acc
  }, [])
}

export async function getFilePreviewUrl(path) {
  const expireDate = 60 * 60 * 24
  const parsedUrl = new URL(path)
  path = parsedUrl.pathname.split('/')

  const filePath = path.slice(2, path.length).join('/')
  const params = {
    Bucket: MINIO_CONFIG.BUCKET_NAME,
    Key: filePath,
    Expires: expireDate, // Setting expiration time
  }
  const url = await s3.getSignedUrlPromise('getObject', params)
  return url
}

function replaceInvalidBolderingValues(data) {
  if (
    data === '#N/A' ||
    data === 'Ab' ||
    data === '' ||
    data === null ||
    data === undefined
  ) {
    return '0'
  }
  return String(data)
}

function cleanLeadHoldData(value) {
  // Check if value is "#N/A", "Ab", or empty
  if (value === '#N/A' || value === 'Ab' || value === '') {
    return 0
  }
  if (typeof value === 'string' && value.includes('+')) {
    let num = Number(String(value).split('+').join(''))
    if (!isNaN(num)) {
      return num + 0.5
    }
  }
  if (typeof value === 'string') {
    const parts = value.split('(') // Split at '('
    const numStr = parts[0].trim().replace(/[^0-9]/g, '') // Get the part before '('
    const num = Number(numStr) // Convert to a number

    if (!isNaN(num)) {
      return num // Return the extracted number
    }
  }
  return Number(value)
}

function convertTimeFormat(inputValue) {
  // Helper function to pad numbers with leading zeros
  const input = String(inputValue)
  const pad = (num, length) => String(num).padStart(length, '0')

  if (input === 'Ab' || input === '' || input === '#N/A' || input === '0') {
    return '00.00.00'
  }

  // Check if input is already in mm.ss.ms format (HH.MM.SS or similar)
  const regexMMSSMS = /^\d{2}\.\d{2}\.\d{2}$/ // Matches "x.y.z" format
  if (regexMMSSMS.test(input)) {
    return input // Return the input as is
  }

  // Handle values in the format of "x.y" or similar
  const regexStandard = /^(\d+)\.(\d+)$/ // Matches "x.y" format
  const regexTwoDots = /^(\d+)\.\.(\d+)$/ // Matches "x..y" format
  const regexThreeParts = /^(\d+)\.(\d+)\.(\d+)$/ // Matches "x.y.z" format
  const regexSingleMMSS = /^(\d{1,2})\.(\d{1,2})$/ // Matches "x.y" or "01.2" or "1.02"
  const regexSingleHHMMSS = /^(\d+)\.(\d{1,2})\.(\d{1,2})$/ // Matches "x.y.z" format with HH missing
  const regexMilliseconds = /^(\d{1,2})\.(\d{3})$/ // Matches "x.yyy" format
  const regexSmallTime = /^(\d+)\.(\d{8})$/ // Matches "x.yyyyyyyy" format (up to 8 decimal places)

  // Convert "x.yyyy" or similar to "00.mm.ss"
  if (regexSmallTime.test(input)) {
    const [, minutes, milliseconds] = input.match(regexSmallTime)
    return `00.${pad(minutes, 2).slice(0, 2)}.${pad(Math.floor(parseInt(milliseconds.slice(0, 3), 10) / 10), 2).slice(0, 2)}` // Discard extra digits
  }

  // Convert "x.yyy" or similar to "00.mm.ss"
  if (regexMilliseconds.test(input)) {
    const [, minutes, milliseconds] = input.match(regexMilliseconds)
    return `00.${pad(minutes, 2).slice(0, 2)}.${pad(Math.floor(parseInt(milliseconds, 10) / 10), 2).slice(0, 2)}` // Discard extra digits
  }

  // Convert "x.y.z" or similar to "01.mm.ss"
  if (regexSingleHHMMSS.test(input)) {
    const [, hours, minutes, seconds] = input.match(regexSingleHHMMSS)
    return `${pad(hours, 2).slice(0, 2)}.${pad(minutes, 2).slice(0, 2)}.${pad(seconds, 2).slice(0, 2)}`
  }

  // Convert "x.y" or similar to "00.mm.ss"
  if (regexSingleMMSS.test(input)) {
    const [, minutes, seconds] = input.match(regexSingleMMSS)
    return `00.${pad(minutes, 2).slice(0, 2)}.${pad(seconds, 2).slice(0, 2)}`
  }

  // Convert "2.5" to "02.50.00"
  if (regexStandard.test(input)) {
    const [, minutes, seconds] = input.match(regexStandard)

    return `${pad(minutes, 2).slice(0, 2)}.${pad(seconds, 2).slice(0, 2)}.00`
  }

  // Convert "2..5" or similar to "02.00.05"
  if (regexTwoDots.test(input)) {
    const [, minutes, seconds] = input.match(regexTwoDots)
    return `${pad(minutes, 2).slice(0, 2)}.00.${pad(seconds, 2).slice(0, 2)}`
  }

  // Convert "2.5.5" or similar to "02.05.05"
  if (regexThreeParts.test(input)) {
    const [, minutes, seconds, milliseconds] = input.match(regexThreeParts)
    return `${pad(minutes, 2).slice(0, 2)}.${pad(seconds, 2).slice(0, 2)}.${pad(milliseconds, 2).slice(0, 2)}`
  }

  // If none of the above patterns matched, return as is
  return '00.00.00'
}

const dbFilters = (body = []) => {
  return body.map(val => {
    const dbSelector =
      val.field === 'athleteName' || val?.field === 'gender'
        ? athletesPersonalInfo
        : val.field === 'coach'
          ? coach
          : val.field === 'centre'
            ? athleteCentre
            : val.field === 'point'
              ? weeklyCompetition
              : ''
    if (val.operator === 'contains' && dbSelector) {
      return sql`${dbSelector[`${val.field}`]} LIKE ${'%' + String(val.value).toLowerCase() + '%'}`
    } else if (val.operator === 'notContains' && dbSelector) {
      return sql`${dbSelector[`${val.field}`]} NOT LIKE ${'%' + String(val.value).toLowerCase() + '%'}`
    } else if (val.operator === 'equals' && dbSelector) {
      return sql`${dbSelector[`${val.field}`]} = ${String(val.value).toLowerCase()}`
    } else if (val.operator === 'notEquals' && dbSelector) {
      return sql`${dbSelector[`${val.field}`]} != ${String(val.value).toLowerCase()}`
    } else if (val.operator === 'lessThan' && dbSelector) {
      return sql`${dbSelector[`${val.field}`]} < ${String(val.value).toLowerCase()}`
    } else if (val.operator === 'greaterThan' && dbSelector) {
      return sql`${dbSelector[`${val.field}`]} > ${String(val.value).toLowerCase()}`
    } else if (val.operator === 'startsWith' && dbSelector) {
      return sql`${dbSelector[`${val.field}`]} LIKE ${String(val.value).toLowerCase() + '%'}`
    } else if (val.operator === 'endsWith' && dbSelector) {
      return sql`${dbSelector[`${val.field}`]} LIKE ${'%' + String(val.value).toLowerCase()}`
    } else {
      return sql`true`
    }
  })
}
const rawFilters = (body = []) => {
  return body.map(val => {
    if (val.operator === 'contains') {
      return `"" LIKE `
    } else if (val.operator === 'notContains') {
      return `"" NOT LIKE `
    } else if (val.operator === 'equals') {
      return `"" = ""`
    } else if (val.operator === 'notEquals') {
      return `"" != ""`
    } else if (val.operator === 'lessThan') {
      return `"" < ""`
    } else if (val.operator === 'greaterThan') {
      return `"" > ""`
    } else if (val.operator === 'startsWith') {
      return `"" LIKE ""`
    } else if (val.operator === 'endsWith') {
      return `"" LIKE ""`
    } else {
      return ``
    }
  })
}

export {
  convertKeysToCamelCase,
  mergePersonalDetails,
  convertSerialToDate,
  snakeToCamel,
  isSnakeCase,
  mergeAuthData,
  mergeObjects,
  replaceInvalidBolderingValues,
  cleanLeadHoldData,
  convertTimeFormat,
  dbFilters,
  rawFilters,
}
