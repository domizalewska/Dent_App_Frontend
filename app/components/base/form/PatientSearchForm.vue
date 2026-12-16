<script setup lang="ts">
import { ref, watch } from 'vue'
import { useField } from 'vee-validate'
import { useDebounceFn } from '@vueuse/core'
import { useNuxtApp } from 'nuxt/app'
import { Check, ChevronsUpDown, Loader2 } from 'lucide-vue-next'
import type { PaginatedResult } from '~/types'
import { PatientsEndpoints } from '~/features/patients'

type PatientOption = {
  uuid: string
  first_name: string
  last_name: string
  pesel?: string | null
  birth_date?: string | null
}

const props = withDefaults(
  defineProps<{
    name: string
    label?: string
    placeholder?: string
    initialPatient?: PatientOption | null
  }>(),
  { label: undefined, placeholder: 'Wyszukaj pacjenta', initialPatient: null },
)

const { value, errorMessage, handleChange } = useField<string>(props.name, undefined, {
  validateOnValueUpdate: true,
  keepValueOnUnmount: true,
  label: props.label,
})

const open = ref(false)
const search = ref('')
const results = ref<PatientOption[]>([])
const selected = ref<PatientOption | null>(props.initialPatient)
const loading = ref(false)
const failed = ref(false)

async function fetchPatients() {
  loading.value = true
  failed.value = false
  try {
    const response = await (useNuxtApp().$api as typeof $fetch)<PaginatedResult<PatientOption>>(
      PatientsEndpoints.BASE,
      {
        params: {
          searchString: search.value.trim() || undefined,
          perPage: 30,
          sort: 'last_name,asc',
        },
      },
    )
    results.value = response.data
  } catch {
    failed.value = true
    results.value = []
  } finally {
    loading.value = false
  }
}

const debouncedFetch = useDebounceFn(fetchPatients, 300)

watch(search, () => debouncedFetch())
watch(open, (isOpen) => {
  if (isOpen && results.value.length === 0) fetchPatients()
})

const fullName = (patient: PatientOption) => `${patient.last_name} ${patient.first_name}`

function choose(patient: PatientOption) {
  selected.value = patient
  handleChange(patient.uuid)
  open.value = false
}
</script>

<template>
  <div class="w-full space-y-1.5">
    <Label v-if="label" :for="name" class="px-2 text-xs font-medium text-muted-foreground">
      {{ label }}
    </Label>
    <Popover v-model:open="open">
      <PopoverTrigger as-child>
        <Button
          :id="name"
          type="button"
          variant="outline"
          role="combobox"
          :aria-expanded="open"
          :aria-invalid="!!errorMessage"
          class="h-auto min-h-9 w-full justify-between rounded-md px-3 py-1.5 font-normal"
        >
          <span
            v-if="selected && selected.uuid === value"
            class="flex min-w-0 flex-col items-start text-left"
          >
            <span class="truncate text-sm">{{ fullName(selected) }}</span>
            <span v-if="selected.pesel" class="truncate text-xs text-muted-foreground">
              PESEL {{ selected.pesel }}
            </span>
          </span>
          <span v-else class="text-muted-foreground/60">{{ placeholder }}</span>
          <ChevronsUpDown class="size-4 shrink-0 opacity-50" />
        </Button>
      </PopoverTrigger>
      <PopoverContent class="w-[--reka-popover-trigger-width] min-w-80 p-0" align="start">
        <div class="border-b p-2">
          <Input v-model="search" placeholder="Nazwisko, imię lub PESEL" class="h-8" autofocus />
        </div>
        <div class="max-h-72 overflow-y-auto p-1">
          <div
            v-if="loading"
            class="flex items-center gap-2 px-3 py-2 text-xs text-muted-foreground"
          >
            <Loader2 class="size-3 animate-spin" /> Szukam...
          </div>
          <div v-else-if="failed" class="px-3 py-2 text-xs text-destructive">
            Nie udało się pobrać pacjentów.
          </div>
          <div v-else-if="results.length === 0" class="px-3 py-2 text-xs text-muted-foreground">
            Brak pacjentów dla tej frazy.
          </div>
          <button
            v-for="patient in results"
            v-else
            :key="patient.uuid"
            type="button"
            class="flex w-full items-start gap-2 rounded-sm px-2 py-1.5 text-left hover:bg-accent focus:bg-accent focus:outline-none"
            @click="choose(patient)"
          >
            <Check
              class="mt-0.5 size-4 shrink-0"
              :class="patient.uuid === value ? 'opacity-100' : 'opacity-0'"
            />
            <span class="flex min-w-0 flex-1 flex-col">
              <span class="truncate text-sm">{{ fullName(patient) }}</span>
              <span v-if="patient.pesel" class="truncate text-xs text-muted-foreground">
                PESEL {{ patient.pesel }}
              </span>
            </span>
          </button>
        </div>
      </PopoverContent>
    </Popover>
    <p v-if="errorMessage" class="text-xs text-destructive">{{ errorMessage }}</p>
  </div>
</template>
