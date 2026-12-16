<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import ScheduleEventForm from '~/components/schedule/form/ScheduleEventForm.vue'
import type { ScheduleEvent, ScheduleEventPayload } from '~/types'
import { useSchedule } from '~/composables/schedule/useSchedule'

interface Props {
  scheduleEvent?: ScheduleEvent
  initialValues?: ScheduleEvent
}

const props = defineProps<Props>()
const emit = defineEmits(['close'])

const { addEvent, updateEvent, deleteEvent } = useSchedule()
const showConfirm = ref(false)

async function onSubmit(payload: ScheduleEventPayload) {
  if (props.scheduleEvent) {
    await updateEvent(props.scheduleEvent.uuid, payload)
  } else {
    await addEvent(payload)
  }
  emit('close')
}

async function onDelete() {
  if (!props.scheduleEvent) return
  await deleteEvent(props.scheduleEvent.uuid)
  showConfirm.value = false
  emit('close')
}
</script>

<template>
  <Dialog open @update:open="emit('close')">
    <DialogContent class="max-h-[90vh] overflow-y-auto p-0 gap-0">
      <DialogHeader class="flex flex-row items-center justify-between px-4 pt-6 pb-0">
        <DialogTitle>{{ scheduleEvent ? 'Edytuj wpis' : 'Dodaj wpis do grafiku' }}</DialogTitle>
        <Button
          v-if="scheduleEvent"
          variant="outline"
          size="icon"
          class="rounded-full mr-6"
          @click="showConfirm = true"
        >
          <Trash2 class="size-4" />
        </Button>
      </DialogHeader>
      <ScheduleEventForm
        :schedule-event="scheduleEvent"
        :initial-values="initialValues"
        @submit="onSubmit"
        @cancel="emit('close')"
      />
    </DialogContent>
  </Dialog>
  <BaseConfirmDialog
    v-if="showConfirm"
    title="Usuń wpis"
    description="Wpis zostanie usunięty z grafiku."
    @confirm="onDelete"
    @cancel="showConfirm = false"
  />
</template>
