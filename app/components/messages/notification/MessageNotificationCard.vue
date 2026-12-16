<script setup lang="ts">
import MessageNotificationItems from '~/components/messages/notification/MessageNotificationItems.vue'
import MessagePrivateItem from '~/components/messages/notification/MessagePrivateItem.vue'
import MessageUserItem from '~/components/messages/notification/MessageUserItem.vue'
import type { ConversationType, MessageGroupType, User } from '~/types'
import { UsersEndpoints } from '~/features/users'

const emit = defineEmits<{
  select: [group: MessageGroupType]
  'select-user': [user: User]
}>()

const { groups, fetchGroups, isLoadingGroups } = useMessageGroups()
const { conversations, fetchConversations } = useMessages()
const { data } = useAPI<User[] | { data: User[] }>(UsersEndpoints.LIST_SELECT)

const search = ref('')
const tab = ref<'all' | 'unread'>('all')

const users = computed(() => {
  const value = data.value
  return Array.isArray(value) ? value : (value?.data ?? [])
})

const filteredUsers = computed(() => {
  const s = search.value.toLowerCase()
  return users.value.filter((u) => `${u.first_name} ${u.last_name}`.toLowerCase().includes(s))
})

type Item =
  | { kind: 'group'; key: string; date: string; unread: number; group: MessageGroupType }
  | { kind: 'private'; key: string; date: string; unread: number; conversation: ConversationType }

const items = computed<Item[]>(() => {
  const all: Item[] = [
    ...groups.value.map((group) => ({
      kind: 'group' as const,
      key: `g-${group.uuid}`,
      date: group.last_message?.created_at ?? group.created_at,
      unread: group.unread_count ?? 0,
      group,
    })),
    ...conversations.value.map((conversation) => ({
      kind: 'private' as const,
      key: `u-${conversation.user.uuid}`,
      date: conversation.last_message.created_at,
      unread: conversation.unread_count,
      conversation,
    })),
  ]
  return all
    .filter((item) => tab.value === 'all' || item.unread > 0)
    .sort((a, b) => b.date.localeCompare(a.date))
})

onMounted(() => Promise.all([fetchGroups(), fetchConversations()]))
</script>

<template>
  <div class="flex justify-between items-center p-4 border-b border-border">
    <span class="font-semibold text-sm bg-card">Wiadomości</span>
    <ToggleGroup
      :model-value="tab"
      type="single"
      size="sm"
      variant="outline"
      @update:model-value="(value) => value && (tab = value as 'all' | 'unread')"
    >
      <ToggleGroupItem value="all">Wszystkie</ToggleGroupItem>
      <ToggleGroupItem value="unread">Nieprzeczytane</ToggleGroupItem>
    </ToggleGroup>
  </div>
  <div class="px-4 py-3 border-b border-border bg-background">
    <Input v-model="search" placeholder="Napisz do… (szukaj osoby)" class="h-9 text-sm" />
  </div>
  <ScrollArea class="h-[360px] bg-background rounded-b-lg">
    <template v-if="search">
      <MessageUserItem
        v-for="user in filteredUsers"
        :key="user.uuid"
        :user="user"
        @select="emit('select-user', $event)"
      />
    </template>
    <template v-else>
      <template v-for="item in items" :key="item.key">
        <MessageNotificationItems
          v-if="item.kind === 'group'"
          :group="item.group"
          @select="emit('select', $event)"
        />
        <MessagePrivateItem
          v-else
          :user="item.conversation.user"
          :unread-count="item.conversation.unread_count"
          :last-message="item.conversation.last_message"
          @select="emit('select-user', item.conversation.user)"
        />
      </template>
      <p
        v-if="!isLoadingGroups && items.length === 0"
        class="px-4 py-10 text-center text-sm text-muted-foreground"
      >
        {{ tab === 'unread' ? 'Wszystko przeczytane.' : 'Nie masz jeszcze żadnych rozmów.' }}
      </p>
    </template>
  </ScrollArea>
</template>
