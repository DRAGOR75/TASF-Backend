export function convertTolowercase(str: string) {
  return String(str).trim().replaceAll('-', '_').toLowerCase()
}
export function coachSplitter(str: string) {
  return str
    .split(/\s*(?: and |&|\/|,)\s*/)
    .map(coach => coach.trim().toLowerCase())
    .filter(coach => coach)
}
