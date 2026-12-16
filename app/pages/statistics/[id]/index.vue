<script setup lang="ts">
import { useBreadcrumbs } from '~/composables/useBreadcrumbs'
import { useHeader } from '~/composables/useHeader'
import type {
  DailyDetailEntry,
  HoursDistributionItem,
  HoursPeriodSummary,
  HoursSummary,
  User,
} from '~/types'
import { statisticsDetailKey, StatisticsEndpoints } from '~/features/statistics'
import { profileKey, UsersEndpoints } from '~/features/users'
import { statisticsDailyColumns } from '~/features/statistics/[id]'
import { useAPI, usePaginatedAPI } from '~/composables/useAPI'
import DataTable from '~/components/ui/data-table/data-table.vue'
import HoursTotalsTiles from '~/components/statistics/widgets/HoursTotalsTiles.vue'
import HoursMonthlyOverview from '~/components/statistics/widgets/HoursMonthlyOverview.vue'

definePageMeta({ layout: 'dashboard' })

const { set } = useBreadcrumbs()
const { setHeader, resetHeader } = useHeader()

const { params } = useRoute()
const { id } = params as { id: string }

const { data: userData } = await useAPI<User>(UsersEndpoints.DETAILS(id), { key: profileKey(id) })

resetHeader()
set([{ name: 'Statystyki pracowników', link: '/statistics' }])

watch(
  userData,
  (user) => {
    if (!user) return
    const fullName = `${user.first_name} ${user.last_name}`
    setHeader(fullName)
    set([{ name: 'Statystyki pracowników', link: '/statistics' }, { name: fullName }])
  },
  { immediate: true },
)

const { period, query: periodQuery } = useStatisticsPeriod()

const { data: summary, status: summaryStatus } = await useAPI<HoursSummary>(
  StatisticsEndpoints.USER_SUMMARY(id),
  { query: periodQuery },
)

const { data: distribution, status: distributionStatus } = await useAPI<HoursDistributionItem[]>(
  StatisticsEndpoints.USER_DISTRIBUTION(id),
  { query: periodQuery },
)

const { paramsData, setPage, setPerPage, setSort, sortingState } = usePagination({
  stateKey: statisticsDetailKey,
})

const dailyQuery = computed(() => ({ ...paramsData.value, ...periodQuery.value }))

const { data: monthly, status: monthlyStatus } = await useAPI<HoursPeriodSummary[]>(
  StatisticsEndpoints.USER_MONTHLY(id),
  { query: computed(() => ({ year: period.value.year })) },
)

const totals = computed(() =>
  summary.value
    ? {
        work_hours: summary.value.praca,
        sick_leave_hours: summary.value.l4,
        vacation_hours: summary.value.urlop,
        total_hours: summary.value.suma,
        required_hours: summary.value.norma,
        difference_hours: summary.value.roznica,
      }
    : undefined,
)

const { data: daily } = await usePaginatedAPI<DailyDetailEntry>(
  StatisticsEndpoints.USER_DAILY(id),
  { key: statisticsDetailKey, query: dailyQuery },
)
</script>
<template>
  <Card class="h-full overflow-y-auto">
    <div class="flex flex-col gap-3 px-4">
      <StatisticsMonthPicker />
      <HoursTotalsTiles :totals="totals" :pending="summaryStatus === 'pending'" />
    </div>
    <div class="flex flex-col px-4">
      <StatisticsBar
        :distribution="distribution ?? []"
        :pending="distributionStatus === 'pending'"
      />
    </div>
    <div class="h-full flex flex-col min-h-0 px-4">
      <DataTable
        :columns="statisticsDailyColumns"
        :data="daily?.data ?? []"
        :total-items="daily?.pagination.total"
        :current-page="daily?.pagination.current_page"
        :per-page="daily?.pagination.per_page"
        :sorting="sortingState"
        :on-sorting-change="setSort"
        @update:page="setPage"
        @update:per-page="setPerPage"
      >
        <template #empty>Brak danych</template>
      </DataTable>
    </div>
    <div class="px-4 pb-6">
      <HoursMonthlyOverview
        :months="monthly ?? []"
        :year="period.year"
        :pending="monthlyStatus === 'pending'"
      />
    </div>
  </Card>
</template>
