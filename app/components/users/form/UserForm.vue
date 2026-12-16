<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { Form } from 'vee-validate'
import type { User, UserPayload } from '~/types'
import type { JobPosition } from '~/types/job-position/job-position.type'
import BaseInputForm from '~/components/base/form/BaseInputForm.vue'
import BaseSwitchForm from '~/components/base/form/BaseSwitchForm.vue'
import BaseSelectForm from '~/components/base/form/BaseSelectForm.vue'
import { JobPositionsEndpoints } from '~/features/job-positions'

const props = defineProps<{
  initialValues?: User
}>()

const emit = defineEmits<{
  submit: [values: UserPayload]
  cancel: []
}>()

const formSchema = toTypedSchema(
  z.object({
    first_name: z.string().nonempty('Imię jest wymagane'),
    last_name: z.string().nonempty('Nazwisko jest wymagane'),
    email: z.string().email('Nieprawidłowy adres email'),
    pesel: z.string().nonempty('Pesel jest wymagane'),
    private_email: z.string().email('Nieprawidłowy adres email').or(z.literal('')).optional(),
    phone_number: z.string().optional(),
    private_phone_number: z.string().optional(),
    job_position_uuid: z.string().optional(),
    pwz_number: z
      .string()
      .regex(/^\d{7}[A-Z]?$/, 'Numer PWZ to 7 cyfr (opcjonalnie z literą na końcu)')
      .or(z.literal(''))
      .optional(),
    street: z.string().optional(),
    house_number: z.string().optional(),
    apartment_number: z.string().optional(),
    postal_code: z
      .string()
      .regex(/^\d{2}-\d{3}$/, 'Kod pocztowy w formacie 00-000')
      .or(z.literal(''))
      .optional(),
    city: z.string().optional(),
    is_active: z.boolean(),
  }),
)

const initialFormValues = {
  first_name: props.initialValues?.first_name ?? '',
  last_name: props.initialValues?.last_name ?? '',
  email: props.initialValues?.email ?? '',
  pesel: props.initialValues?.pesel ?? '',
  private_email: props.initialValues?.private_email ?? '',
  phone_number: props.initialValues?.phone_number ?? '',
  private_phone_number: props.initialValues?.private_phone_number ?? '',
  job_position_uuid: props.initialValues?.job_positions?.[0]?.uuid ?? '',
  pwz_number: props.initialValues?.pwz_number ?? '',
  street: props.initialValues?.street ?? '',
  house_number: props.initialValues?.house_number ?? '',
  apartment_number: props.initialValues?.apartment_number ?? '',
  postal_code: props.initialValues?.postal_code ?? '',
  city: props.initialValues?.city ?? '',
  is_active: props.initialValues?.is_active ?? true,
}

function onSubmit(values: Record<string, unknown>) {
  emit('submit', values as UserPayload)
}
</script>

<template>
  <Form
    class="px-4 py-4"
    :validation-schema="formSchema"
    :initial-values="initialFormValues"
    @submit="onSubmit"
  >
    <div class="grid grid-cols-2 gap-4">
      <BaseInputForm name="first_name" label="Imię" placeholder="Wpisz imię" />
      <BaseInputForm name="last_name" label="Nazwisko" placeholder="Wpisz nazwisko" />
    </div>

    <div class="mt-4 grid grid-cols-2 gap-4">
      <BaseInputForm
        name="email"
        label="Email służbowy"
        placeholder="Wpisz email służbowy"
        type="email"
      />
      <BaseInputForm
        name="private_email"
        label="Email prywatny"
        placeholder="Wpisz email prywatny"
        type="email"
      />
    </div>

    <div class="mt-4 grid grid-cols-2 gap-4">
      <BaseInputForm
        name="phone_number"
        label="Telefon służbowy"
        placeholder="Wpisz telefon służbowy"
        type="tel"
      />
      <BaseInputForm
        name="private_phone_number"
        label="Telefon prywatny"
        placeholder="Wpisz telefon prywatny"
        type="tel"
      />
    </div>

    <div class="mt-4 grid grid-cols-2 gap-4">
      <BaseSelectForm
        name="job_position_uuid"
        label="Stanowisko"
        placeholder="Wybierz stanowisko"
        :api-url="JobPositionsEndpoints.LIST_SELECT"
        :option-value="(e: JobPosition) => e.uuid"
        :option-label="(e: JobPosition) => e.name"
      />
      <BaseInputForm name="pwz_number" label="Numer PWZ" placeholder="Wpisz numer PWZ" />
    </div>

    <div class="mt-4 grid grid-cols-[2fr_1fr_1fr] gap-4">
      <BaseInputForm name="street" label="Ulica" placeholder="Wpisz ulicę" />
      <BaseInputForm name="house_number" label="Nr domu" placeholder="Nr" />
      <BaseInputForm name="apartment_number" label="Nr lokalu" placeholder="Nr" />
    </div>

    <div class="mt-4 grid grid-cols-[1fr_2fr] gap-4">
      <BaseInputForm name="postal_code" label="Kod pocztowy" placeholder="00-000" />
      <BaseInputForm name="city" label="Miasto" placeholder="Wpisz miasto" />
    </div>

    <div class="mt-4">
      <BaseInputForm name="pesel" label="Pesel" placeholder="Wpisz numer pesel" />
      <BaseSwitchForm name="is_active" label="Aktywny pracownik" />
    </div>

    <div class="mt-5 flex items-center justify-end gap-3 border-t pt-4">
      <Button variant="ghost" size="sm" type="button" class="rounded-lg" @click="emit('cancel')">
        Anuluj
      </Button>
      <Button size="sm" type="submit" class="min-w-[140px] rounded-lg">Zapisz</Button>
    </div>
  </Form>
</template>
