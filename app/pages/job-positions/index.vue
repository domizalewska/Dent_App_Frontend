<script setup lang="ts">
import DataTable from '~/components/ui/data-table/data-table.vue'
import { useBreadcrumbs } from '~/composables/useBreadcrumbs'
import { useHeader } from '~/composables/useHeader'
import type { JobPosition } from '~/types/job-position/job-position.type'
import { jobPositionsColumns } from '~/features/job-positions/job-positions.columns'
import { JobPositionsEndpoints, jobPositionsKey } from '~/features/job-positions'
import BaseTableSearch from '~/components/base/search/BaseTableSearch.vue'
import { Icon } from '@iconify/vue'
import JobPositionAddDialog from '~/components/job-positions/dialog/JobPositionAddDialog.vue'
import JobPositionEditDialog from '~/components/job-positions/dialog/JobPositionEditDialog.vue'
import { useDialog } from '~/composables/useDialog'

definePageMeta({
  layout: 'dashboard',
})

const { can } = usePermissions()
const { set } = useBreadcrumbs()
const { setHeader, resetHeader } = useHeader()
set([{ name: 'Stanowiska pracy', link: '/job-positions' }])
resetHeader()
setHeader('Stanowiska pracy')

const { open, close, activeProps, activeComponent } = useDialog()

const {
  globalSearch,
  setSearch,
  paramsData,
  setPage,
  setPerPage,
  setSort,
  sortingState,
  fullFilterList,
} = usePagination({ stateKey: jobPositionsKey, initialSort: 'name,asc' })

const { data: jobPositionsData } = await usePaginatedAPI<JobPosition>(JobPositionsEndpoints.BASE, {
  key: jobPositionsKey,
  query: paramsData,
})

function addDialogOpen() {
  open(JobPositionAddDialog)
}

function onEdit(record: JobPosition) {
  open(JobPositionEditDialog, { record })
}
</script>

<template>
  <Card class="h-full px-6">
    <div class="flex flex-col">
      <BaseHeader>
        <template #left>
          <div class="flex gap-2">
            <BaseExportFile
              :params="fullFilterList"
              :extensions="['xlsx', 'csv', 'pdf']"
              :endpoint="JobPositionsEndpoints.EXPORT"
              file-name="Tabela stanowisk"
            />
          </div>
        </template>
        <template #right>
          <div class="flex gap-2">
            <BaseTableSearch :model-value="globalSearch ?? undefined" @search="setSearch" />
            <Button v-if="can('jobPosition.edit')" variant="default" @click="addDialogOpen">
              <span class="text-sm text-color mt-2 mb-2">
                {{ 'Dodaj wpis' }}
              </span>
              <Icon icon="lucide:plus" />
            </Button>
          </div>
        </template>
      </BaseHeader>
    </div>
    <component :is="activeComponent" v-bind="activeProps" @close="close" />
    <div class="h-full flex flex-col min-h-0">
      <DataTable
        v-if="jobPositionsData?.data"
        :columns="jobPositionsColumns"
        :data="jobPositionsData.data"
        :total-items="jobPositionsData.pagination.total"
        :current-page="jobPositionsData.pagination.current_page"
        :per-page="jobPositionsData.pagination.per_page"
        :sorting="sortingState"
        :on-sorting-change="setSort"
        :on-row-click="(row) => onEdit(row)"
        @update:page="setPage"
        @update:per-page="setPerPage"
      />
    </div>
  </Card>
</template>
