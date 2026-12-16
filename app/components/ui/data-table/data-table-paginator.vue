<script setup lang="ts">
import {
  Pagination,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
  PaginationNext,
  PaginationPrevious,
} from '@/components/ui/pagination'
import { ChevronLeftIcon, ChevronRightIcon } from 'lucide-vue-next'

interface Props {
  currentPage: number
  totalItems: number
  perPage: number
  perPageOptions?: number[]
}

const props = withDefaults(defineProps<Props>(), {
  perPageOptions: () => [10, 15, 25, 50, 100],
})
const emit = defineEmits<{ 'update:page': [page: number]; 'update:perPage': [perPage: number] }>()

const options = computed(() =>
  [...new Set([...props.perPageOptions, props.perPage])].sort((a, b) => a - b),
)
const from = computed(() =>
  props.totalItems === 0 ? 0 : (props.currentPage - 1) * props.perPage + 1,
)
const to = computed(() => Math.min(props.currentPage * props.perPage, props.totalItems))
</script>

<template>
  <div class="flex w-full flex-wrap items-center justify-between gap-3 px-2">
    <div class="flex items-center gap-2 text-sm text-muted-foreground">
      <span>Na stronie</span>
      <Select
        :model-value="String(perPage)"
        @update:model-value="(value) => emit('update:perPage', Number(value))"
      >
        <SelectTrigger class="h-8 w-[76px]" aria-label="Liczba rekordów na stronie">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem v-for="option in options" :key="option" :value="String(option)">
            {{ option }}
          </SelectItem>
        </SelectContent>
      </Select>
      <span class="tabular-nums">{{ from }}–{{ to }} z {{ totalItems }}</span>
    </div>
    <Pagination
      v-if="totalItems > perPage"
      :page="currentPage"
      :total="totalItems"
      :items-per-page="perPage"
      :sibling-count="1"
      show-edges
      @update:page="emit('update:page', $event)"
    >
      <PaginationContent v-slot="{ items }">
        <PaginationPrevious>
          <ChevronLeftIcon />
          <span class="hidden sm:block">Poprzednia</span>
        </PaginationPrevious>
        <template v-for="(item, index) in items" :key="index">
          <PaginationItem
            v-if="item.type === 'page'"
            :value="item.value"
            :is-active="item.value === currentPage"
          >
            {{ item.value }}
          </PaginationItem>
          <PaginationEllipsis v-else :index="index" />
        </template>
        <PaginationNext>
          <span class="hidden sm:block">Następna</span>
          <ChevronRightIcon />
        </PaginationNext>
      </PaginationContent>
    </Pagination>
  </div>
</template>
