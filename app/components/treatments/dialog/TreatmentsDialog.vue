<script setup lang="ts">
import type { TreatmentPayload, TreatmentType } from '~/types'
import { useTreatments } from '~/composables/treatments/useTreatments'
import BaseHistoryButton from '~/components/base/history/BaseHistoryButton.vue'
import { TreatmentsEndpoints } from '~/features/treatments'

const props = defineProps<{
  isEdit?: boolean
  initialValues?: TreatmentType
}>()

const emit = defineEmits<{ close: [] }>()

const { addRecord, editRecord } = useTreatments()

async function onSubmit(values: TreatmentPayload) {
  if (props.isEdit && props.initialValues?.uuid) {
    await editRecord(props.initialValues.uuid, values).finally(() => emit('close'))
  } else {
    await addRecord(values).finally(() => emit('close'))
  }
}
</script>

<template>
  <Dialog open @update:open="emit('close')">
    <DialogContent>
      <DialogHeader class="flex flex-row items-center justify-between">
        <DialogTitle>{{ isEdit ? 'Edytuj usługę' : 'Dodaj usługę' }}</DialogTitle>
        <BaseHistoryButton
          v-if="isEdit && initialValues?.uuid"
          class="mr-6"
          :endpoint="TreatmentsEndpoints.HISTORY(initialValues.uuid)"
        />
      </DialogHeader>
      <TreatmentsForm :initial-values="initialValues" @submit="onSubmit" @cancel="emit('close')" />
    </DialogContent>
  </Dialog>
</template>
