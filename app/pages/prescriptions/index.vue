<script setup lang="ts">
import { FilePlus } from 'lucide-vue-next'
import { useBreadcrumbs } from '~/composables/useBreadcrumbs'
import { useHeader } from '~/composables/useHeader'
import BaseHeader from '~/components/base/header/BaseHeader.vue'
import BaseTableSearch from '~/components/base/search/BaseTableSearch.vue'
import DataTable from '~/components/ui/data-table/data-table.vue'
import ReceiptDialog from '~/components/receipt/dialog/ReceiptDialog.vue'
import type { Receipt } from '~/types'
import { allReceiptsColumns, ReceiptEndpoints, receiptsAllKey } from '~/features/receipt'

definePageMeta({ layout: 'dashboard' })

const { can } = usePermissions()
const { set } = useBreadcrumbs()
const { setHeader, resetHeader } = useHeader()

set([{ name: 'Recepty', link: '/prescriptions' }])
resetHeader()
setHeader('Recepty')

const { globalSearch, paramsData, setPage, setPerPage, setSort, sortingState, setSearch } =
  usePagination({
    stateKey: receiptsAllKey,
  })

const { data } = await usePaginatedAPI<Receipt>(ReceiptEndpoints.BASE, {
  key: receiptsAllKey,
  query: paramsData,
})

const showDialog = ref(false)
</script>

<template>
  <Card class="h-full">
    <div class="flex flex-col px-4">
      <BaseHeader>
        <template #left>
          <BaseTableSearch :model-value="globalSearch ?? undefined" @search="setSearch" />
        </template>
        <template #right>
          <Button v-if="can('prescription.edit')" @click="showDialog = true">
            <FilePlus class="size-4" />
            Wystaw receptę
          </Button>
        </template>
      </BaseHeader>
    </div>

    <div class="h-full flex flex-col min-h-0 px-4">
      <DataTable
        :columns="allReceiptsColumns"
        :data="data?.data ?? []"
        :total-items="data?.pagination.total"
        :current-page="data?.pagination.current_page"
        :per-page="data?.pagination.per_page"
        :sorting="sortingState"
        :on-sorting-change="setSort"
        @update:page="setPage"
        @update:per-page="setPerPage"
      >
        <template #empty>Brak recept</template>
      </DataTable>
    </div>

    <ReceiptDialog v-if="showDialog" @close="showDialog = false" />
  </Card>
</template>
