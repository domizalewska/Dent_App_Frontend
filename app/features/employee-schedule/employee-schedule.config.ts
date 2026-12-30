import { z } from 'zod'
import { CalendarType } from '~/types'
import type { CalendarEntry, CrudConfig } from '~/types'
import { textColumn } from '~/utils/crudColumns'
import { EmployeeScheduleEndpoints, employeeScheduleKey } from '~/features/schedule'
import { personName, toDateOnly, toTimeOnly } from '~/utils/calendarEntry'

export const employeeScheduleTypeLabels: Partial<Record<CalendarType, string>> = {
  [CalendarType.WORK]: 'Praca',
  [CalendarType.VACATION]: 'Urlop',
  [CalendarType.SICK_LEAVE]: 'L4',
  [CalendarType.ABSENCE]: 'Nieobecność',
}

const optionalDate = z.string().optional()
const optionalTime = z
  .string()
  .regex(/^\d{2}:\d{2}$/, 'Format GG:MM')
  .or(z.literal(''))
  .optional()

export const employeeScheduleConfig: CrudConfig<CalendarEntry> = {
  permission: 'employee-schedule',
  title: 'Grafik pracowników',
  singular: 'wpis grafiku',
  link: '/employee-schedule',
  key: employeeScheduleKey,
  initialSort: 'date,desc',
  endpoints: EmployeeScheduleEndpoints,
  columns: [
    textColumn<CalendarEntry>('users', 'Pracownik', {
      value: (e) => (e.users ?? []).map((u) => personName(u)).join(', '),
    }),
    textColumn<CalendarEntry>('type', 'Typ', {
      sortable: true,
      value: (e) => employeeScheduleTypeLabels[e.type] ?? e.type,
    }),
    textColumn<CalendarEntry>('date', 'Od', { sortable: true, value: (e) => toDateOnly(e.date) }),
    textColumn<CalendarEntry>('end_date', 'Do', {
      value: (e) => toDateOnly(e.end_date) || toDateOnly(e.date),
    }),
    textColumn<CalendarEntry>('start_time', 'Godziny', {
      value: (e) =>
        e.start_time ? `${toTimeOnly(e.start_time)}–${toTimeOnly(e.end_time)}` : 'cały dzień',
    }),
  ],
  fields: [
    {
      name: 'type',
      label: 'Typ',
      type: 'select',
      options: Object.entries(employeeScheduleTypeLabels).map(([value, label]) => ({
        value,
        label,
      })),
      schema: z.string({ required_error: 'Typ jest wymagany' }).nonempty('Typ jest wymagany'),
    },
    {
      name: 'date',
      label: 'Data od',
      type: 'date',
      span: 1,
      schema: z.string({ required_error: 'Data jest wymagana' }).nonempty('Data jest wymagana'),
    },
    { name: 'end_date', label: 'Data do', type: 'date', span: 1, schema: optionalDate },
    { name: 'start_time', label: 'Godzina od', type: 'time', span: 1, schema: optionalTime },
    { name: 'end_time', label: 'Godzina do', type: 'time', span: 1, schema: optionalTime },
    { name: 'description', label: 'Opis', type: 'textarea', schema: z.string().optional() },
  ],
  relations: [
    {
      name: 'users',
      label: 'Pracownicy',
      apiUrl: '/user/selectlist',
      endpoint: EmployeeScheduleEndpoints.USERS,
      selected: (e) => (e.users ?? []).map((u) => u.uuid),
    },
  ],
}
