<script setup lang="ts">
import { Icon } from '@iconify/vue'
import { useBreadcrumbs } from '~/composables/useBreadcrumbs'
import { useHeader } from '~/composables/useHeader'
import { useAPI } from '~/composables/useAPI'
import { formatDateToString } from '~/utils/formatDate'
import type { AppointmentType, RoomType } from '~/types'
import type { PaginatedResult } from '~/types/api/pagination.types'
import { RoomsEndpoints, roomsKey } from '~/features/rooms'
import {
  APPOINTMENT_FILTER_PREFIX,
  AppointmentsEndpoints,
  appointmentsByRoomKey,
} from '~/features/appointments'
import { dateRangeQuery } from '~/utils/calendarEntry'
import { format } from 'date-fns'
import RoomPlanCalendar from '~/components/schedule-room/calendar/RoomPlanCalendar.vue'
import AppointmentDialog from '~/components/schedule-room/dialog/AppointmentDialog.vue'

definePageMeta({
  layout: 'dashboard',
})

const { can } = usePermissions()
const { set } = useBreadcrumbs()
set([{ name: 'Grafik wizyt', link: '/schedule-room' }])

const { setHeader, resetHeader } = useHeader()
resetHeader()
setHeader('Grafik wizyt')

const currentDate = ref(new Date())

function goPrevDay() {
  const d = new Date(currentDate.value)
  d.setDate(d.getDate() - 1)
  currentDate.value = d
}

function goNextDay() {
  const d = new Date(currentDate.value)
  d.setDate(d.getDate() + 1)
  currentDate.value = d
}

function goToday() {
  currentDate.value = new Date()
}

const dateParam = computed(() => format(currentDate.value, 'yyyy-MM-dd'))

const { data: roomsData } = useAPI<RoomType[]>(RoomsEndpoints.LIST_SELECT, {
  key: roomsKey,
})
const rooms = computed(() => roomsData.value ?? [])

const { data: appointmentsData, pending } = useAPI<PaginatedResult<AppointmentType>>(
  AppointmentsEndpoints.BASE,
  {
    key: appointmentsByRoomKey,
    query: computed(() =>
      dateRangeQuery(APPOINTMENT_FILTER_PREFIX, dateParam.value, dateParam.value),
    ),
  },
)
const appointments = computed(() => appointmentsData.value?.data ?? [])

const { open, close, activeComponent, activeProps } = useDialog()

function openAddDialog() {
  open(AppointmentDialog, { date: dateParam.value })
}

function openEditDialog(uuid: string) {
  const appointment = appointments.value.find((a) => a.uuid === uuid)
  if (appointment) open(AppointmentDialog, { appointment })
}
</script>

<template>
  <Card class="h-full overflow-hidden">
    <div class="flex items-center justify-between px-4 py-3 border-b border-border">
      <div class="flex items-center gap-4">
        <div class="flex items-center gap-2">
          <Button variant="outline" size="icon" aria-label="Poprzedni dzień" @click="goPrevDay">
            <Icon icon="lucide:chevron-left" class="size-4" />
          </Button>

          <Button variant="outline" @click="goToday">Dziś</Button>

          <span class="min-w-[130px] text-center text-sm font-medium">
            {{ formatDateToString(currentDate, 'd MMMM yyyy') }}
          </span>

          <Button variant="outline" size="icon" aria-label="Następny dzień" @click="goNextDay">
            <Icon icon="lucide:chevron-right" class="size-4" />
          </Button>
        </div>
      </div>

      <Button v-if="can('calendar.edit')" @click="openAddDialog">
        <Icon icon="lucide:plus" class="size-4" />
        Dodaj wizytę
      </Button>
    </div>

    <component :is="activeComponent" v-bind="activeProps" @close="close" />

    <div class="p-4">
      <div v-if="pending" class="flex h-[400px] items-center justify-center text-muted-foreground">
        Wczytywanie planu dnia...
      </div>

      <RoomPlanCalendar
        v-else-if="rooms.length"
        :rooms="rooms"
        :appointments="appointments"
        :date="currentDate"
        @event-click="openEditDialog"
      />

      <div v-else class="flex h-[400px] items-center justify-center text-muted-foreground">
        Brak skonfigurowanych gabinetów
      </div>
    </div>
  </Card>
</template>
