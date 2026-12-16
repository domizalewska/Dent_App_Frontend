<script setup lang="ts">
const props = defineProps<{
  totals?: {
    work_hours: number
    sick_leave_hours: number
    vacation_hours: number
    total_hours: number
    required_hours: number
    difference_hours: number
    employees?: number
  }
  pending?: boolean
}>()

const formatHours = (value: number) => value.toLocaleString('pl-PL', { maximumFractionDigits: 2 })
const signed = (value: number) =>
  `${value > 0 ? '+' : value < 0 ? '−' : ''}${formatHours(Math.abs(value))}`

const tiles = computed(() => {
  const t = props.totals
  if (!t) return []
  return [
    ...(t.employees !== undefined
      ? [{ label: 'Pracownicy', value: String(t.employees), unit: '' }]
      : []),
    { label: 'Praca', value: formatHours(t.work_hours), unit: 'h' },
    { label: 'L4', value: formatHours(t.sick_leave_hours), unit: 'h' },
    { label: 'Urlop', value: formatHours(t.vacation_hours), unit: 'h' },
    { label: 'Suma (praca + L4 + urlop)', value: formatHours(t.total_hours), unit: 'h' },
    { label: 'Norma wg umów', value: formatHours(t.required_hours), unit: 'h' },
    {
      label: t.difference_hours >= 0 ? 'Nadwyżka nad normą' : 'Brak do normy',
      value: signed(t.difference_hours),
      unit: 'h',
    },
  ]
})
</script>

<template>
  <div class="grid grid-cols-2 gap-3 md:grid-cols-4 xl:grid-cols-7">
    <template v-if="pending && !totals">
      <div v-for="i in 7" :key="i" class="h-20 animate-pulse rounded-lg bg-muted" />
    </template>
    <div
      v-for="tile in tiles"
      :key="tile.label"
      class="rounded-lg border border-border bg-secondary p-3"
    >
      <div class="text-xs text-muted-foreground">{{ tile.label }}</div>
      <div class="mt-1 text-xl font-semibold tabular-nums">
        {{ tile.value }}
        <span v-if="tile.unit" class="text-sm font-normal text-muted-foreground">{{
          tile.unit
        }}</span>
      </div>
    </div>
  </div>
</template>
