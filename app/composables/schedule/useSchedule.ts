import { toast } from 'vue-sonner'
import { EMPLOYEE_SCHEDULE_FILTER_PREFIX, EmployeeScheduleEndpoints } from '~/features/schedule'
import { CalendarType } from '~/types'
import type {
  CalendarEntry,
  CalendarEntryPayload,
  ScheduleEvent,
  ScheduleEventPayload,
  User,
} from '~/types'
import type { PaginatedResult } from '~/types/api/pagination.types'
import { toastSuccessStyle, toastErrorStyle } from '~/utils/toast'
import { dateRangeQuery, toDateOnly, toTimeOnly } from '~/utils/calendarEntry'

const events = ref<ScheduleEvent[]>([])
const isLoading = ref(false)
const lastRange = ref<{ from: string; to: string } | null>(null)

function hasTimes(type: CalendarType) {
  return type === CalendarType.WORK
}

function toScheduleEvent(entry: CalendarEntry): ScheduleEvent {
  const date = toDateOnly(entry.date)
  const endDate = toDateOnly(entry.end_date) || date

  return hasTimes(entry.type)
    ? {
        uuid: entry.uuid,
        type: entry.type,
        date,
        start_time: toTimeOnly(entry.start_time),
        end_time: toTimeOnly(entry.end_time),
        date_from: '',
        date_to: '',
        notes: entry.description ?? undefined,
      }
    : {
        uuid: entry.uuid,
        type: entry.type,
        date: '',
        start_time: '',
        end_time: '',
        date_from: date,
        date_to: endDate,
        notes: entry.description ?? undefined,
      }
}

function toPayload(event: ScheduleEventPayload): CalendarEntryPayload {
  return hasTimes(event.type)
    ? {
        type: event.type,
        date: event.date,
        end_date: null,
        start_time: event.start_time,
        end_time: event.end_time,
        description: event.notes ?? null,
      }
    : {
        type: event.type,
        date: event.date_from,
        end_date: event.date_to,
        start_time: null,
        end_time: null,
        description: event.notes ?? null,
      }
}

export function useSchedule() {
  const { $api } = useNuxtApp()
  const api = $api as typeof $fetch
  const { user } = useAuth()

  async function currentUserUuid(): Promise<string> {
    if (user.value?.uuid) return user.value.uuid
    const me = await api<User>('/user/user-info')
    user.value = me
    return me.uuid
  }

  async function fetchEvents(from?: string, to?: string) {
    const range = from && to ? { from, to } : lastRange.value
    if (!range) return
    lastRange.value = range

    try {
      isLoading.value = true
      const response = await api<PaginatedResult<CalendarEntry>>(EmployeeScheduleEndpoints.MY, {
        query: dateRangeQuery(EMPLOYEE_SCHEDULE_FILTER_PREFIX, range.from, range.to),
      })
      events.value = response.data.map(toScheduleEvent)
    } finally {
      isLoading.value = false
    }
  }

  async function addEvent(payload: ScheduleEventPayload) {
    try {
      const created = await api<CalendarEntry>(EmployeeScheduleEndpoints.BASE, {
        method: 'POST',
        body: toPayload(payload),
      })
      await api(EmployeeScheduleEndpoints.USERS(created.uuid), {
        method: 'PATCH',
        body: { users: [await currentUserUuid()] },
      })
      await fetchEvents()
      toast.success('Wpis został dodany', { style: toastSuccessStyle })
    } catch {
      toast.error('Błąd podczas dodawania wpisu', { style: toastErrorStyle })
    }
  }

  async function updateEvent(uuid: string, payload: ScheduleEventPayload) {
    try {
      await api(EmployeeScheduleEndpoints.DETAILS(uuid), {
        method: 'PUT',
        body: toPayload(payload),
      })
      await fetchEvents()
      toast.success('Wpis został zaktualizowany', { style: toastSuccessStyle })
    } catch {
      await fetchEvents()
      toast.error('Błąd podczas aktualizacji', { style: toastErrorStyle })
    }
  }

  async function deleteEvent(uuid: string) {
    try {
      await api(EmployeeScheduleEndpoints.DETAILS(uuid), { method: 'DELETE' })
      events.value = events.value.filter((e) => e.uuid !== uuid)
      toast.success('Wpis został usunięty', { style: toastSuccessStyle })
    } catch {
      toast.error('Błąd podczas usuwania', { style: toastErrorStyle })
    }
  }

  return { events, isLoading, fetchEvents, addEvent, updateEvent, deleteEvent }
}
