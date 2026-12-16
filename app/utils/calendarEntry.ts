import type { CalendarEntry } from '~/types'

export const ALL_RECORDS_PER_PAGE = 1000

export function toDateOnly(value?: string | null): string {
  return value ? value.slice(0, 10) : ''
}

export function toTimeOnly(value?: string | null): string {
  return value ? value.slice(0, 5) : ''
}

export function dateRangeQuery(prefix: string, from: string, to: string) {
  return {
    [`${prefix}[date_from]`]: from,
    [`${prefix}[date_to]`]: to,
    perPage: ALL_RECORDS_PER_PAGE,
  }
}

export function entryStart(entry: CalendarEntry): string {
  const date = toDateOnly(entry.date)
  return entry.start_time ? `${date}T${toTimeOnly(entry.start_time)}` : date
}

export function entryEnd(entry: CalendarEntry): string {
  const date = toDateOnly(entry.end_date ?? entry.date)
  return entry.end_time ? `${date}T${toTimeOnly(entry.end_time)}` : date
}

export function personName(person?: { first_name: string; last_name: string } | null): string {
  return person ? `${person.first_name} ${person.last_name}` : ''
}

export function todayIso(): string {
  return new Date().toISOString().slice(0, 10)
}
