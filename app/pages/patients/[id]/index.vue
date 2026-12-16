<script setup lang="ts">
import BaseHistoryButton from '~/components/base/history/BaseHistoryButton.vue'
import { useBreadcrumbs } from '~/composables/useBreadcrumbs'
import { useHeader } from '~/composables/useHeader'
import type { Patient } from '~/types'
import { useAPI } from '~/composables/useAPI'
import { PatientsEndpoints, patientDetailKey } from '~/features/patients'

definePageMeta({
  layout: 'dashboard',
})

const { params } = useRoute()
const { id } = params as { id: string }

const { setHeader, resetHeader } = useHeader()

resetHeader()
setHeader('Pacjent')

const { set } = useBreadcrumbs()

set([{ name: 'Pacjent', link: '/patients' }])

const { data: patientData } = await useAPI<Patient>(PatientsEndpoints.DETAILS(id), {
  key: patientDetailKey(id),
})
</script>

<template>
  <div class="flex flex-col w-full justify-center items-center px-6">
    <ClientOnly>
      <Teleport to="#header-page-buttons">
        <BaseHistoryButton
          :endpoint="PatientsEndpoints.HISTORY(id)"
          title="Historia zmian pacjenta"
        />
      </Teleport>
    </ClientOnly>
    <PatientTabs v-if="patientData" :patient="patientData" />
  </div>
</template>
