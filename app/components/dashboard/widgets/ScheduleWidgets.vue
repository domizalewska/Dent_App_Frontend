<script setup lang="ts">
import { ArrowRightIcon, ClockIcon } from 'lucide-vue-next'
import type { AppointmentType } from '~/types'
import { personName, toTimeOnly } from '~/utils/calendarEntry'

defineProps<{
  appointments: AppointmentType[]
  loading?: boolean
}>()
</script>

<template>
  <div class="rounded-2xl border border-border bg-card shadow-sm overflow-hidden w-full">
    <div class="flex items-center justify-between px-6 py-5">
      <div class="flex items-center gap-2">
        <ClockIcon class="size-5 text-muted-foreground" />
        <h3 class="text-lg font-semibold text-foreground">Grafik na dziś</h3>
      </div>
      <NuxtLink
        to="/schedule-room"
        class="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
      >
        Pełny grafik
        <ArrowRightIcon class="size-4" />
      </NuxtLink>
    </div>
    <div class="border-t border-border" />
    <div v-if="loading" class="px-6 py-8 space-y-4">
      <div v-for="i in 4" :key="i" class="h-14 rounded-md bg-muted animate-pulse" />
    </div>

    <div
      v-else-if="appointments.length === 0"
      class="px-6 py-10 text-center text-muted-foreground text-sm"
    >
      Brak wizyt zaplanowanych na dziś.
    </div>

    <div v-else class="divide-y divide-border">
      <div
        v-for="appt in appointments"
        :key="appt.uuid"
        class="flex items-center gap-4 px-6 py-3 text-sm"
        :class="{ 'opacity-50 line-through': appt.no_show }"
      >
        <span class="w-24 shrink-0 font-medium tabular-nums">
          {{ toTimeOnly(appt.start_time) }}–{{ toTimeOnly(appt.end_time) }}
        </span>
        <span class="flex-1 truncate text-foreground">
          {{ personName(appt.patients?.[0]) || appt.name || 'Wizyta' }}
        </span>
        <span class="w-40 truncate text-muted-foreground">
          {{ personName(appt.users?.[0]) }}
        </span>
        <span class="w-28 truncate text-right text-muted-foreground">
          {{ appt.room?.name ?? '' }}
        </span>
      </div>
    </div>
  </div>
</template>
