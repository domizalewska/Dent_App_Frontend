<script setup lang="ts">
import FullCalendar from '@fullcalendar/vue3'
import timeGridPlugin from '@fullcalendar/timegrid'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import resourceTimeGridPlugin from '@fullcalendar/resource-timegrid'
import plLocale from '@fullcalendar/core/locales/pl'
import type { CalendarOptions, EventInput } from '@fullcalendar/core'
import { Icon } from '@iconify/vue'
import {
  addDays,
  addMonths,
  differenceInCalendarDays,
  endOfMonth,
  endOfWeek,
  format,
  startOfMonth,
  startOfWeek,
} from 'date-fns'
import { useAPI } from '~/composables/useAPI'
import { formatDateToString } from '~/utils/formatDate'
import type { AppointmentType, PersonSummary } from '~/types'
import type { PaginatedResult } from '~/types/api/pagination.types'
import AppointmentDialog from '~/components/schedule-room/dialog/AppointmentDialog.vue'
import BaseMultiselect from '~/components/base/form/BaseMultiselect.vue'
import {
  APPOINTMENT_FILTER_PREFIX,
  appointmentsByDoctorKey,
  AppointmentsEndpoints,
} from '~/features/appointments'
import { UsersEndpoints } from '~/features/users'
import { dateRangeQuery, entryEnd, entryStart, personName } from '~/utils/calendarEntry'

definePageMeta({ layout: 'dashboard', ssr: false })

const { can } = usePermissions()
const { set } = useBreadcrumbs()
set([{ name: 'Grafik lekarzy', link: '/schedule-doctors' }])

const { setHeader, resetHeader } = useHeader()
resetHeader()
setHeader('Grafik lekarzy')

type RangePreset = 'day' | 'week' | 'two-weeks' | 'month' | 'two-months' | 'custom'

const PRESETS: { value: RangePreset; label: string }[] = [
  { value: 'day', label: 'Dziś' },
  { value: 'week', label: 'Tydzień' },
  { value: 'two-weeks', label: '2 tygodnie' },
  { value: 'month', label: 'Miesiąc' },
  { value: 'two-months', label: '2 miesiące' },
  { value: 'custom', label: 'Dowolny okres' },
]

const DOCTOR_COLORS = [
  '#257de0',
  '#f47230',
  '#00a888',
  '#8b5cf6',
  '#e0457b',
  '#c2900a',
  '#0891b2',
  '#64748b',
]
const RESOURCE_VIEW_MAX_DAYS = 14

const preset = ref<RangePreset>('week')
const anchor = ref(new Date())
const customFrom = ref(format(new Date(), 'yyyy-MM-dd'))
const customTo = ref(format(addDays(new Date(), 13), 'yyyy-MM-dd'))

function rangeFor(kind: RangePreset, date: Date): { start: Date; end: Date } {
  switch (kind) {
    case 'day':
      return { start: date, end: date }
    case 'week':
      return {
        start: startOfWeek(date, { weekStartsOn: 1 }),
        end: endOfWeek(date, { weekStartsOn: 1 }),
      }
    case 'two-weeks': {
      const start = startOfWeek(date, { weekStartsOn: 1 })
      return { start, end: addDays(start, 13) }
    }
    case 'month':
      return { start: startOfMonth(date), end: endOfMonth(date) }
    case 'two-months':
      return { start: startOfMonth(date), end: endOfMonth(addMonths(date, 1)) }
    case 'custom': {
      const start = new Date(customFrom.value)
      const end = new Date(customTo.value)
      return end < start ? { start, end: start } : { start, end }
    }
  }
}

const range = computed(() => rangeFor(preset.value, anchor.value))
const rangeDays = computed(() => differenceInCalendarDays(range.value.end, range.value.start) + 1)
const from = computed(() => format(range.value.start, 'yyyy-MM-dd'))
const to = computed(() => format(range.value.end, 'yyyy-MM-dd'))

function shift(direction: 1 | -1) {
  const date = anchor.value
  switch (preset.value) {
    case 'day':
      anchor.value = addDays(date, direction)
      break
    case 'week':
      anchor.value = addDays(date, 7 * direction)
      break
    case 'two-weeks':
      anchor.value = addDays(date, 14 * direction)
      break
    case 'month':
      anchor.value = addMonths(date, direction)
      break
    case 'two-months':
      anchor.value = addMonths(date, 2 * direction)
      break
    case 'custom': {
      const days = rangeDays.value * direction
      customFrom.value = format(addDays(new Date(customFrom.value), days), 'yyyy-MM-dd')
      customTo.value = format(addDays(new Date(customTo.value), days), 'yyyy-MM-dd')
    }
  }
}

function selectPreset(value: RangePreset) {
  if (value === 'custom') {
    customFrom.value = from.value
    customTo.value = to.value
  } else {
    anchor.value = new Date()
  }
  preset.value = value
}

const dateLabel = computed(() =>
  rangeDays.value === 1
    ? formatDateToString(range.value.start, 'EEEE, d MMMM yyyy')
    : `${formatDateToString(range.value.start, 'd MMM')} – ${formatDateToString(range.value.end, 'd MMM yyyy')}`,
)

const { data: doctorsData } = useAPI<PersonSummary[]>(UsersEndpoints.DENTIST_LIST_SELECT, {
  key: 'dentists-select',
})
const doctors = computed(() => doctorsData.value ?? [])
const selectedDoctorUuids = ref<string[]>([])

watch(
  doctors,
  (list) => {
    if (list.length && selectedDoctorUuids.value.length === 0) {
      selectedDoctorUuids.value = list.map((d) => d.uuid)
    }
  },
  { immediate: true },
)

const doctorColor = (uuid: string) => {
  const index = doctors.value.findIndex((d) => d.uuid === uuid)
  return DOCTOR_COLORS[(index < 0 ? 0 : index) % DOCTOR_COLORS.length]!
}

const query = computed(() => ({
  ...dateRangeQuery(APPOINTMENT_FILTER_PREFIX, from.value, to.value),
  ...Object.fromEntries(
    selectedDoctorUuids.value.map((uuid, i) => [
      `${APPOINTMENT_FILTER_PREFIX}[user_uuids][${i}]`,
      uuid,
    ]),
  ),
}))

const { data: appointmentsData, pending } = useAPI<PaginatedResult<AppointmentType>>(
  AppointmentsEndpoints.BASE,
  { key: appointmentsByDoctorKey, query },
)
const appointments = computed(() => appointmentsData.value?.data ?? [])

const selectedDoctors = computed(() =>
  doctors.value.filter((d) => selectedDoctorUuids.value.includes(d.uuid)),
)
const useResourceView = computed(() => rangeDays.value <= RESOURCE_VIEW_MAX_DAYS)

const resources = computed(() =>
  selectedDoctors.value.map((d) => ({
    id: d.uuid,
    title: personName(d),
    eventColor: doctorColor(d.uuid),
  })),
)

const events = computed(() =>
  appointments.value
    .filter((a) => a.start_time)
    .flatMap((a): EventInput[] => {
      const patient = personName(a.patients?.[0]) || a.name || 'Wizyta'
      const doctorsOfVisit = (a.users ?? []).filter((u) =>
        selectedDoctorUuids.value.includes(u.uuid),
      )
      if (useResourceView.value) {
        return [
          {
            id: a.uuid,
            resourceIds: doctorsOfVisit.map((u) => u.uuid),
            start: entryStart(a),
            end: entryEnd(a),
            title: patient,
          },
        ]
      }
      return doctorsOfVisit.map((doctor) => ({
        id: a.uuid,
        start: entryStart(a),
        end: entryEnd(a),
        title: `${doctor.last_name}: ${patient}`,
        color: doctorColor(doctor.uuid),
      }))
    }),
)

const { open, close, activeComponent, activeProps } = useDialog()

function openAddDialog() {
  open(AppointmentDialog, { date: from.value })
}

function openEditDialog(uuid: string) {
  const appointment = appointments.value.find((a) => a.uuid === uuid)
  if (appointment) open(AppointmentDialog, { appointment })
}

const calendarKey = computed(() => `${from.value}-${to.value}-${useResourceView.value}`)

const calendarOptions = computed<CalendarOptions>(() => ({
  plugins: [timeGridPlugin, dayGridPlugin, resourceTimeGridPlugin, interactionPlugin],
  schedulerLicenseKey: 'GPL-My-Project-Is-Open-Source',
  initialView: useResourceView.value ? 'resourceTimeGrid' : 'dayGrid',
  visibleRange: { start: from.value, end: format(addDays(range.value.end, 1), 'yyyy-MM-dd') },
  locale: plLocale,
  headerToolbar: false,
  allDaySlot: false,
  slotMinTime: '06:00:00',
  slotMaxTime: '22:00:00',
  slotDuration: '00:30:00',
  slotLabelInterval: '01:00:00',
  slotLabelFormat: { hour: '2-digit', minute: '2-digit', hour12: false },
  dayHeaderFormat: useResourceView.value
    ? { weekday: 'short', day: 'numeric', month: 'numeric' }
    : { weekday: 'short' },
  datesAboveResources: rangeDays.value > 1,
  height: 'auto',
  nowIndicator: true,
  dayMaxEvents: 4,
  eventTimeFormat: { hour: '2-digit', minute: '2-digit', hour12: false },
  resources: resources.value,
  events: events.value,
  eventClick: (info) => openEditDialog(info.event.id),
}))
</script>

<template>
  <Card class="h-full overflow-hidden flex flex-col">
    <div class="flex flex-col">
      <div
        class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-border"
      >
        <div class="flex flex-wrap items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Poprzedni okres" @click="shift(-1)">
            <Icon icon="lucide:chevron-left" class="size-4" />
          </Button>
          <Button variant="outline" size="icon" aria-label="Następny okres" @click="shift(1)">
            <Icon icon="lucide:chevron-right" class="size-4" />
          </Button>
          <span class="min-w-[200px] px-2 text-center text-sm font-medium capitalize">
            {{ dateLabel }}
          </span>
          <ToggleGroup
            :model-value="preset"
            type="single"
            variant="outline"
            size="sm"
            @update:model-value="(value) => value && selectPreset(value as RangePreset)"
          >
            <ToggleGroupItem v-for="item in PRESETS" :key="item.value" :value="item.value">
              {{ item.label }}
            </ToggleGroupItem>
          </ToggleGroup>
          <template v-if="preset === 'custom'">
            <Input v-model="customFrom" type="date" class="h-8 w-40" aria-label="Od" />
            <span class="text-muted-foreground">–</span>
            <Input v-model="customTo" type="date" class="h-8 w-40" aria-label="Do" />
          </template>
        </div>
        <Button v-if="can('calendar.edit')" @click="openAddDialog">
          <Icon icon="lucide:plus" class="size-4" />
          Dodaj wizytę
        </Button>
      </div>

      <div class="flex flex-wrap items-center gap-3 px-4 py-2 border-b border-border bg-muted/30">
        <div class="w-full max-w-xl">
          <BaseMultiselect
            v-model="selectedDoctorUuids"
            :api="UsersEndpoints.DENTIST_LIST_SELECT"
            :option-value="(d: PersonSummary) => d.uuid"
            :option-label="(d: PersonSummary) => personName(d)"
            placeholder="Wybierz lekarzy"
          />
        </div>
        <div v-if="!useResourceView" class="flex flex-wrap gap-3 text-xs text-muted-foreground">
          <span
            v-for="doctor in selectedDoctors"
            :key="doctor.uuid"
            class="flex items-center gap-1.5"
          >
            <span class="size-2.5 rounded-sm" :style="{ background: doctorColor(doctor.uuid) }" />
            {{ personName(doctor) }}
          </span>
        </div>
      </div>
    </div>

    <component :is="activeComponent" v-bind="activeProps" @close="close" />

    <p
      v-if="selectedDoctorUuids.length === 0"
      class="flex flex-1 items-center justify-center text-sm text-muted-foreground"
    >
      Wybierz co najmniej jednego lekarza.
    </p>
    <div
      v-else-if="pending && appointments.length === 0"
      class="flex flex-1 items-center justify-center text-muted-foreground text-sm"
    >
      Wczytywanie grafiku...
    </div>
    <div v-else class="flex-1 overflow-auto doctors-schedule">
      <ClientOnly>
        <FullCalendar :key="calendarKey" :options="calendarOptions" />
      </ClientOnly>
    </div>
  </Card>
</template>

<style>
.doctors-schedule .fc-theme-standard td,
.doctors-schedule .fc-theme-standard th {
  border-color: hsl(var(--border));
}

.doctors-schedule .fc-theme-standard .fc-scrollgrid {
  border-color: hsl(var(--border));
}

.doctors-schedule .fc-col-header-cell-cushion {
  color: hsl(var(--foreground));
  text-decoration: none;
  font-size: 12px;
  font-weight: 500;
}

.doctors-schedule .fc-daygrid-day-number {
  color: hsl(var(--foreground));
}

.doctors-schedule .resource-label {
  padding: 4px 2px;
  text-align: center;
}

.doctors-schedule .resource-label__name {
  font-size: 12px;
  font-weight: 500;
  color: hsl(var(--foreground));
}

.doctors-schedule .resource-label__role {
  font-size: 10px;
  color: hsl(var(--muted-foreground));
  margin-top: 1px;
}

.doctors-schedule .fc-timegrid-slot-label-cushion {
  font-size: 11px;
  color: hsl(var(--muted-foreground));
}

.doctors-schedule .fc-bg-event,
.doctors-schedule .fc-non-business {
  background: transparent;
}
</style>
