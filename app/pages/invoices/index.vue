<script setup lang="ts">
import { FilePlus } from 'lucide-vue-next'
import { useBreadcrumbs } from '~/composables/useBreadcrumbs'
import { useHeader } from '~/composables/useHeader'
import { useInvoiceDialog } from '~/composables/invoices/useInvoices'
import BaseHeader from '~/components/base/header/BaseHeader.vue'
import BaseTableSearch from '~/components/base/search/BaseTableSearch.vue'
import DataTable from '~/components/ui/data-table/data-table.vue'
import InvoiceDialog from '~/components/invoices/dialog/InvoiceDialog.vue'
import { InvoiceStatus, KsefStatus, type Invoice } from '~/types'
import { invoiceColumns, InvoicesEndpoints, invoicesKey } from '~/features/invoices'

definePageMeta({ layout: 'dashboard' })

const { set } = useBreadcrumbs()
const { setHeader, resetHeader } = useHeader()
const route = useRoute()
const router = useRouter()
const { can } = usePermissions()
const { state: dialog, openNew, openForVisit } = useInvoiceDialog()

set([{ name: 'Faktury', link: '/invoices' }])
resetHeader()
setHeader('Faktury')

const {
  globalSearch,
  paramsData,
  setPage,
  setPerPage,
  setSort,
  sortingState,
  setSearch,
  setFilters,
  filters,
} = usePagination({ stateKey: invoicesKey })

const { data } = await usePaginatedAPI<Invoice>(InvoicesEndpoints.BASE, {
  key: invoicesKey,
  query: paramsData,
})

const filterOptions = [
  { label: 'Wszystkie', value: '' },
  { label: 'Szkice', value: `status:${InvoiceStatus.DRAFT}` },
  { label: 'Wystawione', value: `status:${InvoiceStatus.ISSUED}` },
  { label: 'Do wysłania do KSeF', value: `ksef_status:${KsefStatus.NOT_SENT}` },
  { label: 'Odrzucone przez KSeF', value: `ksef_status:${KsefStatus.REJECTED}` },
]

const activeFilter = computed(() => {
  const entry = Object.entries(filters.value)[0]
  if (!entry) return ''
  const field = entry[0].replace(/^invoice\[(.+)]$/, '$1')
  return `${field}:${entry[1]}`
})

function applyFilter(value: string) {
  if (!value) {
    setFilters({})
    return
  }
  const [field, status] = value.split(':')
  setFilters({ [`invoice[${field}]`]: status })
}

onMounted(() => {
  const { visit, patient } = route.query
  if (typeof visit === 'string' && visit) {
    openForVisit(visit, typeof patient === 'string' ? patient : undefined)
    router.replace({ query: {} })
  }
})
</script>

<template>
  <Card class="h-full">
    <div class="flex flex-col px-4">
      <BaseHeader>
        <template #left>
          <div class="flex items-center gap-2">
            <BaseTableSearch :model-value="globalSearch ?? undefined" @search="setSearch" />
            <div class="flex gap-1">
              <Button
                v-for="option in filterOptions"
                :key="option.value"
                size="sm"
                :variant="activeFilter === option.value ? 'secondary' : 'ghost'"
                @click="applyFilter(option.value)"
              >
                {{ option.label }}
              </Button>
            </div>
          </div>
        </template>
        <template #right>
          <Button v-if="can('invoice.edit')" @click="openNew">
            <FilePlus class="size-4" />
            Nowa faktura
          </Button>
        </template>
      </BaseHeader>
    </div>

    <div class="h-full flex flex-col min-h-0 px-4">
      <DataTable
        :columns="invoiceColumns"
        :data="data?.data ?? []"
        :total-items="data?.pagination.total"
        :current-page="data?.pagination.current_page"
        :per-page="data?.pagination.per_page"
        :sorting="sortingState"
        :on-sorting-change="setSort"
        @update:page="setPage"
        @update:per-page="setPerPage"
      >
        <template #empty>Brak faktur</template>
      </DataTable>
    </div>

    <InvoiceDialog
      v-if="dialog"
      :invoice-uuid="dialog.invoiceUuid"
      :calendar-uuid="dialog.calendarUuid"
      :patient-uuid="dialog.patientUuid"
    />
  </Card>
</template>
