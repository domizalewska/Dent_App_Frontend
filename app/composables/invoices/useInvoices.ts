import { toast } from 'vue-sonner'
import { refreshNuxtData } from 'nuxt/app'
import { InvoicesEndpoints, invoicesKey } from '~/features/invoices'
import { type Invoice, type InvoicePayload, KsefStatus } from '~/types'
import { toastSuccessStyle } from '~/utils/toast'

export function useInvoices() {
  const { $api } = useNuxtApp()
  const api = $api as typeof $fetch

  async function run<T>(request: Promise<T>, success?: string): Promise<T | null> {
    const result = await request.catch(() => null)
    if (result !== null) {
      await refreshNuxtData(invoicesKey)
      if (success) toast(success, { style: toastSuccessStyle })
    }
    return result
  }

  function getVisitDraft(calendarUuid: string, patientUuid?: string) {
    return api<InvoicePayload>(InvoicesEndpoints.VISIT_DRAFT(calendarUuid), {
      query: patientUuid ? { patient_uuid: patientUuid } : undefined,
    }).catch(() => null)
  }

  function getCorrectionDraft(uuid: string) {
    return api<InvoicePayload>(InvoicesEndpoints.CORRECTION_DRAFT(uuid)).catch(() => null)
  }

  function getInvoice(uuid: string) {
    return api<Invoice>(InvoicesEndpoints.DETAILS(uuid)).catch(() => null)
  }

  function saveInvoice(payload: InvoicePayload, uuid?: string) {
    return run(
      api<Invoice>(uuid ? InvoicesEndpoints.DETAILS(uuid) : InvoicesEndpoints.BASE, {
        method: uuid ? 'PUT' : 'POST',
        body: payload,
      }),
      payload.corrected_invoice_uuid
        ? 'Szkic korekty został zapisany'
        : 'Szkic faktury został zapisany',
    )
  }

  function deleteInvoice(uuid: string) {
    return run(
      api(InvoicesEndpoints.DETAILS(uuid), { method: 'DELETE' }).then(() => true),
      'Szkic faktury został usunięty',
    )
  }

  async function issueInvoice(uuid: string) {
    const invoice = await run(api<Invoice>(InvoicesEndpoints.ISSUE(uuid), { method: 'POST' }))
    if (invoice) toast(`Wystawiono fakturę ${invoice.number}`, { style: toastSuccessStyle })
    return invoice
  }

  function markPaid(uuid: string, paidAt: string | null) {
    return run(
      api<Invoice>(InvoicesEndpoints.PAID(uuid), { method: 'PATCH', body: { paid_at: paidAt } }),
      paidAt ? 'Faktura oznaczona jako opłacona' : 'Cofnięto oznaczenie zapłaty',
    )
  }

  function sendToKsef(uuid: string) {
    return run(
      api<Invoice>(InvoicesEndpoints.KSEF(uuid), { method: 'POST' }),
      'Faktura wysłana do KSeF, trwa przetwarzanie',
    )
  }

  async function refreshKsefStatus(uuid: string) {
    const invoice = await run(api<Invoice>(InvoicesEndpoints.KSEF_STATUS(uuid), { method: 'POST' }))
    if (!invoice) return null
    const messages: Record<KsefStatus, string> = {
      [KsefStatus.ACCEPTED]: `KSeF przyjął fakturę: ${invoice.ksef_number}`,
      [KsefStatus.REJECTED]: 'KSeF odrzucił fakturę',
      [KsefStatus.PENDING]: 'Faktura jest jeszcze przetwarzana w KSeF',
      [KsefStatus.NOT_SENT]: 'Faktura nie została wysłana',
    }
    toast(messages[invoice.ksef_status], {
      description: invoice.ksef_error ?? undefined,
      style: toastSuccessStyle,
    })
    return invoice
  }

  async function download(url: string, fileName: string) {
    const blob = await api<Blob>(url, { responseType: 'blob' }).catch(() => null)
    if (!blob) return
    const href = URL.createObjectURL(blob)
    const link = document.createElement('a')
    link.href = href
    link.download = fileName
    link.click()
    URL.revokeObjectURL(href)
  }

  function downloadPdf(invoice: Invoice) {
    const name = (invoice.number ?? `szkic-${invoice.uuid}`).replaceAll('/', '-')
    return download(InvoicesEndpoints.PDF(invoice.uuid), `${name}.pdf`)
  }

  function downloadUpo(invoice: Invoice) {
    return download(InvoicesEndpoints.UPO(invoice.uuid), `UPO-${invoice.ksef_number}.xml`)
  }

  return {
    getVisitDraft,
    getCorrectionDraft,
    getInvoice,
    saveInvoice,
    deleteInvoice,
    issueInvoice,
    markPaid,
    sendToKsef,
    refreshKsefStatus,
    downloadPdf,
    downloadUpo,
  }
}

type InvoiceDialogState = {
  invoiceUuid?: string
  calendarUuid?: string
  patientUuid?: string
  correctedUuid?: string
} | null

export function useInvoiceDialog() {
  const state = useState<InvoiceDialogState>('invoice-dialog', () => null)

  return {
    state,
    openNew: () => (state.value = {}),
    openForVisit: (calendarUuid: string, patientUuid?: string) =>
      (state.value = { calendarUuid, patientUuid }),
    openEdit: (invoiceUuid: string) => (state.value = { invoiceUuid }),
    openCorrection: (correctedUuid: string) => (state.value = { correctedUuid }),
    close: () => (state.value = null),
  }
}
