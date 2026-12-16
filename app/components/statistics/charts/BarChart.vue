<script setup lang="ts">
import { computed, ref } from 'vue'
import { useElementSize } from '@vueuse/core'

export type BarSeries = { key: string; label: string; color: string }

const props = withDefaults(
  defineProps<{
    categories: string[]
    series: BarSeries[]
    values: Record<string, number[]>
    height?: number
    unit?: string
  }>(),
  { height: 240, unit: '' },
)

const container = ref<HTMLElement | null>(null)
const { width } = useElementSize(container)
const hovered = ref<{ category: number; series: number } | null>(null)

const margin = { top: 20, right: 8, bottom: 28, left: 36 }
const innerWidth = computed(() => Math.max(width.value - margin.left - margin.right, 0))
const innerHeight = computed(() => props.height - margin.top - margin.bottom)

const max = computed(() => {
  const highest = Math.max(0, ...props.series.flatMap((s) => props.values[s.key] ?? []))
  if (highest <= 4) return 4
  const step = 10 ** Math.floor(Math.log10(highest))
  return Math.ceil(highest / step) * step
})

const ticks = computed(() => Array.from({ length: 5 }, (_, i) => Math.round((max.value / 4) * i)))
const band = computed(() =>
  props.categories.length ? innerWidth.value / props.categories.length : 0,
)
const barGap = 2
const barWidth = computed(() => {
  const available = band.value * 0.7
  return Math.max((available - barGap * (props.series.length - 1)) / props.series.length, 2)
})

const y = (value: number) => innerHeight.value - (value / max.value) * innerHeight.value
const x = (category: number, series: number) =>
  category * band.value + band.value * 0.15 + series * (barWidth.value + barGap)

function barPath(px: number, value: number): string {
  const top = y(value)
  const h = innerHeight.value - top
  if (h <= 0) return ''
  const r = Math.min(4, barWidth.value / 2, h)
  const w = barWidth.value
  return `M${px},${innerHeight.value} V${top + r} Q${px},${top} ${px + r},${top} H${px + w - r} Q${px + w},${top} ${px + w},${top + r} V${innerHeight.value} Z`
}

const tooltip = computed(() => {
  if (!hovered.value) return null
  const { category, series } = hovered.value
  const s = props.series[series]!
  const value = props.values[s.key]?.[category] ?? 0
  return {
    left: margin.left + x(category, series) + barWidth.value / 2,
    top: margin.top + y(value),
    title: props.categories[category],
    label: s.label,
    value,
    color: s.color,
  }
})
</script>

<template>
  <div ref="container" class="viz-root relative w-full">
    <div class="mb-2 flex flex-wrap gap-4 text-xs text-muted-foreground">
      <span v-for="s in series" :key="s.key" class="flex items-center gap-1.5">
        <span class="size-2.5 rounded-sm" :style="{ background: s.color }" />
        {{ s.label }}
      </span>
    </div>
    <svg v-if="width > 0" :width="width" :height="height" role="img">
      <g :transform="`translate(${margin.left},${margin.top})`">
        <g v-for="tick in ticks" :key="tick">
          <line
            :x1="0"
            :x2="innerWidth"
            :y1="y(tick)"
            :y2="y(tick)"
            class="stroke-border"
            stroke-width="1"
          />
          <text
            :x="-6"
            :y="y(tick)"
            dy="0.32em"
            text-anchor="end"
            class="fill-muted-foreground text-[10px] tabular-nums"
          >
            {{ tick }}
          </text>
        </g>
        <g v-for="(category, ci) in categories" :key="category">
          <text
            :x="ci * band + band / 2"
            :y="innerHeight + 16"
            text-anchor="middle"
            class="fill-muted-foreground text-[10px]"
          >
            {{ category }}
          </text>
          <g v-for="(s, si) in series" :key="s.key">
            <path
              :d="barPath(x(ci, si), values[s.key]?.[ci] ?? 0)"
              :fill="s.color"
              :opacity="hovered && (hovered.category !== ci || hovered.series !== si) ? 0.45 : 1"
            />
            <rect
              :x="x(ci, si) - 1"
              :y="0"
              :width="barWidth + 2"
              :height="innerHeight"
              fill="transparent"
              @mouseenter="hovered = { category: ci, series: si }"
              @mouseleave="hovered = null"
            />
          </g>
        </g>
      </g>
    </svg>
    <div
      v-if="tooltip"
      class="pointer-events-none absolute z-10 -translate-x-1/2 -translate-y-full rounded-md border bg-popover px-2.5 py-1.5 text-xs shadow-md"
      :style="{ left: `${tooltip.left}px`, top: `${tooltip.top + 24}px` }"
    >
      <div class="font-medium">{{ tooltip.title }}</div>
      <div class="flex items-center gap-1.5 text-muted-foreground">
        <span class="size-2 rounded-sm" :style="{ background: tooltip.color }" />
        {{ tooltip.label }}:
        <span class="font-medium text-foreground tabular-nums">{{ tooltip.value }}{{ unit }}</span>
      </div>
    </div>
  </div>
</template>

<style src="./chart-colors.css"></style>
