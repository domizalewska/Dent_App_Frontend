<script setup lang="ts">
import type { AppointmentType, RoomType } from '~/types'
import { personName, toTimeOnly } from '~/utils/calendarEntry'

interface Props {
  rooms: RoomType[]
  appointments: AppointmentType[]
  date: Date
  startHour?: number
  endHour?: number
}

const props = withDefaults(defineProps<Props>(), { startHour: 7, endHour: 21 })
const emit = defineEmits<{ eventClick: [uuid: string] }>()

const HOUR_HEIGHT = 64

const hours = computed(() =>
  Array.from({ length: props.endHour - props.startHour }, (_, i) => props.startHour + i),
)

function minutes(time?: string | null): number {
  const [h = 0, m = 0] = toTimeOnly(time).split(':').map(Number)
  return h * 60 + m
}

function blockStyle(appointment: AppointmentType) {
  const start = minutes(appointment.start_time) - props.startHour * 60
  const end = appointment.end_time
    ? minutes(appointment.end_time) - props.startHour * 60
    : start + 30
  return {
    top: `${(Math.max(start, 0) / 60) * HOUR_HEIGHT}px`,
    height: `${(Math.max(end - start, 15) / 60) * HOUR_HEIGHT}px`,
  }
}

const appointmentsByRoom = computed(() => {
  const map = new Map<string, AppointmentType[]>()
  for (const appointment of props.appointments) {
    if (!appointment.room_uuid || !appointment.start_time) continue
    const list = map.get(appointment.room_uuid) ?? []
    list.push(appointment)
    map.set(appointment.room_uuid, list)
  }
  return map
})

const unassigned = computed(() => props.appointments.filter((a) => !a.room_uuid || !a.start_time))
</script>

<template>
  <div class="flex flex-col gap-3">
    <div class="rooms-day-plan-wrapper">
      <div
        class="rooms-day-plan"
        :style="{ gridTemplateColumns: `56px repeat(${rooms.length}, minmax(180px, 1fr))` }"
      >
        <div class="rooms-day-plan__head" />
        <div v-for="room in rooms" :key="room.uuid" class="rooms-day-plan__head">
          {{ room.name }}
        </div>

        <div class="relative" :style="{ height: `${hours.length * HOUR_HEIGHT}px` }">
          <div
            v-for="hour in hours"
            :key="hour"
            class="absolute right-2 text-[11px] text-muted-foreground"
            :style="{ top: `${(hour - startHour) * HOUR_HEIGHT}px` }"
          >
            {{ String(hour).padStart(2, '0') }}:00
          </div>
        </div>

        <div
          v-for="room in rooms"
          :key="room.uuid"
          class="rooms-day-plan__col relative"
          :style="{ height: `${hours.length * HOUR_HEIGHT}px` }"
        >
          <div
            v-for="hour in hours"
            :key="hour"
            class="absolute inset-x-0 border-t border-border/60"
            :style="{ top: `${(hour - startHour) * HOUR_HEIGHT}px` }"
          />
          <button
            v-for="appointment in appointmentsByRoom.get(room.uuid) ?? []"
            :key="appointment.uuid"
            type="button"
            class="absolute inset-x-1 overflow-hidden rounded-md border border-primary/40 bg-primary/10 px-2 py-1 text-left text-xs hover:bg-primary/20"
            :class="{ 'opacity-50 line-through': appointment.no_show }"
            :style="blockStyle(appointment)"
            @click="emit('eventClick', appointment.uuid)"
          >
            <div class="font-medium text-foreground truncate">
              {{ personName(appointment.patients?.[0]) || appointment.name || 'Wizyta' }}
            </div>
            <div class="text-muted-foreground truncate">
              {{ toTimeOnly(appointment.start_time) }}–{{ toTimeOnly(appointment.end_time) }} ·
              {{ personName(appointment.users?.[0]) }}
            </div>
          </button>
        </div>
      </div>
    </div>

    <div v-if="unassigned.length" class="rounded-xl border border-border p-3">
      <p class="mb-2 text-xs font-medium uppercase text-muted-foreground">
        Wizyty bez gabinetu lub godziny
      </p>
      <div class="flex flex-wrap gap-2">
        <button
          v-for="appointment in unassigned"
          :key="appointment.uuid"
          type="button"
          class="rounded-md border px-2 py-1 text-xs hover:bg-accent"
          @click="emit('eventClick', appointment.uuid)"
        >
          {{ personName(appointment.patients?.[0]) || appointment.name || 'Wizyta' }}
          {{ toTimeOnly(appointment.start_time) }}
        </button>
      </div>
    </div>
  </div>
</template>

<style scoped>
.rooms-day-plan-wrapper {
  max-height: 640px;
  overflow: auto;
  border: 1px solid hsl(var(--border));
  border-radius: 12px;
}

.rooms-day-plan {
  display: grid;
  min-width: 0;
}

.rooms-day-plan__head {
  position: sticky;
  top: 0;
  z-index: 1;
  padding: 10px 12px;
  font-size: 13px;
  font-weight: 500;
  background: hsl(var(--card));
  border-bottom: 1px solid hsl(var(--border));
}

.rooms-day-plan__col {
  border-left: 1px solid hsl(var(--border));
}
</style>
