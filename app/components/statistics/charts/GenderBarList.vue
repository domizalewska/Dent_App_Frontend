<script setup lang="ts">
import { computed, ref } from 'vue'
import type { GenderSplit } from '~/types'

const props = withDefaults(
  defineProps<{
    items: { name: string; split: GenderSplit }[]
    limit?: number
  }>(),
  { limit: 10 },
)

const expanded = ref(false)
const visible = computed(() => (expanded.value ? props.items : props.items.slice(0, props.limit)))
const max = computed(() => Math.max(1, ...props.items.map((item) => item.split.total)))
const hovered = ref<string | null>(null)

const segments = (split: GenderSplit) => [
  { key: 'female', label: 'Kobiety', value: split.female, color: 'var(--series-1)' },
  { key: 'male', label: 'Mężczyźni', value: split.male, color: 'var(--series-2)' },
  {
    key: 'unknown',
    label: 'Brak danych',
    value: split.unknown_gender,
    color: 'var(--series-neutral)',
  },
]
</script>

<template>
  <div class="viz-root">
    <div class="mb-3 flex flex-wrap gap-4 text-xs text-muted-foreground">
      <span class="flex items-center gap-1.5"
        ><span class="size-2.5 rounded-sm bg-[var(--series-1)]" />Kobiety</span
      >
      <span class="flex items-center gap-1.5"
        ><span class="size-2.5 rounded-sm bg-[var(--series-2)]" />Mężczyźni</span
      >
      <span class="flex items-center gap-1.5"
        ><span class="size-2.5 rounded-sm bg-[var(--series-neutral)]" />Brak danych</span
      >
    </div>
    <p v-if="items.length === 0" class="py-6 text-center text-sm text-muted-foreground">
      Brak danych.
    </p>
    <ul class="space-y-2.5">
      <li
        v-for="item in visible"
        :key="item.name"
        class="grid grid-cols-[minmax(0,14rem)_1fr_auto] items-center gap-3 text-sm"
        @mouseenter="hovered = item.name"
        @mouseleave="hovered = null"
      >
        <span class="truncate" :title="item.name">{{ item.name }}</span>
        <div class="relative h-3">
          <div class="flex h-3 gap-[2px]" :style="{ width: `${(item.split.total / max) * 100}%` }">
            <div
              v-for="segment in segments(item.split).filter((s) => s.value > 0)"
              :key="segment.key"
              class="h-full first:rounded-l last:rounded-r"
              :style="{ flexGrow: segment.value, background: segment.color }"
            />
          </div>
          <div
            v-if="hovered === item.name"
            class="pointer-events-none absolute left-0 top-4 z-10 rounded-md border bg-popover px-2.5 py-1.5 text-xs shadow-md"
          >
            <div class="font-medium">{{ item.name }}</div>
            <div
              v-for="segment in segments(item.split)"
              :key="segment.key"
              class="flex items-center gap-1.5 text-muted-foreground"
            >
              <span class="size-2 rounded-sm" :style="{ background: segment.color }" />
              {{ segment.label }}:
              <span class="font-medium text-foreground tabular-nums">{{ segment.value }}</span>
            </div>
          </div>
        </div>
        <span class="w-14 text-right font-medium tabular-nums">{{ item.split.total }}</span>
      </li>
    </ul>
    <Button
      v-if="items.length > limit"
      variant="link"
      size="sm"
      class="mt-2 px-0"
      @click="expanded = !expanded"
    >
      {{ expanded ? 'Pokaż mniej' : `Pokaż wszystkie (${items.length})` }}
    </Button>
  </div>
</template>

<style src="./chart-colors.css"></style>
