<script setup lang="ts">
import { PencilIcon, PlusIcon, Trash2Icon } from 'lucide-vue-next'
import UserJobDialog from '~/components/users/jobs/UserJobDialog.vue'
import { useAPI } from '~/composables/useAPI'
import { useUserJobs } from '~/composables/user-jobs/useUserJobs'
import { UserJobsEndpoints, userJobsKey } from '~/features/user-jobs'
import { CONTRACT_TYPE_LABELS, type PaginatedResult, type UserJob } from '~/types'

const props = defineProps<{
  userUuid: string
}>()

const { data, status } = await useAPI<PaginatedResult<UserJob>>(
  () => UserJobsEndpoints.FOR_USER(props.userUuid),
  { key: userJobsKey(props.userUuid), query: { perPage: 100 } },
)

const { deleteJob } = useUserJobs(props.userUuid)

const jobs = computed(() => data.value?.data ?? [])
const dialogOpen = ref(false)
const editing = ref<UserJob | undefined>()
const today = new Date().toISOString().slice(0, 10)

const dateFormatter = new Intl.DateTimeFormat('pl-PL', { dateStyle: 'medium' })
const formatDate = (date: string | null) =>
  date ? dateFormatter.format(new Date(date)) : 'bezterminowo'
const isCurrent = (job: UserJob) => job.starts_at <= today && (!job.ends_at || job.ends_at >= today)
const formatWorkingTime = (job: UserJob) =>
  job.working_time == null ? 'bez etatu' : `${job.working_time.toLocaleString('pl-PL')} etatu`

function openNew() {
  editing.value = undefined
  dialogOpen.value = true
}

function openEdit(job: UserJob) {
  editing.value = job
  dialogOpen.value = true
}

async function remove(job: UserJob) {
  if (confirm(`Usunąć umowę od ${formatDate(job.starts_at)}?`)) {
    await deleteJob(job.uuid)
  }
}
</script>

<template>
  <Card class="rounded-t-none">
    <CardHeader class="flex flex-row items-center justify-between">
      <div>
        <CardTitle>Umowy</CardTitle>
        <CardDescription
          >Rodzaj umowy, etat i okres obowiązywania - podstawa normy godzin.</CardDescription
        >
      </div>
      <Button size="sm" class="rounded-lg" @click="openNew">
        <PlusIcon class="size-4" />
        Dodaj umowę
      </Button>
    </CardHeader>
    <CardContent>
      <div v-if="status === 'pending'" class="space-y-3">
        <div v-for="i in 2" :key="i" class="h-16 rounded-lg bg-muted animate-pulse" />
      </div>
      <p v-else-if="jobs.length === 0" class="py-8 text-center text-sm text-muted-foreground">
        Pracownik nie ma jeszcze żadnej umowy - bez umowy norma godzin wynosi 0.
      </p>
      <ul v-else class="divide-y divide-border rounded-lg border">
        <li v-for="job in jobs" :key="job.uuid" class="flex items-center gap-4 px-4 py-3">
          <div class="flex-1 min-w-0">
            <div class="flex flex-wrap items-center gap-2">
              <span class="font-medium">{{ CONTRACT_TYPE_LABELS[job.contract_type] }}</span>
              <Badge variant="secondary">{{ formatWorkingTime(job) }}</Badge>
              <Badge v-if="job.is_medical" variant="outline">Pracownik medyczny</Badge>
              <Badge v-if="isCurrent(job)">Obowiązuje</Badge>
            </div>
            <p class="mt-1 text-sm text-muted-foreground">
              {{ formatDate(job.starts_at) }} – {{ formatDate(job.ends_at) }}
              <span v-if="job.notes"> · {{ job.notes }}</span>
            </p>
          </div>
          <Button variant="ghost" size="icon" aria-label="Edytuj umowę" @click="openEdit(job)">
            <PencilIcon class="size-4" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Usuń umowę" @click="remove(job)">
            <Trash2Icon class="size-4 text-destructive" />
          </Button>
        </li>
      </ul>
    </CardContent>
  </Card>

  <UserJobDialog
    v-if="dialogOpen"
    :user-uuid="userUuid"
    :record="editing"
    @close="dialogOpen = false"
  />
</template>
