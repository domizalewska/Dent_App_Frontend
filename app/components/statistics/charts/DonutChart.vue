<script setup lang="ts">
import { computed, ref } from 'vue'

export type DonutSlice = { key: string; label: string; value: number; color: string }

const props = withDefaults(
  defineProps<{ slices: DonutSlice[]; size?: number; centerLabel?: string }>(),
  {
    size: 160,
    centerLabel: 'razem',
  },
)

const hovered = ref<string | null>(null)
const total = computed(() => props.slices.reduce((sum, s) => sum + s.value, 0))
const radius = computed(() => props.size / 2)
const thickness = 22

const arcs = computed(() => {
  let angle = -Math.PI / 2
  const visible = props.slices.filter((s) => s.value > 0)
  const gap = visible.length > 1 ? 0.02 : 0
  return visible.map((slice) => {
    const sweep = (slice.value / total.value) * Math.PI * 2
    const start = angle + gap / 2
    const end = angle + sweep - gap / 2
    angle += sweep
    return { ...slice, path: arc(start, Math.max(end, start + 0.001)) }
  })
})

function arc(start: number, end: number): string {
  const r = radius.value
  const inner = r - thickness
  const large = end - start > Math.PI ? 1 : 0
  const p = (rad: number, a: number) => `${r + rad * Math.cos(a)},${r + rad * Math.sin(a)}`
  if (end - start >= Math.PI * 2 - 0.01) {
    return `M${p(r, 0)} A${r},${r} 0 1 1 ${p(r, Math.PI)} A${r},${r} 0 1 1 ${p(r, 0)} M${p(inner, 0)} A${inner},${inner} 0 1 0 ${p(inner, Math.PI)} A${inner},${inner} 0 1 0 ${p(inner, 0)} Z`
  }
  return `M${p(r, start)} A${r},${r} 0 ${large} 1 ${p(r, end)} L${p(inner, end)} A${inner},${inner} 0 ${large} 0 ${p(inner, start)} Z`
}

const percent = (value: number) => (total.value ? Math.round((value / total.value) * 1000) / 10 : 0)
const centerValue = computed(() => {
  const slice = props.slices.find((s) => s.key === hovered.value)
  return slice
    ? { value: slice.value, label: slice.label }
    : { value: total.value, label: props.centerLabel }
})
</script>

<template>
  <div class="viz-root flex flex-wrap items-center gap-6">
    <svg :width="size" :height="size" role="img" class="shrink-0">
      <circle
        v-if="total === 0"
        :cx="radius"
        :cy="radius"
        :r="radius - thickness / 2"
        fill="none"
        class="stroke-muted"
        :stroke-width="thickness"
      />
      <path
        v-for="slice in arcs"
        :key="slice.key"
        :d="slice.path"
        :fill="slice.color"
        fill-rule="evenodd"
        :opacity="hovered && hovered !== slice.key ? 0.45 : 1"
        @mouseenter="hovered = slice.key"
        @mouseleave="hovered = null"
      />
      <text
        :x="radius"
        :y="radius - 4"
        text-anchor="middle"
        class="fill-foreground text-xl font-semibold tabular-nums"
      >
        {{ centerValue.value }}
      </text>
      <text
        :x="radius"
        :y="radius + 14"
        text-anchor="middle"
        class="fill-muted-foreground text-[11px]"
      >
        {{ centerValue.label }}
      </text>
    </svg>
    <ul class="flex min-w-36 flex-col gap-2 text-sm">
      <li
        v-for="slice in slices"
        :key="slice.key"
        class="flex items-center gap-2"
        @mouseenter="hovered = slice.key"
        @mouseleave="hovered = null"
      >
        <span class="size-2.5 shrink-0 rounded-sm" :style="{ background: slice.color }" />
        <span class="text-muted-foreground">{{ slice.label }}</span>
        <span class="ml-auto font-medium tabular-nums">{{ slice.value }}</span>
        <span class="w-12 text-right text-xs text-muted-foreground tabular-nums"
          >{{ percent(slice.value) }}%</span
        >
      </li>
    </ul>
  </div>
</template>

<style src="./chart-colors.css"></style>
