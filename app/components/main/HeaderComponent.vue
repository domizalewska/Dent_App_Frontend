<script setup lang="ts">
import ColorPicker from '~/components/main/ColorPicker.vue'
import MessageButton from '~/components/messages/button/MessageButton.vue'

const { user } = useAuth()
const { can } = usePermissions()
const canChat = computed(() => can('message.view') && can('messageGroup.view'))
</script>
<template>
  <div class="flex gap-2 items-center justify-center cursor-pointer">
    <ClientOnly>
      <MessageButton v-if="user && canChat" />
      <NotificationOverlayButton />
      <ColorPicker />
      <AvatarComponent v-if="user" class="flex items-start" :user="user" />
    </ClientOnly>
  </div>
</template>
