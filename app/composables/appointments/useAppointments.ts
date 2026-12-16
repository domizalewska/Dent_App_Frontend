import { toast } from 'vue-sonner'
import { refreshNuxtData } from 'nuxt/app'
import {
  AppointmentsEndpoints,
  appointmentsByDoctorKey,
  appointmentsByRoomKey,
  appointmentsKey,
  appointmentsTodayKey,
} from '~/features/appointments'
import { CalendarType } from '~/types'
import type { AppointmentPayload, CalendarEntry, CalendarEntryPayload } from '~/types'
import { toastSuccessStyle, toastErrorStyle } from '~/utils/toast'

const APPOINTMENT_KEYS = [
  appointmentsKey,
  appointmentsTodayKey,
  appointmentsByDoctorKey,
  appointmentsByRoomKey,
]

function toCalendarPayload(payload: AppointmentPayload): CalendarEntryPayload {
  return {
    type: CalendarType.EXAMINATION,
    date: payload.date,
    start_time: payload.start,
    end_time: payload.end,
    description: payload.description ?? null,
    room_uuid: payload.room_uuid,
    is_pregnant: payload.is_pregnant ?? false,
    dental_examinations: payload.treatment_uuid ? [payload.treatment_uuid] : [],
  }
}

export function useAppointments() {
  const { $api } = useNuxtApp()
  const api = $api as typeof $fetch

  function assignPeople(uuid: string, payload: AppointmentPayload) {
    return api(AppointmentsEndpoints.USERS(uuid), {
      method: 'PATCH',
      body: { users: [payload.doctor_uuid], patients: [payload.patient_uuid] },
    })
  }

  function refreshAll() {
    return refreshNuxtData(APPOINTMENT_KEYS)
  }

  async function addAppointment(payload: AppointmentPayload) {
    return toast.promise(
      api<CalendarEntry>(AppointmentsEndpoints.BASE, {
        method: 'POST',
        body: toCalendarPayload(payload),
      })
        .then((created) => assignPeople(created.uuid, payload))
        .then(refreshAll),
      {
        success: { message: 'Wizyta została dodana', style: toastSuccessStyle },
        error: { message: 'Błąd podczas dodawania wizyty', style: toastErrorStyle },
      },
    )
  }

  async function editAppointment(uuid: string, payload: AppointmentPayload) {
    return toast.promise(
      api(AppointmentsEndpoints.DETAILS(uuid), {
        method: 'PUT',
        body: toCalendarPayload(payload),
      })
        .then(() => assignPeople(uuid, payload))
        .then(refreshAll),
      {
        success: { message: 'Wizyta została zaktualizowana', style: toastSuccessStyle },
        error: { message: 'Błąd podczas aktualizacji wizyty', style: toastErrorStyle },
      },
    )
  }

  async function deleteRecord(uuid: string) {
    return toast.promise(
      api(AppointmentsEndpoints.DETAILS(uuid), { method: 'DELETE' }).then(refreshAll),
      {
        success: { message: 'Wizyta została usunięta', style: toastSuccessStyle },
        error: { message: 'Błąd podczas usuwania wizyty', style: toastErrorStyle },
      },
    )
  }

  return {
    addAppointment,
    editAppointment,
    deleteRecord,
  }
}
