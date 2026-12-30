<script setup lang="ts" generic="T extends { uuid: string }">
import { Icon } from '@iconify/vue'
import DataTable from '~/components/ui/data-table/data-table.vue'
import BaseTableSearch from '~/components/base/search/BaseTableSearch.vue'
import BaseCrudDialog from '~/components/base/crud/BaseCrudDialog.vue'
import { Card } from '~/components/ui/card'
import type { CrudConfig } from '~/types'

interface Props {
  config: CrudConfig<T>
  embedded?: boolean
}

const props = withDefaults(defineProps<Props>(), { embedded: false })

if (!props.embedded) {
  const { set } = useBreadcrumbs()
  const { setHeader, resetHeader } = useHeader()
  set([{ name: props.config.title, link: props.config.link }])
  resetHeader()
  setHeader(props.config.title)
}

const { globalSearch, paramsData, setPage, setPerPage, setSort, sortingState, fullFilterList, setSearch } =
  usePagination({
    stateKey: `${props.config.key}-table`,
    initialSort: props.config.initialSort,
  })

const { data, status } = await usePaginatedAPI<T>(props.config.endpoints.BASE, {
  key: props.config.key,
  query: paramsData,
})

const { can } = usePermissions()
const canEdit = computed(() => can(`${props.config.permission}.edit`))

const dialogRecord = ref<T | undefined>()
const isDialogOpen = ref(false)

function openDialog(record?: T) {
  dialogRecord.value = record
  isDialogOpen.value = true
}
</script>

<template>
  <component :is="embedded ? 'div' : Card" :class="embedded ? 'flex h-full min-h-0 flex-col' : 'h-full'">
    <div class="flex flex-col px-4">
      <BaseHeader>
        <template #right>
          <div class="flex gap-2">
            <BaseTableSearch :model-value="globalSearch ?? undefined" @search="setSearch" />
            <BaseExportFile
              v-if="config.endpoints.EXPORT"
              :params="fullFilterList"
              :extensions="['xlsx', 'csv', 'pdf']"
              :endpoint="config.endpoints.EXPORT"
              :file-name="config.title"
            />
            <Button v-if="canEdit" @click="openDialog()">
              <span class="text-color font-normal">Dodaj</span>
              <Icon icon="lucide:plus" />
            </Button>
          </div>
        </template>
      </BaseHeader>
    </div>

    <BaseCrudDialog
      v-if="isDialogOpen"
      :key="dialogRecord?.uuid ?? 'new'"
      :config="config"
      :record="dialogRecord"
      @close="isDialogOpen = false"
    />

    <div class="h-full flex flex-col min-h-0 px-4">
      <BaseTableSkeleton v-if="status === 'pending' && !data" :columns="config.columns.length" />
      <DataTable
        v-else
        :columns="config.columns"
        :data="data?.data ?? []"
        :total-items="data?.pagination.total"
        :current-page="data?.pagination.current_page"
        :per-page="data?.pagination.per_page"
        :sorting="sortingState"
        :on-sorting-change="setSort"
        :on-row-click="(row: T) => openDialog(row)"
        @update:page="setPage"
        @update:per-page="setPerPage"
      >
        <template #empty>Brak danych</template>
      </DataTable>
    </div>
  </component>
</template>
