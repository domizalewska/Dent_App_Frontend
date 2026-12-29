<script setup lang="ts">
import { Trash2 } from 'lucide-vue-next'
import type { AppointmentPayload, AppointmentType } from '~/types'
import { useAppointments } from '~/composables/appointments/useAppointments'
import AddAppointmentForm from '~/components/schedule-room/form/AddAppointmentForm.vue'
import { toDateOnly } from '~/utils/calendarEntry'
import BaseHistoryButton from '~/components/base/history/BaseHistoryButton.vue'
import BaseFilesSection from '~/components/base/file/BaseFilesSection.vue'
import VisitInvoiceButton from '~/components/invoices/button/VisitInvoiceButton.vue'
import { AppointmentsEndpoints } from '~/features/appointments'

interface Props {
  appointment?: AppointmentType
  date?: string
}

const props = defineProps<Props>()
const emit = defineEmits<{ close: [] }>()

const { addAppointment, editAppointment, deleteRecord } = useAppointments()
const showConfirm = ref(false)

const isEdit = computed(() => !!props.appointment)
const date = computed(() =>
  props.appointment ? toDateOnly(props.appointment.date) : (props.date ?? ''),
)

async function onSubmit(values: AppointmentPayload) {
  if (props.appointment) {
    await editAppointment(props.appointment.uuid, values).then(() => emit('close'))
  } else {
    await addAppointment(values).then(() => emit('close'))
  }
}

async function onDelete() {
  if (!props.appointment) return
  await deleteRecord(props.appointment.uuid).then(() => emit('close'))
}
</script>

<template>
  <Dialog open @update:open="emit('close')">
    <DialogContent class="max-h-[90vh] overflow-y-auto p-0">
      <DialogHeader class="flex flex-row items-center justify-between px-4 pt-6">
        <DialogTitle>{{ isEdit ? 'Edytuj wizytę' : 'Dodaj wizytę' }}</DialogTitle>
        <div v-if="appointment" class="mr-6 flex gap-2">
          <BaseHistoryButton :endpoint="AppointmentsEndpoints.HISTORY(appointment.uuid)" />
          <VisitInvoiceButton :calendar-uuid="appointment.uuid" />
          <Button variant="outline" size="icon" class="rounded-full" @click="showConfirm = true">
            <Trash2 class="size-4" />
          </Button>
        </div>
      </DialogHeader>
      <AddAppointmentForm
        :date="date"
        :initial-values="appointment"
        @submit="onSubmit"
        @cancel="emit('close')"
      />
      <BaseFilesSection
        v-if="appointment"
        class="border-t px-4 py-4"
        :endpoint="AppointmentsEndpoints.FILES(appointment.uuid)"
        :download-url="
          (fileUuid) => AppointmentsEndpoints.FILE_DOWNLOAD(appointment!.uuid, fileUuid)
        "
        :delete-url="(fileUuid) => AppointmentsEndpoints.FILE_DELETE(appointment!.uuid, fileUuid)"
      />
    </DialogContent>
  </Dialog>
  <BaseConfirmDialog
    v-if="showConfirm"
    title="Usuń wizytę"
    description="Wizyta zostanie trwale usunięta."
    @confirm="onDelete"
    @cancel="showConfirm = false"
  />
</template>
