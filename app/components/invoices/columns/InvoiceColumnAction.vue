<script setup lang="ts">
import {
  BadgeCheck,
  CircleDollarSign,
  FileCheck2,
  FileDown,
  FilePenLine,
  ExternalLink,
  MoreHorizontal,
  Pencil,
  RefreshCw,
  Send,
  Trash2,
  Undo2,
} from 'lucide-vue-next'
import { useInvoiceDialog, useInvoices } from '~/composables/invoices/useInvoices'
import { type Invoice, InvoiceKind, InvoiceStatus, KsefStatus } from '~/types'

const props = defineProps<{ invoice: Invoice }>()

const {
  deleteInvoice,
  issueInvoice,
  markPaid,
  sendToKsef,
  refreshKsefStatus,
  downloadPdf,
  downloadUpo,
} = useInvoices()
const { openEdit, openCorrection } = useInvoiceDialog()
const { can } = usePermissions()

const busy = ref(false)
const canEdit = computed(() => can('invoice.edit'))
const isDraft = computed(() => props.invoice.status === InvoiceStatus.DRAFT)
const isIssued = computed(() => props.invoice.status === InvoiceStatus.ISSUED)
const ksef = computed(() => props.invoice.ksef_status)
const canCorrect = computed(() => isIssued.value && props.invoice.kind === InvoiceKind.VAT)
const canSendToKsef = computed(
  () =>
    isIssued.value && (ksef.value === KsefStatus.NOT_SENT || ksef.value === KsefStatus.REJECTED),
)
const paymentLocked = computed(
  () => ksef.value === KsefStatus.PENDING || ksef.value === KsefStatus.ACCEPTED,
)

async function withBusy(action: () => Promise<unknown>) {
  busy.value = true
  await action()
  busy.value = false
}

function issue() {
  if (confirm('Wystawić fakturę? Po wystawieniu otrzyma numer i nie będzie można jej edytować.')) {
    withBusy(() => issueInvoice(props.invoice.uuid))
  }
}

function remove() {
  if (confirm('Usunąć ten szkic faktury?')) withBusy(() => deleteInvoice(props.invoice.uuid))
}

function today() {
  return new Date().toISOString().slice(0, 10)
}
</script>

<template>
  <div class="flex items-center justify-end gap-1">
    <Button v-if="canEdit && isDraft" variant="outline" size="sm" :disabled="busy" @click="issue">
      <FileCheck2 class="size-4" />
      Wystaw
    </Button>
    <Button
      v-else-if="canEdit && canSendToKsef"
      variant="outline"
      size="sm"
      :disabled="busy"
      @click="withBusy(() => sendToKsef(invoice.uuid))"
    >
      <Send class="size-4" />
      {{ busy ? 'Wysyłanie…' : 'Wyślij do KSeF' }}
    </Button>
    <Button
      v-else-if="ksef === KsefStatus.PENDING"
      variant="outline"
      size="sm"
      :disabled="busy"
      @click="withBusy(() => refreshKsefStatus(invoice.uuid))"
    >
      <RefreshCw class="size-4" :class="{ 'animate-spin': busy }" />
      Sprawdź status
    </Button>

    <DropdownMenu>
      <DropdownMenuTrigger as-child>
        <Button variant="ghost" size="icon" aria-label="Więcej akcji">
          <MoreHorizontal class="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" class="w-56">
        <DropdownMenuItem class="cursor-pointer" @click="downloadPdf(invoice)">
          <FileDown class="size-4" />
          Pobierz PDF
        </DropdownMenuItem>
        <DropdownMenuItem
          v-if="ksef === KsefStatus.ACCEPTED"
          class="cursor-pointer"
          @click="downloadUpo(invoice)"
        >
          <BadgeCheck class="size-4" />
          Pobierz UPO
        </DropdownMenuItem>
        <DropdownMenuItem v-if="invoice.verification_url" as-child class="cursor-pointer">
          <a :href="invoice.verification_url" target="_blank" rel="noopener">
            <ExternalLink class="size-4" />
            Weryfikacja w KSeF
          </a>
        </DropdownMenuItem>
        <template v-if="canEdit">
          <DropdownMenuItem v-if="isDraft" class="cursor-pointer" @click="openEdit(invoice.uuid)">
            <Pencil class="size-4" />
            Edytuj szkic
          </DropdownMenuItem>
          <DropdownMenuItem
            v-if="canCorrect"
            class="cursor-pointer"
            @click="openCorrection(invoice.uuid)"
          >
            <FilePenLine class="size-4" />
            Wystaw korektę
          </DropdownMenuItem>
          <template v-if="isIssued && !paymentLocked">
            <DropdownMenuItem
              v-if="!invoice.paid_at"
              class="cursor-pointer"
              @click="withBusy(() => markPaid(invoice.uuid, today()))"
            >
              <CircleDollarSign class="size-4" />
              Oznacz jako opłaconą
            </DropdownMenuItem>
            <DropdownMenuItem
              v-else
              class="cursor-pointer"
              @click="withBusy(() => markPaid(invoice.uuid, null))"
            >
              <Undo2 class="size-4" />
              Cofnij zapłatę
            </DropdownMenuItem>
          </template>
          <DropdownMenuItem
            v-if="ksef === KsefStatus.PENDING || ksef === KsefStatus.REJECTED"
            class="cursor-pointer"
            @click="withBusy(() => refreshKsefStatus(invoice.uuid))"
          >
            <RefreshCw class="size-4" />
            Odśwież status KSeF
          </DropdownMenuItem>
          <template v-if="isDraft">
            <DropdownMenuSeparator />
            <DropdownMenuItem class="cursor-pointer text-destructive" @click="remove">
              <Trash2 class="size-4 text-destructive" />
              Usuń szkic
            </DropdownMenuItem>
          </template>
        </template>
      </DropdownMenuContent>
    </DropdownMenu>
  </div>
</template>
