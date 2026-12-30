<script setup lang="ts">
import FullCalendar from '@fullcalendar/vue3'
import timeGridPlugin from '@fullcalendar/timegrid'
import dayGridPlugin from '@fullcalendar/daygrid'
import interactionPlugin from '@fullcalendar/interaction'
import plLocale from '@fullcalendar/core/locales/pl'
import type { CalendarOptions, DatesSetArg, EventInput } from '@fullcalendar/core'
import { Icon } from '@iconify/vue'
import { addDays, format } from 'date-fns'
import { useAPI } from '~/composables/useAPI'
import BaseCrudDialog from '~/components/base/crud/BaseCrudDialog.vue'
import BaseMultiselect from '~/components/base/form/BaseMultiselect.vue'
import { CalendarType, type CalendarEntry, type PersonSummary } from '~/types'
import type { PaginatedResult } from '~/types/api/pagination.types'
import { employeeScheduleConfig, employeeScheduleTypeLabels } from '~/features/employee-schedule'
import { EMPLOYEE_SCHEDULE_FILTER_PREFIX, employeeScheduleKey } from '~/features/schedule'
import { UsersEndpoints } from '~/features/users'
import { dateRangeQuery, personName, toDateOnly, toTimeOnly } from '~/utils/calendarEntry'

definePageMeta({ layout: 'dashboard', ssr: false })

const { can } = usePermissions()
const { set } = useBreadcrumbs()
set([{ name: 'Grafik pracowników', link: '/employee-schedule' }])

const { setHeader, resetHeader } = useHeader()
resetHeader()
setHeader('Grafik pracowników')

type ViewName = 'dayGridMonth' | 'timeGridWeek' | 'timeGridDay'

const VIEWS: { value: ViewName; label: string }[] = [
  { value: 'dayGridMonth', label: 'Miesiąc' },
  { value: 'timeGridWeek', label: 'Tydzień' },
  { value: 'timeGridDay', label: 'Dzień' },
]

const TYPE_COLORS: Partial<Record<CalendarType, string>> = {
  [CalendarType.WORK]: '#257de0',
  [CalendarType.VACATION]: '#00a888',
  [CalendarType.SICK_LEAVE]: '#e0457b',
  [CalendarType.ABSENCE]: '#64748b',
}

const calendarRef = ref<InstanceType<typeof FullCalendar> | null>(null)
const view = ref<ViewName>('dayGridMonth')
const title = ref('')
const visible = ref({ from: '', to: '' })
const selectedUserUuids = ref<string[]>([])
const selectedTypes = ref<CalendarType[]>(Object.keys(TYPE_COLORS) as CalendarType[])

const api = () => calendarRef.value?.getApi()

function changeView(value: ViewName) {
  view.value = value
  api()?.changeView(value)
}

function onDatesSet(info: DatesSetArg) {
  title.value = info.view.title
  visible.value = {
    from: format(info.start, 'yyyy-MM-dd'),
    to: format(addDays(info.end, -1), 'yyyy-MM-dd'),
  }
}

const query = computed(() => ({
  ...dateRangeQuery(EMPLOYEE_SCHEDULE_FILTER_PREFIX, visible.value.from, visible.value.to),
  ...Object.fromEntries(
    selectedUserUuids.value.map((uuid, i) => [
      `${EMPLOYEE_SCHEDULE_FILTER_PREFIX}[user_uuids][${i}]`,
      uuid,
    ]),
  ),
}))

const { data, pending } = useAPI<PaginatedResult<CalendarEntry>>(
  employeeScheduleConfig.endpoints.BASE,
  {
    key: employeeScheduleKey,
    query,
    immediate: false,
  },
)

const entries = computed(() => data.value?.data ?? [])

const events = computed<EventInput[]>(() =>
  entries.value
    .filter((entry) => selectedTypes.value.includes(entry.type))
    .map((entry) => {
      const people = (entry.users ?? []).map((u) => personName(u)).join(', ')
      const typeLabel = employeeScheduleTypeLabels[entry.type] ?? entry.type
      const color = TYPE_COLORS[entry.type] ?? '#64748b'
      const startDate = toDateOnly(entry.date)
      const endDate = toDateOnly(entry.end_date) || startDate
      if (entry.start_time) {
        return {
          id: entry.uuid,
          title: entry.type === CalendarType.WORK ? people : `${typeLabel}: ${people}`,
          start: `${startDate}T${toTimeOnly(entry.start_time)}`,
          end: `${endDate}T${toTimeOnly(entry.end_time)}`,
          color,
        }
      }
      return {
        id: entry.uuid,
        title: `${typeLabel}: ${people}`,
        start: startDate,
        end: format(addDays(new Date(endDate), 1), 'yyyy-MM-dd'),
        allDay: true,
        color,
      }
    }),
)

const { open, close, activeComponent, activeProps } = useDialog()

function openNew(date?: string) {
  open(BaseCrudDialog, {
    config: employeeScheduleConfig,
    defaults: { type: CalendarType.WORK, date: date ?? format(new Date(), 'yyyy-MM-dd') },
  })
}

function openEdit(uuid: string) {
  const record = entries.value.find((entry) => entry.uuid === uuid)
  if (record) open(BaseCrudDialog, { config: employeeScheduleConfig, record })
}

function toggleType(type: CalendarType) {
  selectedTypes.value = selectedTypes.value.includes(type)
    ? selectedTypes.value.filter((t) => t !== type)
    : [...selectedTypes.value, type]
}

const calendarOptions = computed<CalendarOptions>(() => ({
  plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
  initialView: view.value,
  locale: plLocale,
  headerToolbar: false,
  firstDay: 1,
  height: 'auto',
  nowIndicator: true,
  dayMaxEvents: 5,
  slotMinTime: '06:00:00',
  slotMaxTime: '22:00:00',
  slotLabelFormat: { hour: '2-digit', minute: '2-digit', hour12: false },
  eventTimeFormat: { hour: '2-digit', minute: '2-digit', hour12: false },
  events: events.value,
  datesSet: onDatesSet,
  dateClick: (info) => openNew(info.dateStr.slice(0, 10)),
  eventClick: (info) => openEdit(info.event.id),
}))
</script>

<template>
  <Card class="h-full overflow-hidden flex flex-col">
    <div class="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-border">
      <div class="flex flex-wrap items-center gap-2">
        <Button variant="outline" size="icon" aria-label="Poprzedni okres" @click="api()?.prev()">
          <Icon icon="lucide:chevron-left" class="size-4" />
        </Button>
        <Button variant="outline" size="sm" @click="api()?.today()">Dziś</Button>
        <Button variant="outline" size="icon" aria-label="Następny okres" @click="api()?.next()">
          <Icon icon="lucide:chevron-right" class="size-4" />
        </Button>
        <span class="min-w-[180px] px-2 text-center text-sm font-medium capitalize">
          {{ title }}
        </span>
        <ToggleGroup
          :model-value="view"
          type="single"
          variant="outline"
          size="sm"
          @update:model-value="(value) => value && changeView(value as ViewName)"
        >
          <ToggleGroupItem v-for="item in VIEWS" :key="item.value" :value="item.value">
            {{ item.label }}
          </ToggleGroupItem>
        </ToggleGroup>
      </div>
      <Button v-if="can('employee-schedule.edit')" @click="openNew()">
        <Icon icon="lucide:plus" class="size-4" />
        Dodaj wpis
      </Button>
    </div>

    <div class="flex flex-wrap items-center gap-3 px-4 py-2 border-b border-border bg-muted/30">
      <div class="w-full max-w-xl">
        <BaseMultiselect
          v-model="selectedUserUuids"
          :api="UsersEndpoints.LIST_SELECT"
          :option-value="(u: PersonSummary) => u.uuid"
          :option-label="(u: PersonSummary) => personName(u)"
          placeholder="Wszyscy pracownicy"
        />
      </div>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="(color, type) in TYPE_COLORS"
          :key="type"
          type="button"
          class="flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition-opacity"
          :class="selectedTypes.includes(type as CalendarType) ? '' : 'opacity-40'"
          @click="toggleType(type as CalendarType)"
        >
          <span class="size-2.5 rounded-sm" :style="{ background: color }" />
          {{ employeeScheduleTypeLabels[type as CalendarType] }}
        </button>
      </div>
      <span v-if="pending" class="text-xs text-muted-foreground">Wczytywanie…</span>
    </div>

    <component :is="activeComponent" v-bind="activeProps" @close="close" />

    <div class="flex-1 overflow-auto employee-schedule p-2">
      <ClientOnly>
        <FullCalendar ref="calendarRef" :options="calendarOptions" />
      </ClientOnly>
    </div>
  </Card>
</template>

<style>
.employee-schedule .fc-theme-standard td,
.employee-schedule .fc-theme-standard th,
.employee-schedule .fc-theme-standard .fc-scrollgrid {
  border-color: hsl(var(--border));
}

.employee-schedule .fc-col-header-cell-cushion,
.employee-schedule .fc-daygrid-day-number {
  color: hsl(var(--foreground));
  text-decoration: none;
  font-size: 12px;
}

.employee-schedule .fc-event {
  font-size: 11px;
  cursor: pointer;
}

.employee-schedule .fc-daygrid-day {
  cursor: cell;
}
</style>
