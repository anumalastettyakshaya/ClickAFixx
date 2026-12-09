export const REPORTS_STORAGE_KEY = 'clickafix_reports'

export function readReports() {
  const storedReports = localStorage.getItem(REPORTS_STORAGE_KEY)
  if (storedReports === null) return []

  const reports = JSON.parse(storedReports)
  if (!Array.isArray(reports)) {
    throw new Error('Saved reports could not be read. Please clear the ClickaFix report data and try again.')
  }
  return reports
}

export function writeReports(reports) {
  localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(reports))
}
