const dateOnly = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium' })
const dateAndTime = new Intl.DateTimeFormat(undefined, {
  dateStyle: 'medium',
  timeStyle: 'short',
})
const timeOnly = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit' })

function toDate(timestamp: string): Date | null {
  const date = new Date(timestamp)
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatDate(timestamp: string): string {
  const date = toDate(timestamp)
  return date === null ? timestamp : dateOnly.format(date)
}

export function formatDateTime(timestamp: string): string {
  const date = toDate(timestamp)
  return date === null ? timestamp : dateAndTime.format(date)
}

export function formatTime(timestamp: string): string {
  const date = toDate(timestamp)
  return date === null ? '' : timeOnly.format(date)
}
