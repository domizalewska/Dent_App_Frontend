<script setup lang="ts">
import { useJobPositions } from '~/composables/job-positions/useJobPositions'
import type { JobPosition } from '~/types/job-position/job-position.type'
import JobPositionForm from '~/components/job-positions/form/JobPositionForm.vue'
import BaseHistoryButton from '~/components/base/history/BaseHistoryButton.vue'
import BaseFilesSection from '~/components/base/file/BaseFilesSection.vue'
import { JobPositionsEndpoints } from '~/features/job-positions'

const props = defineProps<{
  record: JobPosition
}>()

const emit = defineEmits<{ close: [] }>()

const { editRecord } = useJobPositions()

async function onSubmit(values: JobPosition) {
  await editRecord(props.record.uuid, values).finally(() => emit('close'))
}
</script>

<template>
  <Dialog open @update:open="emit('close')">
    <DialogContent class="max-h-[90vh] overflow-y-auto">
      <DialogHeader class="flex flex-row items-center justify-between">
        <DialogTitle>Edytuj stanowisko</DialogTitle>
        <BaseHistoryButton class="mr-6" :endpoint="JobPositionsEndpoints.HISTORY(record.uuid)" />
      </DialogHeader>
      <JobPositionForm :initial-values="record" @submit="onSubmit" @cancel="emit('close')" />
      <BaseFilesSection
        class="border-t pt-4"
        :endpoint="JobPositionsEndpoints.FILES(record.uuid)"
        :download-url="(fileUuid) => JobPositionsEndpoints.FILE_DOWNLOAD(record.uuid, fileUuid)"
        :delete-url="(fileUuid) => JobPositionsEndpoints.FILE_DELETE(record.uuid, fileUuid)"
      />
    </DialogContent>
  </Dialog>
</template>
