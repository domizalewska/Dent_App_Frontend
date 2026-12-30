<script setup lang="ts">
import SidebarComponent from '~/components/main/SidebarComponent.vue'
import { useAPI } from '~/composables/useAPI'
import type { User } from '~/types'
import { userInfoKey } from '~/features/users'
import { requiredPagePermission } from '~/utils/pagePermissions'

const { header } = useHeader()
const { breadcrumbs } = useBreadcrumbs()
const { user } = useAuth()

const route = useRoute()
const { can } = usePermissions()
const forbidden = computed(() => {
  if (!user.value) return false
  const permission = requiredPagePermission(route.path)
  return !!permission && !can(permission)
})

const { data } = useAPI<User>('/user/user-info', { key: userInfoKey, server: false })

watch(
  data,
  (val) => {
    if (val) user.value = val
  },
  { immediate: true },
)
</script>

<template>
  <SidebarProvider :style="{ '--sidebar-width': '19rem' }">
    <SidebarComponent />
    <SidebarInset>
      <header class="flex h-16 shrink-0 w-full items-center justify-between px-4 bg-sidebar">
        <div class="flex items-center gap-2">
          <SidebarTrigger class="-ml-1" />
          <Separator orientation="vertical" class="data-[orientation=vertical]:h-4" />
          <BaseBreadcrumb :items="breadcrumbs" />
        </div>
        <HeaderComponent />
      </header>
      <Separator />
      <div class="flex flex-col flex-1 overflow-y-auto p-4">
        <Empty v-if="forbidden" class="h-full">
          <EmptyHeader>
            <EmptyTitle>Brak dostępu</EmptyTitle>
            <EmptyDescription>
              Nie masz uprawnień do tego modułu. Poproś administratora o ich nadanie.
            </EmptyDescription>
          </EmptyHeader>
          <EmptyContent>
            <Button variant="outline" @click="navigateTo('/dashboard')">Wróć do pulpitu</Button>
          </EmptyContent>
        </Empty>
        <template v-else>
          <HeaderPage :title="header" />
          <slot />
        </template>
      </div>
    </SidebarInset>
  </SidebarProvider>
</template>
