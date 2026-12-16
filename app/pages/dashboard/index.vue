<script setup lang="ts">
import { useBreadcrumbs } from '~/composables/useBreadcrumbs'
import { useHeader } from '~/composables/useHeader'
import { ActivityIcon, CalendarIcon, StethoscopeIcon } from 'lucide-vue-next'
import { useAPI } from '~/composables/useAPI'
import type { AppointmentType, RoomType, User } from '~/types'
import { AppointmentsEndpoints, appointmentsTodayKey } from '~/features/appointments'
import { TeamActivityEndpoints, teamActivityKey } from '~/features/team-activity'
import { RoomsEndpoints } from '~/features/rooms'
import { toTimeOnly } from '~/utils/calendarEntry'

definePageMeta({
  layout: 'dashboard',
})

const WORKING_MINUTES_PER_ROOM = 12 * 60

const { set } = useBreadcrumbs()
const { setHeader, resetHeader } = useHeader()

set([{ name: 'Pulpit', link: '/dashboard' }])
resetHeader()
setHeader('Pulpit')

const { data: appointmentsData, status } = await useAPI<AppointmentType[]>(
  AppointmentsEndpoints.TODAY,
  {
    key: appointmentsTodayKey,
    server: false,
  },
)

const appointments = computed(() =>
  [...(appointmentsData.value ?? [])].sort((a, b) =>
    toTimeOnly(a.start_time).localeCompare(toTimeOnly(b.start_time)),
  ),
)

const { data: teamData, status: teamStatus } = await useAPI<User[]>(TeamActivityEndpoints.TODAY, {
  key: teamActivityKey,
  server: false,
})

const { data: roomsData } = await useAPI<RoomType[]>(RoomsEndpoints.LIST_SELECT, {
  key: 'dashboard-rooms',
  server: false,
})

function minutes(time?: string | null): number {
  const [h = 0, m = 0] = toTimeOnly(time).split(':').map(Number)
  return h * 60 + m
}

const noShowCount = computed(() => appointments.value.filter((a) => a.no_show).length)

const activeDoctorsCount = computed(
  () => new Set(appointments.value.flatMap((a) => (a.users ?? []).map((u) => u.uuid))).size,
)

const roomOccupancy = computed(() => {
  const roomsCount = roomsData.value?.length ?? 0
  if (!roomsCount) return '—'
  const booked = appointments.value
    .filter((a) => a.room_uuid && a.start_time && a.end_time)
    .reduce((sum, a) => sum + Math.max(minutes(a.end_time) - minutes(a.start_time), 0), 0)
  return `${Math.min(Math.round((booked / (roomsCount * WORKING_MINUTES_PER_ROOM)) * 100), 100)}%`
})
</script>

<template>
  <div class="flex h-screen">
    <div class="flex flex-col gap-6 w-full">
      <div class="grid grid-cols-3 gap-4 w-full">
        <StatisticWidgets
          label="Wizyty dzisiaj"
          :value="appointments.length"
          :icon="CalendarIcon"
          :hint="noShowCount ? `${noShowCount} nieodbytych` : undefined"
        />
        <StatisticWidgets
          label="Lekarze z wizytami"
          :value="activeDoctorsCount"
          :icon="StethoscopeIcon"
          :hint="`${teamData?.length ?? 0} osób w pracy`"
        />
        <StatisticWidgets
          label="Obłożenie gabinetów"
          :value="roomOccupancy"
          :icon="ActivityIcon"
          hint="Względem 12 h pracy gabinetu"
        />
      </div>
      <div class="flex gap-6 w-full">
        <ClientOnly>
          <ScheduleWidgets :appointments="appointments" :loading="status === 'pending'" />
          <template #fallback>
            <ScheduleWidgets :appointments="[]" :loading="true" />
          </template>
        </ClientOnly>
      </div>
      <div class="flex gap-6 w-full">
        <ClientOnly>
          <TeamActivityWidget :users="teamData ?? []" :loading="teamStatus === 'pending'" />
          <template #fallback>
            <TeamActivityWidget :users="[]" :loading="true" />
          </template>
        </ClientOnly>
      </div>
    </div>
  </div>
</template>
