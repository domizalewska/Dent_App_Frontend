<script setup lang="ts">
import { Plus } from 'lucide-vue-next'
import BaseFileList from '~/components/base/file/BaseFileList.vue'
import BaseFileUpload from '~/components/base/file/BaseFileUpload.vue'

interface Props {
  endpoint: string
  downloadUrl: (fileUuid: string) => string
  deleteUrl: (fileUuid: string) => string
  label?: string
}

withDefaults(defineProps<Props>(), { label: 'Pliki' })

const isOpen = ref(false)
const fileListRef = useTemplateRef('fileListRef')

function onUploadClose() {
  isOpen.value = false
  fileListRef.value?.refresh()
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <div class="flex items-center justify-between">
      <span class="px-2 text-xs font-medium text-muted-foreground">{{ label }}</span>
      <Button type="button" variant="outline" size="sm" @click="isOpen = true">
        <Plus class="size-4" />
        Dodaj plik
      </Button>
    </div>
    <BaseFileList
      ref="fileListRef"
      :endpoint="endpoint"
      :download-url="downloadUrl"
      :delete-url="deleteUrl"
    />
  </div>

  <Dialog :open="isOpen" @update:open="isOpen = $event">
    <DialogContent>
      <DialogHeader>
        <DialogTitle>Dodaj pliki</DialogTitle>
      </DialogHeader>
      <BaseFileUpload :endpoint="endpoint" @close="onUploadClose" />
    </DialogContent>
  </Dialog>
</template>
