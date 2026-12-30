<script setup lang="ts">
import { InvoiceBuyerType, type InvoiceOptions, type InvoicePayload } from '~/types'
import { useInvoiceDialog, useInvoices } from '~/composables/invoices/useInvoices'
import InvoiceForm from '~/components/invoices/form/InvoiceForm.vue'
import { InvoicesEndpoints } from '~/features/invoices'

const props = defineProps<{
  invoiceUuid?: string
  calendarUuid?: string
  patientUuid?: string
  correctedUuid?: string
}>()

const { close } = useInvoiceDialog()
const { getVisitDraft, getCorrectionDraft, getInvoice, saveInvoice, issueInvoice } = useInvoices()
const { $api } = useNuxtApp()
const api = $api as typeof $fetch

const options = ref<InvoiceOptions | null>(null)
const initialValues = ref<InvoicePayload | null>(null)
const correctedNumber = ref<string | null>(null)
const baseGross = ref<number | undefined>()
const saving = ref(false)

const title = computed(() => {
  if (correctedNumber.value) return `Faktura korygująca do ${correctedNumber.value}`
  if (props.invoiceUuid) return 'Edycja szkicu faktury'
  return props.calendarUuid ? 'Faktura za wizytę' : 'Nowa faktura'
})

function blankPayload(): InvoicePayload {
  const today = new Date().toISOString().slice(0, 10)
  return {
    buyer_type: InvoiceBuyerType.PATIENT,
    buyer_name: '',
    buyer_address_line1: '',
    issue_date: today,
    sale_date: today,
    payment_method: 'CASH',
    vat_exemption_basis: 'ART_43_1_19',
    items: [{ name: '', quantity: 1, unit_price_gross: 0, vat_rate: 'zw' }],
  }
}

async function loadInitialValues(): Promise<InvoicePayload | null> {
  if (props.invoiceUuid) {
    const invoice = await getInvoice(props.invoiceUuid)
    if (!invoice) return null
    correctedNumber.value = invoice.corrected_invoice?.number ?? null
    if (invoice.corrected_invoice_uuid) {
      baseGross.value = (invoice.correction_base_items ?? []).reduce(
        (sum, item) => sum + item.gross,
        0,
      )
    }
    return {
      ...invoice,
      items: (invoice.items ?? []).map((item) => ({
        dental_examination_uuid: item.dental_examination_uuid,
        name: item.name,
        quantity: item.quantity,
        unit_price_gross: item.unit_price_gross,
        vat_rate: item.vat_rate,
      })),
    }
  }
  if (props.correctedUuid) {
    const draft = await getCorrectionDraft(props.correctedUuid)
    if (!draft) return null
    const original = await getInvoice(props.correctedUuid)
    correctedNumber.value = original?.number ?? null
    baseGross.value = draft.items.reduce(
      (sum, item) => sum + item.unit_price_gross * item.quantity,
      0,
    )
    return { ...draft, correction_reason: '' }
  }
  if (props.calendarUuid) {
    const draft = await getVisitDraft(props.calendarUuid, props.patientUuid)
    if (!draft) return null
    return draft.items.length ? draft : { ...draft, items: blankPayload().items }
  }
  return blankPayload()
}

onMounted(async () => {
  const [loadedOptions, values] = await Promise.all([
    api<InvoiceOptions>(InvoicesEndpoints.OPTIONS).catch(() => null),
    loadInitialValues(),
  ])
  if (!loadedOptions || !values) {
    close()
    return
  }
  options.value = loadedOptions
  initialValues.value = values
})

async function handleSubmit(payload: InvoicePayload, issue: boolean) {
  saving.value = true
  const invoice = await saveInvoice(payload, props.invoiceUuid)
  if (invoice && issue) await issueInvoice(invoice.uuid)
  saving.value = false
  if (invoice) close()
}
</script>

<template>
  <Dialog open @update:open="close">
    <DialogContent class="sm:max-w-3xl max-h-[90vh] flex flex-col overflow-hidden p-0">
      <DialogHeader class="border-b px-4 py-3">
        <DialogTitle class="text-md font-large">{{ title }}</DialogTitle>
      </DialogHeader>
      <InvoiceForm
        v-if="options && initialValues"
        :class="{ 'pointer-events-none opacity-60': saving }"
        :initial-values="initialValues"
        :options="options"
        :base-gross="baseGross"
        @confirm="handleSubmit"
        @cancel="close"
      />
      <div v-else class="flex items-center justify-center py-16 text-sm text-muted-foreground">
        Wczytywanie…
      </div>
    </DialogContent>
  </Dialog>
</template>
