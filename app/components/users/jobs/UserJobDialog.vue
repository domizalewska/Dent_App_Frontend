<script setup lang="ts">
import UserJobForm from '~/components/users/jobs/UserJobForm.vue'
import { useUserJobs } from '~/composables/user-jobs/useUserJobs'
import type { UserJob, UserJobPayload } from '~/types'

const props = defineProps<{
  userUuid: string
  record?: UserJob
}>()

const emit = defineEmits<{ close: [] }>()

const { addJob, editJob } = useUserJobs(props.userUuid)

async function onSubmit(values: UserJobPayload) {
  const request = props.record ? editJob(props.record.uuid, values) : addJob(values)
  await request
  emit('close')
}
</script>

<template>
  <Dialog open @update:open="emit('close')">
    <DialogContent class="max-h-[90vh] overflow-y-auto sm:max-w-lg">
      <DialogHeader>
        <DialogTitle>{{ record ? 'Edytuj umowę' : 'Nowa umowa' }}</DialogTitle>
        <DialogDescription>
          Umowa określa normę godzin w statystykach: 8 h × etat na dzień roboczy, a dla pracownika
          medycznego 7 h 35 min × etat.
        </DialogDescription>
      </DialogHeader>
      <UserJobForm :initial-values="record" @submit="onSubmit" @cancel="emit('close')" />
    </DialogContent>
  </Dialog>
</template>
