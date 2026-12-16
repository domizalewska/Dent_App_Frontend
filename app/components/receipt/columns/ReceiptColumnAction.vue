<script setup lang="ts">
import { Send, Trash2 } from 'lucide-vue-next'
import { useReceipt } from '~/composables/receipt/useReceipt'
import { type Receipt, ReceiptStatus } from '~/types'

const props = defineProps<{ receipt: Receipt }>()

const { deleteReceipt, issueReceipt } = useReceipt()
const sending = ref(false)

async function send() {
  sending.value = true
  await issueReceipt(props.receipt.uuid)
  sending.value = false
}

function remove() {
  if (confirm('Usunąć tę receptę?')) deleteReceipt(props.receipt.uuid)
}
</script>

<template>
  <div class="flex items-center justify-end gap-1">
    <Button
      v-if="receipt.status === ReceiptStatus.DRAFT"
      variant="outline"
      size="sm"
      :disabled="sending"
      @click="send"
    >
      <Send class="size-4" />
      {{ sending ? 'Wysyłanie…' : 'Wyślij do P1' }}
    </Button>
    <Button
      v-if="receipt.status === ReceiptStatus.DRAFT"
      variant="ghost"
      size="icon"
      aria-label="Usuń szkic"
      @click="remove"
    >
      <Trash2 class="size-4 text-destructive" />
    </Button>
  </div>
</template>
