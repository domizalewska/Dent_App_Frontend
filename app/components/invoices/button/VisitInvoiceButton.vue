<script setup lang="ts">
import { ReceiptText } from 'lucide-vue-next'

const props = defineProps<{
  calendarUuid: string
  patientUuid?: string
  compact?: boolean
}>()

const { can } = usePermissions()

function open() {
  navigateTo({
    path: '/invoices',
    query: {
      visit: props.calendarUuid,
      ...(props.patientUuid ? { patient: props.patientUuid } : {}),
    },
  })
}
</script>

<template>
  <Button
    v-if="can('invoice.edit')"
    variant="outline"
    :size="compact ? 'sm' : 'default'"
    :class="compact ? '' : 'rounded-full'"
    title="Wystaw fakturę za wizytę"
    @click="open"
  >
    <ReceiptText class="size-4" />
    <span v-if="compact">Faktura</span>
  </Button>
</template>
