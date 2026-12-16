<script setup lang="ts">
import type { MessageGroupType, User } from '~/types'

const emit = defineEmits<{ close: [] }>()

const { messages, isLoadingMessages, selectedGroup, selectGroup, clearGroup } = useMessageGroups()
const {
  privateMessages,
  selectedUser,
  selectUser,
  clearUser,
  isLoadingMessages: isLoadingPrivate,
} = useMessages()

async function openGroup(group: MessageGroupType) {
  clearUser()
  await selectGroup(group)
}

async function openUser(user: User) {
  clearGroup()
  await selectUser(user)
}

const showCreateGroup = ref(false)
const showGroupSettings = ref(false)

const displayMessages = computed(() =>
  selectedGroup.value ? messages.value : privateMessages.value,
)
</script>

<template>
  <Card
    class="fixed bottom-4 right-4 w-[620px] h-[480px] flex flex-col shadow-2xl ring-1 ring-white/20 bg-background border border-border z-50 rounded-lg overflow-hidden p-0 gap-0"
  >
    <div class="flex flex-1 min-h-0">
      <MessageChatUsersList
        :selected-group-uuid="selectedGroup?.uuid"
        :selected-user-uuid="selectedUser?.uuid"
        @select="openGroup"
        @select-user="openUser"
      />

      <div class="flex flex-col flex-1 min-w-0">
        <MessageChatHeader
          v-if="selectedGroup || selectedUser"
          :group="selectedGroup ?? undefined"
          :user="selectedUser ?? undefined"
          @close="emit('close')"
          @create-group="showCreateGroup = true"
          @group-settings="showGroupSettings = true"
        />
        <MessageChatContent
          :messages="displayMessages"
          :is-loading="selectedGroup ? isLoadingMessages : isLoadingPrivate"
        />
      </div>
    </div>
  </Card>

  <MessageCreateGroupDialog v-if="showCreateGroup" @close="showCreateGroup = false" />
  <MessageGroupSettingsDialog v-if="showGroupSettings" @close="showGroupSettings = false" />
</template>
