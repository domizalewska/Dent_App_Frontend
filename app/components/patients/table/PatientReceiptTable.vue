<script setup lang="ts">
import { patientReceiptColumns, ReceiptEndpoints, receiptKey } from '~/features/receipt'
import DataTable from '~/components/ui/data-table/data-table.vue'
import type { Receipt } from '~/types'

interface Props {
  patientUuid: string
}

const props = defineProps<Props>()

const { paramsData, setPage, setPerPage, setSort, sortingState } = usePagination({
  stateKey: `patient-receipts-${props.patientUuid}`,
  initialSort: 'created_at,desc',
})

const { data: receiptData } = usePaginatedAPI<Receipt>(
  () => ReceiptEndpoints.BY_PATIENT(props.patientUuid),
  { key: receiptKey, query: paramsData },
)
</script>
<template>
  <DataTable
    :columns="patientReceiptColumns"
    :data="receiptData?.data ?? []"
    :total-items="receiptData?.pagination.total"
    :current-page="receiptData?.pagination.current_page"
    :per-page="receiptData?.pagination.per_page"
    :sorting="sortingState"
    :on-sorting-change="setSort"
    @update:page="setPage"
    @update:per-page="setPerPage"
  >
    <template #empty>Brak recept</template>
  </DataTable>
</template>
