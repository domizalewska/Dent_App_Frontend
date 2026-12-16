<script setup lang="ts">
import type { HistoryEntry } from '~/types'
import { HistoryEventType } from '~/types'
import type { PaginatedResult } from '~/types/api/pagination.types'
import { formatDateToString } from '~/utils/formatDate'

interface Props {
  endpoint: string
  title?: string
}

const props = withDefaults(defineProps<Props>(), { title: 'Historia zmian' })
const emit = defineEmits<{ close: [] }>()

const page = ref(1)

const { data, pending } = useAPI<PaginatedResult<HistoryEntry>>(() => props.endpoint, {
  query: computed(() => ({ page: page.value, perPage: 20, sort: 'created_at,desc' })),
})

const typeLabel: Record<HistoryEventType, string> = {
  [HistoryEventType.CREATE]: 'Utworzenie',
  [HistoryEventType.UPDATE]: 'Zmiana',
  [HistoryEventType.DELETE]: 'Usunięcie',
}

function changedKeys(entry: HistoryEntry): string[] {
  return [...new Set([...Object.keys(entry.change_from ?? {}), ...Object.keys(entry.change_to ?? {})])]
}

function display(value: unknown): string {
  if (value === null || value === undefined || value === '') return '—'
  if (Array.isArray(value)) return value.length ? value.join(', ') : '—'
  if (typeof value === 'object') return JSON.stringify(value)
  return String(value)
}
</script>

<template>
  <Dialog open @update:open="emit('close')">
    <DialogContent class="max-h-[85vh] max-w-2xl flex flex-col overflow-hidden p-0">
      <DialogHeader class="border-b px-4 py-3">
        <DialogTitle>{{ title }}</DialogTitle>
      </DialogHeader>
      <div class="flex-1 overflow-y-auto px-4 py-3">
        <p v-if="pending" class="text-sm text-muted-foreground">Wczytywanie…</p>
        <p v-else-if="!data?.data.length" class="text-sm text-muted-foreground">
          Brak zapisanych zmian
        </p>
        <ol v-else class="flex flex-col gap-3">
          <li v-for="entry in data.data" :key="entry.uuid" class="rounded-lg border p-3 text-sm">
            <div class="mb-2 flex items-center justify-between gap-2">
              <span class="font-medium">{{ typeLabel[entry.type] ?? entry.type }}</span>
              <span class="text-xs text-muted-foreground">
                {{ formatDateToString(entry.created_at, 'dd.MM.yyyy HH:mm') }}
                <template v-if="entry.user">
                  · {{ entry.user.first_name }} {{ entry.user.last_name }}
                </template>
              </span>
            </div>
            <table class="w-full text-xs">
              <tbody>
                <tr v-for="key in changedKeys(entry)" :key="key" class="align-top">
                  <td class="w-1/4 py-0.5 pr-2 text-muted-foreground">{{ key }}</td>
                  <td class="w-3/8 py-0.5 pr-2 line-through opacity-60 break-all">
                    {{ display(entry.change_from?.[key]) }}
                  </td>
                  <td class="w-3/8 py-0.5 break-all">{{ display(entry.change_to?.[key]) }}</td>
                </tr>
              </tbody>
            </table>
          </li>
        </ol>
      </div>
      <div
        v-if="data && data.last_page > 1"
        class="flex items-center justify-between border-t px-4 py-2 text-xs"
      >
        <Button variant="ghost" size="sm" :disabled="page <= 1" @click="page--">Nowsze</Button>
        <span class="text-muted-foreground">{{ page }} / {{ data.last_page }}</span>
        <Button variant="ghost" size="sm" :disabled="page >= data.last_page" @click="page++">
          Starsze
        </Button>
      </div>
    </DialogContent>
  </Dialog>
</template>
