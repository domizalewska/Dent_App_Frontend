import { toast } from 'vue-sonner'
import type { ConversationType, MessageType, User } from '~/types'
import { MessagesEndpoints } from '~/features/messages/messages.endpoints'
import { toastErrorStyle } from '~/utils/toast'

const privateMessages = ref<MessageType[]>([])
const conversations = ref<ConversationType[]>([])
const selectedUser = ref<User | null>(null)
const isLoadingMessages = ref(false)

export function useMessages() {
  const { $api } = useNuxtApp()
  const api = $api as typeof $fetch

  async function fetchConversations() {
    try {
      conversations.value = await api<ConversationType[]>(MessagesEndpoints.CONVERSATIONS)
    } catch {
      toast.error('Błąd pobierania rozmów', { style: toastErrorStyle })
    }
  }

  async function fetchPrivateMessages() {
    if (!selectedUser.value) return
    try {
      isLoadingMessages.value = true
      const response = await api<{ data: MessageType[] }>(
        MessagesEndpoints.CONVERSATION(selectedUser.value.uuid),
      )
      privateMessages.value = [...response.data].reverse()
    } catch {
      toast.error('Błąd pobierania wiadomości prywatnych', { style: toastErrorStyle })
    } finally {
      isLoadingMessages.value = false
    }
  }

  async function markConversationAsRead(user: User) {
    const conversation = conversations.value.find((c) => c.user.uuid === user.uuid)
    if (conversation && !conversation.unread_count) return
    await api(MessagesEndpoints.CONVERSATION_READ(user.uuid), { method: 'POST' }).catch(() => null)
    conversations.value = conversations.value.map((c) =>
      c.user.uuid === user.uuid ? { ...c, unread_count: 0 } : c,
    )
  }

  async function sendPrivateMessage(message: string, recipientUuid: string) {
    try {
      await api(MessagesEndpoints.BASE, {
        method: 'POST',
        body: { message, recipient_uuid: recipientUuid },
      })
      await Promise.all([fetchPrivateMessages(), fetchConversations()])
    } catch {
      toast.error('Błąd wysyłania wiadomości', { style: toastErrorStyle })
    }
  }

  async function selectUser(user: User) {
    selectedUser.value = user
    await fetchPrivateMessages()
    await markConversationAsRead(user)
  }

  function clearUser() {
    selectedUser.value = null
    privateMessages.value = []
  }

  return {
    privateMessages,
    conversations,
    selectedUser,
    isLoadingMessages,
    fetchConversations,
    fetchPrivateMessages,
    sendPrivateMessage,
    selectUser,
    clearUser,
  }
}
