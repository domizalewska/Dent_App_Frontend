<script setup lang="ts">
import type { ReceiptPayload } from '~/types'
import { useReceipt } from '~/composables/receipt/useReceipt'
import ReceiptForm from '~/components/receipt/form/ReceiptForm.vue'

interface Props {
  patientUuid?: string
}

const props = defineProps<Props>()
const emit = defineEmits(['close'])

const { addReceipt, issueReceipt } = useReceipt()

async function handleSubmit(
  values: Omit<ReceiptPayload, 'patient_uuid'> & { patient_uuid?: string },
  send: boolean,
) {
  const receipt = await addReceipt({
    ...values,
    patient_uuid: props.patientUuid ?? values.patient_uuid ?? '',
  }).catch(() => null)
  if (!receipt) return
  emit('close')
  if (send) await issueReceipt(receipt.uuid)
}
</script>

<template>
  <Dialog open @update:open="emit('close')">
    <DialogContent class="max-h-[85vh] flex flex-col overflow-hidden p-0">
      <DialogHeader class="border-b px-4 py-3">
        <DialogTitle class="text-md font-large">Nowa recepta</DialogTitle>
      </DialogHeader>
      <ReceiptForm :with-patient="!patientUuid" @confirm="handleSubmit" @cancel="emit('close')" />
    </DialogContent>
  </Dialog>
</template>
