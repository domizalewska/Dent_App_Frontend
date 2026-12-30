<script setup lang="ts">
import type { User } from '~/types'
import ProfileBackgroundPicture from '~/components/profile/header/ProfileBackgroundPicture.vue'
import UserJobsCard from '~/components/users/jobs/UserJobsCard.vue'
import CompetenciesCard from '~/components/profile/card/CompetenciesCard.vue'

interface Props {
  user: User
  showJobs?: boolean
}

const props = defineProps<Props>()
const { can } = usePermissions()

const tabs = computed(() => [
  { name: 'Dane podstawowe', value: 'info' },
  ...(props.showJobs
    ? [
        { name: 'Umowy', value: 'jobs' },
        { name: 'Kompetencje', value: 'competencies' },
      ]
    : []),
  { name: 'Grafik', value: 'schedule' },
  { name: 'Hasło', value: 'password' },
])
</script>

<template>
  <Tabs default-value="info" class="w-full gap-0">
    <Card class="overflow-hidden pt-0 rounded-b-none border-b-0">
      <ProfileBackgroundPicture :user="user" />
      <CardContent class="relative px-6 pb-0">
        <ProfileHeaderComponent :user="user" />
      </CardContent>
      <div class="px-6 pt-2">
        <TabsList variant="line" class="w-full">
          <TabsTrigger v-for="tab in tabs" :key="tab.value" :value="tab.value" class="flex-1">
            {{ tab.name }}
          </TabsTrigger>
        </TabsList>
      </div>
    </Card>

    <TabsContent value="info">
      <ProfileCard :user="user" />
    </TabsContent>
    <TabsContent v-if="showJobs" value="competencies">
      <CompetenciesCard :user="user" :readonly="!can('user.edit')" />
    </TabsContent>
    <TabsContent v-if="showJobs" value="jobs">
      <UserJobsCard :user-uuid="user.uuid" />
    </TabsContent>
    <TabsContent value="schedule">
      <CalendarCard />
    </TabsContent>
    <TabsContent value="password">
      <PasswordCard />
    </TabsContent>
  </Tabs>
</template>
