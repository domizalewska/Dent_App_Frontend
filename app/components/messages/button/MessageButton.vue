<script setup lang="ts">
import { MessageCircleIcon } from 'lucide-vue-next'
import { useIntervalFn } from '@vueuse/core'
import type { MessageGroupType, User } from '~/types'

const { groups, selectedGroup, selectGroup, clearGroup, fetchGroups } = useMessageGroups()
const { conversations, selectedUser, selectUser, clearUser, fetchConversations } = useMessages()
const popoverOpen = ref(false)

const unreadTotal = computed(
  () =>
    groups.value.reduce((sum, g) => sum + (g.unread_count ?? 0), 0) +
    conversations.value.reduce((sum, c) => sum + c.unread_count, 0),
)

onMounted(() => Promise.all([fetchGroups(), fetchConversations()]))
useIntervalFn(() => Promise.all([fetchGroups(), fetchConversations()]), 60_000)

async function handleSelect(group: MessageGroupType) {
  await selectGroup(group)
  popoverOpen.value = false
}

async function handleSelectUser(user: User) {
  await selectUser(user)
  popoverOpen.value = false
}
</script>

<template>
  <Popover v-model:open="popoverOpen">
    <PopoverTrigger as-child>
      <Button variant="ghost" class="relative rounded-full" aria-label="Wiadomości">
        <MessageCircleIcon />
        <span
          v-if="unreadTotal > 0"
          class="absolute -top-0.5 -right-0.5 flex min-w-4 h-4 items-center justify-center rounded-full bg-primary px-1 text-[10px] font-bold text-primary-foreground"
        >
          {{ unreadTotal > 99 ? '99+' : unreadTotal }}
        </span>
      </Button>
    </PopoverTrigger>
    <PopoverContent class="p-0 w-[400px] shadow-2xl ring-1 ring-white/10" align="end">
      <MessageNotificationCard @select="handleSelect" @select-user="handleSelectUser" />
    </PopoverContent>
  </Popover>

  <MessageChat
    v-if="selectedGroup || selectedUser"
    :group="selectedGroup"
    :user="selectedUser"
    @close="
      () => {
        clearGroup()
        clearUser()
      }
    "
  />
</template>
