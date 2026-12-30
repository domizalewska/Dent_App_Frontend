import { toast } from 'vue-sonner'
import { refreshNuxtData } from 'nuxt/app'
import { InvoiceSettingsEndpoints, invoiceSettingsKey } from '~/features/invoices'
import type { InvoiceSettings } from '~/types'
import { toastSuccessStyle } from '~/utils/toast'

export function useInvoiceSettings() {
  const { $api } = useNuxtApp()
  const api = $api as typeof $fetch

  const { data: settings, status } = useAPI<InvoiceSettings>(InvoiceSettingsEndpoints.BASE, {
    key: invoiceSettingsKey,
  })

  async function save(request: Promise<InvoiceSettings>, success: string) {
    const result = await request.catch(() => null)
    if (result) {
      settings.value = result
      await refreshNuxtData(invoiceSettingsKey)
      toast(success, { style: toastSuccessStyle })
    }
    return result
  }

  function activate(nip: string, ksefToken: string | null) {
    return save(
      api<InvoiceSettings>(InvoiceSettingsEndpoints.ACTIVATE, {
        method: 'POST',
        body: { nip, ksef_token: ksefToken || null },
      }),
      'Moduł faktur został odblokowany',
    )
  }

  function updateKsefToken(ksefToken: string) {
    return save(
      api<InvoiceSettings>(InvoiceSettingsEndpoints.KSEF_TOKEN, {
        method: 'PUT',
        body: { ksef_token: ksefToken },
      }),
      'Token KSeF został sprawdzony i zapisany',
    )
  }

  return { settings, status, activate, updateKsefToken }
}
