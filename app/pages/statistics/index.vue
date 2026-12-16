<script setup lang="ts">
import { useBreadcrumbs } from '~/composables/useBreadcrumbs'
import { useHeader } from '~/composables/useHeader'
import { useAPI } from '~/composables/useAPI'
import BaseTableSearch from '~/components/base/search/BaseTableSearch.vue'
import BaseHeader from '~/components/base/header/BaseHeader.vue'
import DataTable from '~/components/ui/data-table/data-table.vue'
import HoursTotalsTiles from '~/components/statistics/widgets/HoursTotalsTiles.vue'
import HoursMonthlyOverview from '~/components/statistics/widgets/HoursMonthlyOverview.vue'
import type { HoursPeriodSummary, StatisticUser } from '~/types'
import { StatisticsEndpoints, statisticsKey, statisticsUsersColumns } from '~/features/statistics'

definePageMeta({ layout: 'dashboard' })

const { set } = useBreadcrumbs()
const { setHeader, resetHeader } = useHeader()

set([{ name: 'Statystyki pracowników', link: '/statistics' }])
resetHeader()
setHeader('Statystyki pracowników')

const { globalSearch, paramsData, setPage, setPerPage, setSort, sortingState, setSearch } =
  usePagination({
    stateKey: statisticsKey,
  })

const { period, query: periodQuery } = useStatisticsPeriod()

const query = computed(() => ({ ...paramsData.value, ...periodQuery.value }))

const { data: statisticsData } = await usePaginatedAPI<StatisticUser>(StatisticsEndpoints.USERS, {
  key: statisticsKey,
  query,
})

const { data: totals, status: totalsStatus } = await useAPI<HoursPeriodSummary>(
  StatisticsEndpoints.EMPLOYEES_SUMMARY,
  { key: 'statistics-employees-summary', query: periodQuery },
)

const { data: monthly, status: monthlyStatus } = await useAPI<HoursPeriodSummary[]>(
  StatisticsEndpoints.EMPLOYEES_MONTHLY,
  { key: 'statistics-employees-monthly', query: computed(() => ({ year: period.value.year })) },
)
</script>
<template>
  <Card class="h-full overflow-y-auto">
    <div class="flex flex-col gap-4 px-4 pb-6">
      <BaseHeader>
        <template #left>
          <StatisticsMonthPicker />
        </template>
        <template #right>
          <BaseTableSearch :model-value="globalSearch ?? undefined" @search="setSearch" />
        </template>
      </BaseHeader>

      <section>
        <h3 class="mb-2 text-sm font-medium">Wszyscy pracownicy razem</h3>
        <HoursTotalsTiles :totals="totals ?? undefined" :pending="totalsStatus === 'pending'" />
      </section>

      <div class="flex flex-col min-h-0">
        <DataTable
          :columns="statisticsUsersColumns"
          :data="statisticsData?.data ?? []"
          :total-items="statisticsData?.pagination.total"
          :current-page="statisticsData?.pagination.current_page"
          :per-page="statisticsData?.pagination.per_page"
          :sorting="sortingState"
          :on-sorting-change="setSort"
          @update:page="setPage"
          @update:per-page="setPerPage"
        >
          <template #empty>Brak danych</template>
        </DataTable>
      </div>

      <HoursMonthlyOverview
        :months="monthly ?? []"
        :year="period.year"
        :pending="monthlyStatus === 'pending'"
      />
    </div>
  </Card>
</template>
