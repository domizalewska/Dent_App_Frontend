import type { RoomType } from '~/types/schedule-room'
import type { TreatmentType } from '~/types/treatments'

export enum CalendarType {
  WORK = 'WORK',
  SICK_LEAVE = 'SICK_LEAVE',
  VACATION = 'VACATION',
  ABSENCE = 'ABSENCE',
  EXAMINATION = 'EXAMINATION',
  OTHER = 'OTHER',
}

export type PersonSummary = {
  uuid: string
  first_name: string
  last_name: string
}

export type CalendarEntry = {
  uuid: string
  type: CalendarType
  name?: string | null
  description?: string | null
  date: string
  end_date?: string | null
  start_time?: string | null
  end_time?: string | null
  no_show?: boolean
  is_pregnant?: boolean
  is_active: boolean
  room_uuid?: string | null
  room?: RoomType | null
  users?: PersonSummary[]
  patients?: PersonSummary[]
  dental_examinations?: TreatmentType[]
}

export type CalendarEntryPayload = {
  type: CalendarType
  name?: string | null
  description?: string | null
  date: string
  end_date?: string | null
  start_time?: string | null
  end_time?: string | null
  no_show?: boolean
  is_pregnant?: boolean
  is_active?: boolean
  room_uuid?: string | null
  dental_examinations?: string[]
}

export type CalendarAssignPayload = {
  users?: string[]
  patients?: string[]
}
