<script setup lang="ts">
import BaseHistoryButton from '~/components/base/history/BaseHistoryButton.vue'
import { useBreadcrumbs } from '~/composables/useBreadcrumbs'
import { useHeader } from '~/composables/useHeader'
import type { User } from '~/types'
import { UsersEndpoints, profileKey } from '~/features/users'
import { useAPI } from '~/composables/useAPI'

definePageMeta({
  layout: 'dashboard',
})

const { params } = useRoute()
const { id } = params as { id: string }

const { setHeader, resetHeader } = useHeader()

resetHeader()
setHeader('Profil')

const { set } = useBreadcrumbs()

set([{ name: 'Profil', link: '/profile' }])

const { data: userData } = await useAPI<User>(UsersEndpoints.DETAILS(id), { key: profileKey(id) })
</script>

<template>
  <div class="flex flex-col w-full justify-center items-center px-6">
    <ClientOnly>
      <Teleport to="#header-page-buttons">
        <BaseHistoryButton
          :endpoint="UsersEndpoints.HISTORY(id)"
          title="Historia zmian pracownika"
        />
      </Teleport>
    </ClientOnly>
    <ProfileTabs v-if="userData" :user="userData" show-jobs />
  </div>
</template>
