<script setup lang="ts">
import MessageUserItem from '~/components/messages/notification/MessageUserItem.vue'
import type { ConversationType, MessageGroupType, User } from '~/types'
import { UsersEndpoints } from '~/features/users'
import { formatMessageTime } from '~/utils/formatDate'

interface Props {
  selectedGroupUuid?: string
  selectedUserUuid?: string
}

defineProps<Props>()
const emit = defineEmits<{
  select: [group: MessageGroupType]
  'select-user': [user: User]
}>()

const { groups } = useMessageGroups()
const { conversations } = useMessages()
const { data } = useAPI<User[] | { data: User[] }>(UsersEndpoints.LIST_SELECT)
const search = ref('')

const users = computed(() => {
  const value = data.value
  return Array.isArray(value) ? value : (value?.data ?? [])
})

const filteredUsers = computed(() => {
  const s = search.value.toLowerCase()
  return users.value.filter((u) => `${u.first_name} ${u.last_name}`.toLowerCase().includes(s))
})

type Item =
  | { kind: 'group'; key: string; date: string; group: MessageGroupType }
  | { kind: 'private'; key: string; date: string; conversation: ConversationType }

const items = computed<Item[]>(() =>
  [
    ...groups.value.map((group) => ({
      kind: 'group' as const,
      key: `g-${group.uuid}`,
      date: group.last_message?.created_at ?? group.created_at,
      group,
    })),
    ...conversations.value.map((conversation) => ({
      kind: 'private' as const,
      key: `u-${conversation.user.uuid}`,
      date: conversation.last_message.created_at,
      conversation,
    })),
  ].sort((a, b) => b.date.localeCompare(a.date)),
)

const badge = (count?: number) => (count && count > 9 ? '9+' : count)
</script>

<template>
  <div class="w-[240px] shrink-0 border-r border-border flex flex-col">
    <div class="px-3 py-3.5 border-b border-border bg-card">
      <Input v-model="search" placeholder="Napisz do… (szukaj osoby)" class="h-8 text-xs" />
    </div>

    <ScrollArea class="flex-1 min-h-0">
      <template v-if="search">
        <MessageUserItem
          v-for="user in filteredUsers"
          :key="user.uuid"
          :user="user"
          @select="emit('select-user', $event)"
        />
      </template>
      <template v-else>
        <p
          class="px-3 pt-3 pb-1 text-[11px] font-semibold text-muted-foreground uppercase tracking-wide"
        >
          Rozmowy
        </p>
        <template v-for="item in items" :key="item.key">
          <button
            v-if="item.kind === 'group'"
            type="button"
            class="w-full flex items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-accent"
            :class="selectedGroupUuid === item.group.uuid ? 'bg-accent' : ''"
            @click="emit('select', item.group)"
          >
            <div class="relative shrink-0">
              <div class="flex items-center">
                <BaseUserAvatar
                  v-for="(user, index) in item.group.users.slice(0, 2)"
                  :key="user.uuid"
                  :user="user"
                  size="size-7"
                  class="ring-1 ring-background ring-offset-0"
                  :class="index > 0 ? '-ml-2' : ''"
                />
              </div>
              <span
                v-if="item.group.unread_count"
                class="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground"
              >
                {{ badge(item.group.unread_count) }}
              </span>
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-1">
                <p class="text-xs font-medium truncate">{{ item.group.name }}</p>
                <span class="shrink-0 text-[10px] text-muted-foreground">
                  {{ formatMessageTime(item.date) }}
                </span>
              </div>
              <p
                class="text-[11px] truncate"
                :class="
                  item.group.unread_count ? 'font-medium text-foreground' : 'text-muted-foreground'
                "
              >
                <template v-if="item.group.last_message?.sender">
                  {{ item.group.last_message.sender.first_name }}:
                </template>
                {{ item.group.last_message?.message ?? 'Brak wiadomości' }}
              </p>
            </div>
          </button>
          <button
            v-else
            type="button"
            class="w-full flex items-center gap-2 px-3 py-2 text-left transition-colors hover:bg-accent"
            :class="selectedUserUuid === item.conversation.user.uuid ? 'bg-accent' : ''"
            @click="emit('select-user', item.conversation.user)"
          >
            <div class="relative shrink-0">
              <BaseUserAvatar :user="item.conversation.user" size="size-7" />
              <span
                v-if="item.conversation.unread_count"
                class="absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-bold text-primary-foreground"
              >
                {{ badge(item.conversation.unread_count) }}
              </span>
            </div>
            <div class="min-w-0 flex-1">
              <div class="flex items-center justify-between gap-1">
                <p class="text-xs font-medium truncate">
                  {{ item.conversation.user.first_name }} {{ item.conversation.user.last_name }}
                </p>
                <span class="shrink-0 text-[10px] text-muted-foreground">
                  {{ formatMessageTime(item.date) }}
                </span>
              </div>
              <p
                class="text-[11px] truncate"
                :class="
                  item.conversation.unread_count
                    ? 'font-medium text-foreground'
                    : 'text-muted-foreground'
                "
              >
                {{ item.conversation.last_message.message }}
              </p>
            </div>
          </button>
        </template>
      </template>
    </ScrollArea>
  </div>
</template>
