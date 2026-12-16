<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { z } from 'zod'
import { Form } from 'vee-validate'
import BaseSelectForm from '~/components/base/form/BaseSelectForm.vue'
import BaseInputForm from '~/components/base/form/BaseInputForm.vue'
import BaseSwitchForm from '~/components/base/form/BaseSwitchForm.vue'
import BaseDateTimeForm from '~/components/base/form/BaseDateTimeForm.vue'
import BaseTextareaForm from '~/components/base/form/BaseTextareaForm.vue'
import { CONTRACT_TYPE_LABELS, ContractType, type UserJob, type UserJobPayload } from '~/types'

const props = defineProps<{
  initialValues?: UserJob
}>()

const emit = defineEmits<{
  submit: [values: UserJobPayload]
  cancel: []
}>()

const contractOptions = Object.values(ContractType).map((value) => ({
  value,
  label: CONTRACT_TYPE_LABELS[value],
}))

const formSchema = toTypedSchema(
  z
    .object({
      contract_type: z.nativeEnum(ContractType, { required_error: 'Wybierz rodzaj umowy' }),
      is_medical: z.boolean().default(false),
      working_time: z
        .union([
          z.coerce
            .number()
            .min(0.01, 'Etat musi być większy od zera')
            .max(1, 'Maksymalnie pełny etat (1)'),
          z.literal(''),
        ])
        .optional()
        .nullable(),
      starts_at: z
        .string({ required_error: 'Podaj datę rozpoczęcia' })
        .min(1, 'Podaj datę rozpoczęcia'),
      ends_at: z.string().optional().nullable(),
      notes: z.string().max(2000).optional().nullable(),
    })
    .refine(
      (v) =>
        v.contract_type !== ContractType.EMPLOYMENT ||
        (v.working_time !== '' && v.working_time != null),
      {
        message: 'Przy umowie o pracę podaj wymiar etatu',
        path: ['working_time'],
      },
    )
    .refine((v) => !v.ends_at || v.ends_at >= v.starts_at, {
      message: 'Data zakończenia nie może być wcześniejsza niż rozpoczęcia',
      path: ['ends_at'],
    }),
)

const startValues = computed(() => ({
  contract_type: props.initialValues?.contract_type ?? ContractType.EMPLOYMENT,
  is_medical: props.initialValues?.is_medical ?? false,
  working_time: props.initialValues?.working_time ?? 1,
  starts_at: props.initialValues?.starts_at ?? '',
  ends_at: props.initialValues?.ends_at ?? '',
  notes: props.initialValues?.notes ?? '',
}))

function onSubmit(values: Record<string, unknown>) {
  emit('submit', {
    contract_type: values.contract_type as ContractType,
    is_medical: Boolean(values.is_medical),
    working_time:
      values.working_time === '' || values.working_time == null
        ? null
        : Number(values.working_time),
    starts_at: values.starts_at as string,
    ends_at: (values.ends_at as string) || null,
    notes: (values.notes as string) || null,
  })
}
</script>

<template>
  <Form
    v-slot="{ values }"
    class="flex flex-col gap-5 px-4 py-4"
    :validation-schema="formSchema"
    :initial-values="startValues"
    @submit="onSubmit"
  >
    <BaseSelectForm
      name="contract_type"
      label="Rodzaj umowy"
      :options="contractOptions"
      option-value="value"
      option-label="label"
    />

    <div class="grid grid-cols-2 gap-4">
      <BaseInputForm
        name="working_time"
        :label="
          values.contract_type === ContractType.EMPLOYMENT
            ? 'Wymiar etatu*'
            : 'Wymiar etatu (opcjonalnie)'
        "
        placeholder="np. 1, 0.75, 0.5"
        type="number"
        step="0.01"
        min="0.01"
        max="1"
      />
      <div class="flex items-end pb-2">
        <BaseSwitchForm name="is_medical" label="Pracownik medyczny (norma 7 h 35 min)" />
      </div>
    </div>

    <div class="grid grid-cols-2 gap-4">
      <BaseDateTimeForm name="starts_at" label="Obowiązuje od" required-mark />
      <BaseDateTimeForm name="ends_at" label="Obowiązuje do" placeholder="Bezterminowo" />
    </div>

    <BaseTextareaForm
      name="notes"
      label="Uwagi"
      placeholder="np. zmiana etatu na wniosek pracownika"
    />

    <div class="flex items-center justify-end gap-3 border-t pt-4">
      <Button variant="ghost" size="sm" type="button" class="rounded-lg" @click="emit('cancel')">
        Anuluj
      </Button>
      <Button size="sm" type="submit" class="min-w-[140px] rounded-lg">Zapisz</Button>
    </div>
  </Form>
</template>
