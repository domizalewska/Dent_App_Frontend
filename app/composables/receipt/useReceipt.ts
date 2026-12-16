import { toast } from 'vue-sonner'
import { refreshNuxtData } from 'nuxt/app'
import { ReceiptEndpoints, receiptKey, receiptsAllKey } from '~/features/receipt'
import type { Receipt, ReceiptPayload } from '~/types'
import { toastSuccessStyle, toastErrorStyle } from '~/utils/toast'

export function useReceipt() {
  const { $api } = useNuxtApp()
  const api = $api as typeof $fetch

  async function addReceipt(payload: ReceiptPayload) {
    const request = api<Receipt>(ReceiptEndpoints.BASE, { method: 'POST', body: payload }).then(
      async (receipt) => {
        await refreshNuxtData([receiptKey, receiptsAllKey])
        return receipt
      },
    )
    toast.promise(request, {
      success: { message: 'Recepta została zapisana', style: toastSuccessStyle },
      error: { message: 'Błąd podczas zapisywania recepty', style: toastErrorStyle },
    })
    return request
  }

  async function deleteReceipt(uuid: string) {
    return toast.promise(
      api(ReceiptEndpoints.DETAILS(uuid), { method: 'DELETE' }).then(() =>
        refreshNuxtData([receiptKey, receiptsAllKey]),
      ),
      {
        success: { message: 'Recepta została usunięta', style: toastSuccessStyle },
        error: { message: 'Błąd podczas usuwania recepty', style: toastErrorStyle },
      },
    )
  }

  async function issueReceipt(uuid: string) {
    const receipt = await api<Receipt>(ReceiptEndpoints.ISSUE(uuid), { method: 'POST' }).catch(
      () => null,
    )
    await refreshNuxtData([receiptKey, receiptsAllKey])
    if (receipt) {
      toast('Recepta została wysłana do P1', {
        description: receipt.code ? `Kod recepty: ${receipt.code}` : undefined,
        style: toastSuccessStyle,
      })
    }
    return receipt
  }

  return { addReceipt, deleteReceipt, issueReceipt }
}
