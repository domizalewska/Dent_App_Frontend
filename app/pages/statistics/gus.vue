<script setup lang="ts">
import { computed, ref } from 'vue'
import { useBreadcrumbs } from '~/composables/useBreadcrumbs'
import { useHeader } from '~/composables/useHeader'
import { useAPI } from '~/composables/useAPI'
import BaseHeader from '~/components/base/header/BaseHeader.vue'
import BarChart from '~/components/statistics/charts/BarChart.vue'
import DonutChart from '~/components/statistics/charts/DonutChart.vue'
import GenderBarList from '~/components/statistics/charts/GenderBarList.vue'
import type { GenderSplit, GusMonthly, GusStatistics } from '~/types'
import { StatisticsEndpoints } from '~/features/statistics'

definePageMeta({ layout: 'dashboard' })

const { set } = useBreadcrumbs()
const { setHeader, resetHeader } = useHeader()

set([{ name: 'Statystyki GUS', link: '/statistics/gus' }])
resetHeader()
setHeader('Statystyki GUS')

const FIRST_YEAR = 2023
const currentYear = new Date().getFullYear()
const years = Array.from({ length: currentYear - FIRST_YEAR + 1 }, (_, i) =>
  String(currentYear - i),
)
const year = ref(String(currentYear))

const MONTHS = ['Sty', 'Lut', 'Mar', 'Kwi', 'Maj', 'Cze', 'Lip', 'Sie', 'Wrz', 'Paź', 'Lis', 'Gru']
const FEMALE = 'var(--series-1)'
const MALE = 'var(--series-2)'
const PREGNANT = 'var(--series-3)'
const UNKNOWN = 'var(--series-neutral)'
const GENDER_SERIES = [
  { key: 'female', label: 'Kobiety', color: FEMALE },
  { key: 'male', label: 'Mężczyźni', color: MALE },
]

const { data, status, error } = await useAPI<GusStatistics>(StatisticsEndpoints.GUS, {
  query: computed(() => ({ year: year.value })),
  key: 'gus-statistics',
})

const stats = computed(() => data.value)
const pending = computed(() => status.value === 'pending')

const genderHint = (split: GenderSplit) =>
  `K ${split.female} · M ${split.male}${split.unknown_gender ? ` · brak ${split.unknown_gender}` : ''}`

const tiles = computed(() => {
  const s = stats.value
  if (!s) return []
  return [
    {
      label: 'Wizyty zrealizowane',
      value: s.visits.completed.total,
      hint: genderHint(s.visits.completed),
    },
    {
      label: 'Pacjenci leczeni',
      value: s.patients.treated.total,
      hint: genderHint(s.patients.treated),
    },
    {
      label: 'Pacjenci pierwszorazowi',
      value: s.patients.first_time.total,
      hint: genderHint(s.patients.first_time),
    },
    {
      label: 'Kobiety w ciąży i połogu',
      value: s.patients.pregnant,
      hint: `${s.visits.pregnant} wizyt`,
    },
    {
      label: 'Dzieci i młodzież do 18 lat',
      value: s.patients.under_18.total,
      hint: genderHint(s.patients.under_18),
    },
    { label: 'Nieobecności', value: s.visits.no_show.total, hint: genderHint(s.visits.no_show) },
    {
      label: 'Średnio wizyt na pacjenta',
      value: s.visits.average_per_patient.toLocaleString('pl-PL'),
      hint: `${s.patients.returning.total} pacjentów powracających`,
    },
    {
      label: 'Dorośli pacjenci',
      value: s.patients.adults.total,
      hint: genderHint(s.patients.adults),
    },
  ]
})

const genderSlices = (split?: GenderSplit) => [
  { key: 'female', label: 'Kobiety', value: split?.female ?? 0, color: FEMALE },
  { key: 'male', label: 'Mężczyźni', value: split?.male ?? 0, color: MALE },
  ...(split?.unknown_gender
    ? [{ key: 'unknown', label: 'Brak danych', value: split.unknown_gender, color: UNKNOWN }]
    : []),
]

const womenSlices = computed(() => {
  const s = stats.value
  return [
    {
      key: 'pregnant',
      label: 'W ciąży / połogu',
      value: s?.patients.pregnant ?? 0,
      color: PREGNANT,
    },
    {
      key: 'other',
      label: 'Pozostałe pacjentki',
      value: Math.max((s?.patients.treated.female ?? 0) - (s?.patients.pregnant ?? 0), 0),
      color: FEMALE,
    },
  ]
})

type MonthlyMetric = 'visits' | 'patients' | 'new_patients' | 'no_show'
const MONTHLY_METRICS: { value: MonthlyMetric; label: string }[] = [
  { value: 'visits', label: 'Wizyty' },
  { value: 'patients', label: 'Pacjenci' },
  { value: 'new_patients', label: 'Nowi pacjenci' },
  { value: 'no_show', label: 'Nieobecności' },
]
const monthlyMetric = ref<MonthlyMetric>('visits')
const monthlyMetricLabel = computed(
  () => MONTHLY_METRICS.find((m) => m.value === monthlyMetric.value)?.label ?? '',
)
const monthlyValues = computed(() => {
  const rows = stats.value?.monthly ?? []
  const pick = (m: GusMonthly) => m[monthlyMetric.value]
  return {
    female: rows.map((m) => pick(m).female),
    male: rows.map((m) => pick(m).male),
  }
})

const ageCategories = computed(() => stats.value?.age_groups.map((g) => g.label) ?? [])
const ageValues = computed(() => ({
  female: stats.value?.age_groups.map((g) => g.patients.female) ?? [],
  male: stats.value?.age_groups.map((g) => g.patients.male) ?? [],
}))

const weekdayCategories = computed(
  () => stats.value?.weekdays.map((d) => d.label.slice(0, 3)) ?? [],
)
const weekdayValues = computed(() => ({
  female: stats.value?.weekdays.map((d) => d.visits.female) ?? [],
  male: stats.value?.weekdays.map((d) => d.visits.male) ?? [],
}))

const services = computed(
  () => stats.value?.services.map((s) => ({ name: s.name, split: s.visits })) ?? [],
)
const doctors = computed(
  () => stats.value?.doctors.map((d) => ({ name: d.name, split: d.visits })) ?? [],
)

const summaryRows = computed(() => {
  const s = stats.value
  if (!s) return []
  return [
    { label: 'Wizyty zrealizowane', split: s.visits.completed },
    { label: 'w tym dzieci i młodzież do 18 lat', split: s.visits.under_18, indent: true },
    { label: 'w tym dorośli', split: s.visits.adults, indent: true },
    { label: 'Nieobecności na wizytach', split: s.visits.no_show },
    { label: 'Pacjenci leczeni', split: s.patients.treated },
    { label: 'w tym pierwszorazowi w roku', split: s.patients.first_time, indent: true },
    { label: 'w tym powracający', split: s.patients.returning, indent: true },
    { label: 'w tym dzieci i młodzież do 18 lat', split: s.patients.under_18, indent: true },
    { label: 'w tym dorośli', split: s.patients.adults, indent: true },
  ]
})
</script>

<template>
  <Card class="h-full overflow-y-auto">
    <div class="flex flex-col gap-6 px-4 pb-6">
      <BaseHeader>
        <template #left>
          <Select v-model="year">
            <SelectTrigger class="w-32"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem v-for="y in years" :key="y" :value="y">{{ y }}</SelectItem>
            </SelectContent>
          </Select>
        </template>
        <template #right>
          <span class="text-xs text-muted-foreground">
            Dane do sprawozdania MZ-11 (dział stomatologia) za rok {{ year }}
          </span>
        </template>
      </BaseHeader>

      <p v-if="error" class="text-sm text-destructive">Nie udało się pobrać statystyk.</p>

      <div class="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div v-for="tile in tiles" :key="tile.label" class="rounded-lg border p-4">
          <div class="text-xs text-muted-foreground">{{ tile.label }}</div>
          <div class="mt-1 text-2xl font-semibold tabular-nums">{{ tile.value }}</div>
          <div class="text-xs text-muted-foreground tabular-nums">{{ tile.hint }}</div>
        </div>
        <template v-if="pending && !stats">
          <div v-for="i in 8" :key="i" class="h-24 animate-pulse rounded-lg bg-muted" />
        </template>
      </div>

      <div v-if="stats" class="grid gap-4 md:grid-cols-2 xl:grid-cols-4">
        <section class="rounded-lg border p-4">
          <h3 class="mb-3 text-sm font-medium">Pacjenci leczeni wg płci</h3>
          <DonutChart :slices="genderSlices(stats.patients.treated)" center-label="pacjentów" />
        </section>
        <section class="rounded-lg border p-4">
          <h3 class="mb-3 text-sm font-medium">Wizyty wg płci</h3>
          <DonutChart :slices="genderSlices(stats.visits.completed)" center-label="wizyt" />
        </section>
        <section class="rounded-lg border p-4">
          <h3 class="mb-3 text-sm font-medium">Pierwszorazowi wg płci</h3>
          <DonutChart :slices="genderSlices(stats.patients.first_time)" center-label="nowych" />
        </section>
        <section class="rounded-lg border p-4">
          <h3 class="mb-3 text-sm font-medium">Pacjentki: ciąża i połóg</h3>
          <DonutChart :slices="womenSlices" center-label="pacjentek" />
        </section>
      </div>

      <section v-if="stats" class="rounded-lg border p-4">
        <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
          <h3 class="text-sm font-medium">
            {{ monthlyMetricLabel }} w miesiącach {{ year }} wg płci
          </h3>
          <ToggleGroup
            :model-value="monthlyMetric"
            type="single"
            variant="outline"
            size="sm"
            @update:model-value="(value) => value && (monthlyMetric = value as MonthlyMetric)"
          >
            <ToggleGroupItem
              v-for="metric in MONTHLY_METRICS"
              :key="metric.value"
              :value="metric.value"
            >
              {{ metric.label }}
            </ToggleGroupItem>
          </ToggleGroup>
        </div>
        <BarChart :categories="MONTHS" :series="GENDER_SERIES" :values="monthlyValues" />
        <Table class="mt-4">
          <TableHeader>
            <TableRow>
              <TableHead>Miesiąc</TableHead>
              <TableHead class="text-right">Wizyty K / M</TableHead>
              <TableHead class="text-right">Pacjenci K / M</TableHead>
              <TableHead class="text-right">Nowi K / M</TableHead>
              <TableHead class="text-right">Nieobecności K / M</TableHead>
              <TableHead class="text-right">Ciąża</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="m in stats.monthly" :key="m.month">
              <TableCell>{{ MONTHS[m.month - 1] }}</TableCell>
              <TableCell class="text-right tabular-nums"
                >{{ m.visits.female }} / {{ m.visits.male }}</TableCell
              >
              <TableCell class="text-right tabular-nums"
                >{{ m.patients.female }} / {{ m.patients.male }}</TableCell
              >
              <TableCell class="text-right tabular-nums"
                >{{ m.new_patients.female }} / {{ m.new_patients.male }}</TableCell
              >
              <TableCell class="text-right tabular-nums"
                >{{ m.no_show.female }} / {{ m.no_show.male }}</TableCell
              >
              <TableCell class="text-right tabular-nums">{{ m.pregnant }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </section>

      <div v-if="stats" class="grid gap-4 xl:grid-cols-2">
        <section class="rounded-lg border p-4">
          <h3 class="mb-3 text-sm font-medium">Pacjenci wg grup wieku i płci</h3>
          <BarChart :categories="ageCategories" :series="GENDER_SERIES" :values="ageValues" />
          <Table class="mt-4">
            <TableHeader>
              <TableRow>
                <TableHead>Wiek</TableHead>
                <TableHead class="text-right">Pacjenci K / M</TableHead>
                <TableHead class="text-right">Razem</TableHead>
                <TableHead class="text-right">Wizyty K / M</TableHead>
                <TableHead class="text-right">Razem</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="group in stats.age_groups" :key="group.label">
                <TableCell>{{ group.label }}</TableCell>
                <TableCell class="text-right tabular-nums"
                  >{{ group.patients.female }} / {{ group.patients.male }}</TableCell
                >
                <TableCell class="text-right font-medium tabular-nums">{{
                  group.patients.total
                }}</TableCell>
                <TableCell class="text-right tabular-nums"
                  >{{ group.visits.female }} / {{ group.visits.male }}</TableCell
                >
                <TableCell class="text-right font-medium tabular-nums">{{
                  group.visits.total
                }}</TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </section>
        <section class="rounded-lg border p-4">
          <h3 class="mb-3 text-sm font-medium">Wizyty wg dnia tygodnia i płci</h3>
          <BarChart
            :categories="weekdayCategories"
            :series="GENDER_SERIES"
            :values="weekdayValues"
          />
        </section>
      </div>

      <div v-if="stats" class="grid gap-4 xl:grid-cols-2">
        <section class="rounded-lg border p-4">
          <h3 class="mb-3 text-sm font-medium">Wizyty wg usług</h3>
          <GenderBarList :items="services" />
        </section>
        <section class="rounded-lg border p-4">
          <h3 class="mb-3 text-sm font-medium">Wizyty wg lekarzy</h3>
          <GenderBarList :items="doctors" />
        </section>
      </div>

      <section v-if="stats" class="rounded-lg border p-4">
        <h3 class="mb-3 text-sm font-medium">Zestawienie roczne wg płci</h3>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead />
              <TableHead class="text-right">Kobiety</TableHead>
              <TableHead class="text-right">Mężczyźni</TableHead>
              <TableHead class="text-right">Brak danych o płci</TableHead>
              <TableHead class="text-right">Razem</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            <TableRow v-for="row in summaryRows" :key="row.label + row.split.total">
              <TableCell :class="row.indent ? 'pl-8 text-muted-foreground' : 'font-medium'">
                {{ row.label }}
              </TableCell>
              <TableCell class="text-right tabular-nums">{{ row.split.female }}</TableCell>
              <TableCell class="text-right tabular-nums">{{ row.split.male }}</TableCell>
              <TableCell class="text-right tabular-nums">{{ row.split.unknown_gender }}</TableCell>
              <TableCell class="text-right font-medium tabular-nums">{{
                row.split.total
              }}</TableCell>
            </TableRow>
          </TableBody>
        </Table>
      </section>
    </div>
  </Card>
</template>
