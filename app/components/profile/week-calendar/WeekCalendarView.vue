<script setup lang="ts">
import { CalendarIcon } from 'lucide-vue-next'
import { addDays, format, startOfWeek } from 'date-fns'
import { pl } from 'date-fns/locale'
import type { CalendarEntry } from '~/types'
import type { PaginatedResult } from '~/types/api/pagination.types'
import {
  EMPLOYEE_SCHEDULE_FILTER_PREFIX,
  EmployeeScheduleEndpoints,
  myEmployeeScheduleKey,
} from '~/features/schedule'
import { useScheduleEventMeta } from '~/composables/schedule/useScheduleEntryMeta'
import { dateRangeQuery, toDateOnly, toTimeOnly } from '~/utils/calendarEntry'

const weekStart = startOfWeek(new Date(), { weekStartsOn: 1 })
const days = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
const from = format(days[0]!, 'yyyy-MM-dd')
const to = format(days[6]!, 'yyyy-MM-dd')

const { data, pending } = useAPI<PaginatedResult<CalendarEntry>>(EmployeeScheduleEndpoints.MY, {
  key: myEmployeeScheduleKey,
  query: dateRangeQuery(EMPLOYEE_SCHEDULE_FILTER_PREFIX, from, to),
})

const selectedDate = ref<string | null>(format(new Date(), 'yyyy-MM-dd'))

function entriesFor(date: string): CalendarEntry[] {
  return (data.value?.data ?? []).filter((entry) => {
    const start = toDateOnly(entry.date)
    const end = toDateOnly(entry.end_date) || start
    return start <= date && date <= end
  })
}

const cards = computed(() =>
  days.map((day) => {
    const iso = format(day, 'yyyy-MM-dd')
    return {
      iso,
      name: format(day, 'EEEEEE', { locale: pl }),
      number: day.getDate(),
      count: entriesFor(iso).length,
    }
  }),
)

const selectedEntries = computed(() => (selectedDate.value ? entriesFor(selectedDate.value) : []))

function entryLabel(entry: CalendarEntry): string {
  const label = useScheduleEventMeta(entry.type).label
  return entry.start_time
    ? `${label} ${toTimeOnly(entry.start_time)}–${toTimeOnly(entry.end_time)}`
    : label
}
</script>

<template>
  <div class="border-b">
    <div class="border-b px-4 py-2">
      <span class="flex items-center gap-1.5 font-medium text-muted-foreground text-xs">
        <CalendarIcon class="size-3" aria-hidden="true" />
        Mój grafik w tym tygodniu
      </span>
    </div>

    <div class="flex border-b">
      <DayCard
        v-for="card in cards"
        :key="card.iso"
        :day-of-week="card.number"
        :name-of-week="card.name"
        :slot-number="card.count"
        :is-selected="selectedDate === card.iso"
        @click="selectedDate = card.iso"
      />
    </div>

    <div v-if="selectedDate" class="px-4 py-3">
      <p v-if="pending" class="text-xs text-muted-foreground">Wczytywanie…</p>
      <div v-else-if="selectedEntries.length" class="flex flex-wrap gap-2">
        <HourPanel
          v-for="entry in selectedEntries"
          :key="entry.uuid"
          :time-text="entryLabel(entry)"
        />
      </div>
      <p v-else class="text-xs text-muted-foreground">Brak wpisów w grafiku tego dnia</p>
    </div>
  </div>
</template>
