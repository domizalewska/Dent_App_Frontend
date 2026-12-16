<script setup lang="ts">
import BarChart from '~/components/statistics/charts/BarChart.vue'
import type { HoursPeriodSummary } from '~/types'

const props = defineProps<{
  months: HoursPeriodSummary[]
  year: number
  pending?: boolean
}>()

const MONTHS = ['Sty', 'Lut', 'Mar', 'Kwi', 'Maj', 'Cze', 'Lip', 'Sie', 'Wrz', 'Paź', 'Lis', 'Gru']
const MONTH_NAMES = [
  'Styczeń',
  'Luty',
  'Marzec',
  'Kwiecień',
  'Maj',
  'Czerwiec',
  'Lipiec',
  'Sierpień',
  'Wrzesień',
  'Październik',
  'Listopad',
  'Grudzień',
]

const formatHours = (value: number) => value.toLocaleString('pl-PL', { maximumFractionDigits: 2 })
const signed = (value: number) =>
  `${value > 0 ? '+' : value < 0 ? '−' : ''}${formatHours(Math.abs(value))}`
const round = (value: number) => Math.round(value * 100) / 100

const values = computed(() => ({
  total: props.months.map((m) => m.total_hours),
  required: props.months.map((m) => m.required_hours),
}))

const yearTotal = computed(() => {
  const sum = (key: keyof HoursPeriodSummary) =>
    round(props.months.reduce((acc, m) => acc + Number(m[key] ?? 0), 0))
  return {
    work_hours: sum('work_hours'),
    sick_leave_hours: sum('sick_leave_hours'),
    vacation_hours: sum('vacation_hours'),
    total_hours: sum('total_hours'),
    required_hours: sum('required_hours'),
    difference_hours: sum('difference_hours'),
  }
})
</script>

<template>
  <section class="viz-root rounded-lg border p-4">
    <h3 class="mb-3 text-sm font-medium">Godziny w miesiącach {{ year }}: suma kontra norma</h3>
    <div v-if="pending && months.length === 0" class="h-60 animate-pulse rounded-lg bg-muted" />
    <BarChart
      v-else
      :categories="MONTHS"
      :series="[
        { key: 'total', label: 'Suma (praca + L4 + urlop)', color: 'var(--series-1)' },
        { key: 'required', label: 'Norma wg umów', color: 'var(--series-neutral)' },
      ]"
      :values="values"
      unit=" h"
    />
    <Table class="mt-4">
      <TableHeader>
        <TableRow>
          <TableHead>Miesiąc</TableHead>
          <TableHead class="text-right">Praca</TableHead>
          <TableHead class="text-right">L4</TableHead>
          <TableHead class="text-right">Urlop</TableHead>
          <TableHead class="text-right">Suma</TableHead>
          <TableHead class="text-right">Norma</TableHead>
          <TableHead class="text-right">Różnica</TableHead>
        </TableRow>
      </TableHeader>
      <TableBody>
        <TableRow v-for="m in months" :key="m.month ?? 0">
          <TableCell>{{ MONTH_NAMES[(m.month ?? 1) - 1] }}</TableCell>
          <TableCell class="text-right tabular-nums">{{ formatHours(m.work_hours) }}</TableCell>
          <TableCell class="text-right tabular-nums">{{
            formatHours(m.sick_leave_hours)
          }}</TableCell>
          <TableCell class="text-right tabular-nums">{{ formatHours(m.vacation_hours) }}</TableCell>
          <TableCell class="text-right font-medium tabular-nums">{{
            formatHours(m.total_hours)
          }}</TableCell>
          <TableCell class="text-right tabular-nums">{{ formatHours(m.required_hours) }}</TableCell>
          <TableCell class="text-right tabular-nums">{{ signed(m.difference_hours) }}</TableCell>
        </TableRow>
        <TableRow class="border-t-2 font-semibold">
          <TableCell>Razem za rok {{ year }}</TableCell>
          <TableCell class="text-right tabular-nums">{{
            formatHours(yearTotal.work_hours)
          }}</TableCell>
          <TableCell class="text-right tabular-nums">{{
            formatHours(yearTotal.sick_leave_hours)
          }}</TableCell>
          <TableCell class="text-right tabular-nums">{{
            formatHours(yearTotal.vacation_hours)
          }}</TableCell>
          <TableCell class="text-right tabular-nums">{{
            formatHours(yearTotal.total_hours)
          }}</TableCell>
          <TableCell class="text-right tabular-nums">{{
            formatHours(yearTotal.required_hours)
          }}</TableCell>
          <TableCell class="text-right tabular-nums">{{
            signed(yearTotal.difference_hours)
          }}</TableCell>
        </TableRow>
      </TableBody>
    </Table>
  </section>
</template>

<style src="../charts/chart-colors.css"></style>
