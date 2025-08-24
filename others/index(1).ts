export function excelDateToJSDate(excelDate) {
  // Excel's base date is January 1, 1900
  const baseDate = new Date(1900, 0, 1)
  // Add the number of days (Excel date value) to the base date
  const jsDate = new Date(
    baseDate.getTime() + (excelDate - 1) * 24 * 60 * 60 * 1000,
  )
  // Format the date to MM/DD/YYYY
  const day = jsDate.getDate().toString().padStart(2, '0')
  const month = (jsDate.getMonth() + 1).toString().padStart(2, '0')
  const year = jsDate.getFullYear()
  return `${month}/${day}/${year}`
}
