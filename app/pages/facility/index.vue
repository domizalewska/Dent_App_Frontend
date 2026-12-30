<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import { toast } from 'vue-sonner'
import BaseInputForm from '~/components/base/form/BaseInputForm.vue'
import BaseTextareaForm from '~/components/base/form/BaseTextareaForm.vue'
import { FacilityEndpoints, facilityKey } from '~/features/invoices'
import type { Facility, FacilityPayload } from '~/types'
import { toastSuccessStyle } from '~/utils/toast'

definePageMeta({ layout: 'dashboard' })

const { set } = useBreadcrumbs()
const { setHeader, resetHeader } = useHeader()
const { can } = usePermissions()
const { $api } = useNuxtApp()
const api = $api as typeof $fetch

set([{ name: 'Dane placówki', link: '/facility' }])
resetHeader()
setHeader('Dane placówki')

const canEdit = computed(() => can('facility.edit'))
const saving = ref(false)

const { data: facility } = useAPI<Facility>(FacilityEndpoints.BASE, { key: facilityKey })

const optional = z.string().max(255).optional().nullable()

const schema = z.object({
  name: z.string({ required_error: 'Podaj nazwę placówki' }).nonempty('Podaj nazwę placówki'),
  regon: z
    .string()
    .regex(/^(\d{9}|\d{14})$/, 'REGON to 9 lub 14 cyfr')
    .optional()
    .nullable()
    .or(z.literal('')),
  street: z.string({ required_error: 'Podaj ulicę i numer' }).nonempty('Podaj ulicę i numer'),
  postal_code: z
    .string({ required_error: 'Podaj kod pocztowy' })
    .regex(/^\d{2}-\d{3}$/, 'Kod pocztowy w formacie 00-000'),
  city: z.string({ required_error: 'Podaj miejscowość' }).nonempty('Podaj miejscowość'),
  phone: optional,
  email: z.string().email('Nieprawidłowy e-mail').optional().nullable().or(z.literal('')),
  website: z
    .string()
    .url('Adres musi zaczynać się od http:// lub https://')
    .optional()
    .nullable()
    .or(z.literal('')),
  description: z.string().max(5000, 'Maksymalnie 5000 znaków').optional().nullable(),
})

const { handleSubmit, resetForm } = useForm({ validationSchema: toTypedSchema(schema) })

watch(
  facility,
  (value) => {
    if (!value) return
    resetForm({
      values: {
        name: value.name ?? '',
        regon: value.regon ?? '',
        street: value.street ?? '',
        postal_code: value.postal_code ?? '',
        city: value.city ?? '',
        phone: value.phone ?? '',
        email: value.email ?? '',
        website: value.website ?? '',
        description: value.description ?? '',
      },
    })
  },
  { immediate: true },
)

const onSubmit = handleSubmit(async (values) => {
  saving.value = true
  const payload = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, value === '' ? null : value]),
  ) as FacilityPayload
  const result = await api<Facility>(FacilityEndpoints.BASE, {
    method: 'PUT',
    body: payload,
  }).catch(() => null)
  saving.value = false
  if (result) {
    facility.value = result
    toast('Dane placówki zostały zapisane', { style: toastSuccessStyle })
  }
})
</script>

<template>
  <Card class="h-full overflow-y-auto">
    <form class="mx-auto flex w-full max-w-3xl flex-col gap-6 p-6" @submit="onSubmit">
      <fieldset :disabled="!canEdit" class="flex flex-col gap-6">
        <section class="flex flex-col gap-3">
          <h2 class="px-2 text-sm font-semibold">Dane podstawowe</h2>
          <BaseInputForm
            name="name"
            label="Nazwa placówki"
            placeholder="Np. Gabinet Stomatologiczny"
          />
          <div class="grid grid-cols-2 gap-3">
            <div class="space-y-1.5">
              <Label class="px-2 text-xs font-medium text-muted-foreground">NIP</Label>
              <Input :model-value="facility?.nip ?? 'nie podano'" disabled />
              <p class="px-2 text-xs text-muted-foreground">
                NIP podaje się jednorazowo przy odblokowaniu modułu faktur.
              </p>
            </div>
            <BaseInputForm name="regon" label="REGON (opcjonalnie)" placeholder="9 lub 14 cyfr" />
          </div>
        </section>

        <section class="flex flex-col gap-3">
          <h2 class="px-2 text-sm font-semibold">Adres</h2>
          <BaseInputForm name="street" label="Ulica i numer" placeholder="ul. Przykładowa 1" />
          <div class="grid grid-cols-[160px_1fr] gap-3">
            <BaseInputForm
              name="postal_code"
              label="Kod pocztowy"
              placeholder="00-000"
              mask="##-###"
            />
            <BaseInputForm name="city" label="Miejscowość" placeholder="Warszawa" />
          </div>
        </section>

        <section class="flex flex-col gap-3">
          <h2 class="px-2 text-sm font-semibold">Kontakt</h2>
          <div class="grid grid-cols-2 gap-3">
            <BaseInputForm name="phone" label="Telefon" placeholder="+48 22 000 00 00" />
            <BaseInputForm name="email" label="E-mail" placeholder="recepcja@gabinet.pl" />
          </div>
          <BaseInputForm name="website" label="Strona internetowa" placeholder="https://" />
        </section>

        <section class="flex flex-col gap-3">
          <h2 class="px-2 text-sm font-semibold">Opis placówki</h2>
          <BaseTextareaForm
            name="description"
            label="Opis"
            placeholder="Zakres usług, specjalizacje, informacje dla pacjentów"
          />
        </section>
      </fieldset>

      <div v-if="canEdit" class="flex justify-end">
        <Button type="submit" class="min-w-[140px]" :disabled="saving">
          {{ saving ? 'Zapisywanie…' : 'Zapisz' }}
        </Button>
      </div>
    </form>
  </Card>
</template>
