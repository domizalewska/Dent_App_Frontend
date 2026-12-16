<script setup lang="ts">
import { Clock } from 'lucide-vue-next'
import type { AppointmentType, Patient } from '~/types'
import { formatDateToString } from '~/utils/formatDate'
import { personName, toDateOnly, toTimeOnly } from '~/utils/calendarEntry'

interface Props {
  patient: Patient
  lastAppointment?: AppointmentType
}

defineProps<Props>()
</script>

<template>
  <Card class="overflow-hidden rounded-lg">
    <CardHeader class="px-6 pb-2 pt-4">
      <CardTitle class="text-xs font-medium text-muted-foreground tracking-wide uppercase">
        Ostatnia wizyta
      </CardTitle>
    </CardHeader>
    <CardContent class="px-6 pt-4">
      <div v-if="lastAppointment" class="flex items-center gap-3 rounded-lg border p-3">
        <Clock class="size-4 shrink-0 text-muted-foreground" />
        <div class="flex flex-col gap-0.5">
          <span class="text-sm font-medium">{{ lastAppointment.name ?? 'Wizyta' }}</span>
          <span class="text-xs text-muted-foreground">
            {{ formatDateToString(toDateOnly(lastAppointment.date), 'dd MMMM yyyy') }}
            {{ toTimeOnly(lastAppointment.start_time) }}
          </span>
          <span class="text-xs text-muted-foreground">
            {{ personName(lastAppointment.users?.[0]) }}
          </span>
        </div>
      </div>
      <p v-else class="text-xs text-muted-foreground">Brak poprzednich wizyt</p>
    </CardContent>
  </Card>
</template>
