<script setup lang="ts">
import { History } from 'lucide-vue-next'
import BaseHistoryDialog from '~/components/base/history/BaseHistoryDialog.vue'

interface Props {
  endpoint: string
  title?: string
}

defineProps<Props>()

const isOpen = ref(false)
</script>

<template>
  <Button
    type="button"
    variant="outline"
    size="icon"
    class="rounded-full"
    title="Historia zmian"
    @click="isOpen = true"
  >
    <History class="size-4" />
  </Button>
  <BaseHistoryDialog v-if="isOpen" :endpoint="endpoint" :title="title" @close="isOpen = false" />
</template>
