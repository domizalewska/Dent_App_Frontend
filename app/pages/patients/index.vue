<script setup lang="ts">
import DataTable from '~/components/ui/data-table/data-table.vue'
import { useBreadcrumbs } from '~/composables/useBreadcrumbs'
import { useHeader } from '~/composables/useHeader'
import type { Patient } from '~/types'
import { patientsColumns, PatientsEndpoints, patientsKey } from '~/features/patients'
import BaseSkeletonHeader from '~/components/base/skeleton/header/BaseSkeletonHeader.vue'
import BaseTableSkeleton from '~/components/base/skeleton/table/BaseTableSkeleton.vue'
import BaseTableSearch from '~/components/base/search/BaseTableSearch.vue'
import BaseHeader from '~/components/base/header/BaseHeader.vue'
import BaseExportFile from '~/components/base/export/BaseExportFile.vue'
import { useDialog } from '~/composables/useDialog'
import { Icon } from '@iconify/vue'
import PatientDialog from '~/components/patients/dialog/PatientDialog.vue'
import { PatientRoutes } from '~/types/routes'
import { useRouter } from '#vue-router'

definePageMeta({
  layout: 'dashboard',
})

const { can } = usePermissions()
const {
  globalSearch,
  setSearch,
  paramsData,
  setPage,
  setPerPage,
  setSort,
  sortingState,
  fullFilterList,
} = usePagination({
  stateKey: 'patient-table',
  initialSort: 'created_at,desc',
})

const { set } = useBreadcrumbs()
const router = useRouter()

const { open, close, activeComponent, activeProps } = useDialog()

set([{ name: 'Pacjenci', link: '/patients' }])

const { setHeader, resetHeader } = useHeader()

resetHeader()
setHeader('Pacjenci')

const { data: patientsData, pending } = await usePaginatedAPI<Patient>(PatientsEndpoints.BASE, {
  key: patientsKey,
  query: paramsData,
})

async function addOpenDialog() {
  open(PatientDialog)
}
</script>

<template>
  <Card class="h-full px-6">
    <div class="flex flex-col">
      <div v-if="pending" class="flex justify-center items-center">
        <BaseSkeletonHeader />
        <BaseTableSkeleton :columns="4" />
      </div>
      <BaseHeader v-if="patientsData?.data">
        <template #right>
          <div class="flex gap-2">
            <BaseTableSearch :model-value="globalSearch ?? undefined" @search="setSearch" />
            <BaseExportFile
              :params="fullFilterList"
              :extensions="['xlsx', 'csv', 'pdf']"
              :endpoint="PatientsEndpoints.EXPORT"
              file-name="Tabela pacjentów"
            />
            <Button v-if="can('patient.edit')" @click="addOpenDialog()">
              <template #default>
                <span class="text-color font-normal">
                  {{ 'Dodaj wpis' }}
                </span>
                <Icon icon="lucide:plus" />
              </template>
            </Button>
          </div>
        </template>
      </BaseHeader>
      <component :is="activeComponent" v-bind="activeProps" @close="close" />
      <div class="flex-1 min-h-0">
        <DataTable
          v-if="patientsData?.data"
          :columns="patientsColumns"
          :data="patientsData.data"
          :total-items="patientsData.pagination.total"
          :current-page="patientsData.pagination.current_page"
          :per-page="patientsData.pagination.per_page"
          :sorting="sortingState"
          :on-sorting-change="setSort"
          :on-row-click="(row) => router.push(PatientRoutes.PATIENT_PROFILE(row.uuid))"
          @update:page="setPage"
          @update:per-page="setPerPage"
        />
      </div>
    </div>
  </Card>
</template>
