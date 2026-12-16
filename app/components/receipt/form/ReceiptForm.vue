<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useFieldArray, useForm } from 'vee-validate'
import { z } from 'zod'
import { Plus, Trash2 } from 'lucide-vue-next'
import { ReceiptStatus } from '~/types'
import type { PersonSummary, ReceiptPayload } from '~/types'
import BaseInputForm from '~/components/base/form/BaseInputForm.vue'
import BaseSelectForm from '~/components/base/form/BaseSelectForm.vue'
import MedicineSearchForm from '~/components/base/form/MedicineSearchForm.vue'
import { UsersEndpoints } from '~/features/users'
import { PatientsEndpoints } from '~/features/patients'

const props = defineProps<{
  withPatient?: boolean
}>()

const emit = defineEmits<{
  confirm: [values: Omit<ReceiptPayload, 'patient_uuid'> & { patient_uuid?: string }, send: boolean]
  cancel: []
}>()

const { user } = useAuth()

const formSchema = toTypedSchema(
  z.object({
    patient_uuid: props.withPatient
      ? z.string({ required_error: 'Pacjent jest wymagany' }).nonempty('Pacjent jest wymagany')
      : z.string().optional(),
    name: z.string().optional(),
    doctor_uuid: z
      .string({ required_error: 'Lekarz jest wymagany' })
      .nonempty('Lekarz jest wymagany'),
    medicines: z
      .array(
        z.object({
          medicine_uuid: z
            .string({ required_error: 'Lek jest wymagany' })
            .nonempty('Lek jest wymagany'),
          quantity: z.coerce
            .number({ invalid_type_error: 'Ilość musi być liczbą' })
            .int('Ilość musi być liczbą całkowitą')
            .min(1, 'Ilość musi być większa od 0'),
          dosage: z
            .string({ required_error: 'Dawkowanie jest wymagane' })
            .nonempty('Dawkowanie jest wymagane'),
        }),
      )
      .min(1, 'Dodaj co najmniej jeden lek'),
  }),
)

const { handleSubmit, errors } = useForm({
  validationSchema: formSchema,
  initialValues: {
    doctor_uuid: user.value?.uuid ?? '',
    medicines: [{ medicine_uuid: '', quantity: 1, dosage: '' }],
  },
})

const { fields, push, remove } = useFieldArray('medicines')

const sendToP1 = ref(false)

const onSubmit = handleSubmit((values) => {
  emit(
    'confirm',
    {
      ...(props.withPatient ? { patient_uuid: values.patient_uuid } : {}),
      name: values.name || null,
      status: ReceiptStatus.DRAFT,
      doctor_uuid: values.doctor_uuid,
      medicines: values.medicines,
    },
    sendToP1.value,
  )
})
</script>

<template>
  <form class="flex flex-1 flex-col min-h-0 overflow-hidden" @submit="onSubmit">
    <div class="flex-1 overflow-y-auto min-h-0 px-3 py-4 flex flex-col gap-4">
      <BaseSelectForm
        v-if="withPatient"
        name="patient_uuid"
        label="Pacjent"
        :api-url="PatientsEndpoints.LIST_SELECT"
        :option-value="(p: PersonSummary) => p.uuid"
        :option-label="(p: PersonSummary) => `${p.first_name} ${p.last_name}`"
        immediate-fetch
      />
      <BaseSelectForm
        name="doctor_uuid"
        label="Lekarz wystawiający"
        :api-url="UsersEndpoints.DENTIST_LIST_SELECT"
        :option-value="(u: PersonSummary) => u.uuid"
        :option-label="(u: PersonSummary) => `${u.first_name} ${u.last_name}`"
        immediate-fetch
      />
      <BaseInputForm name="name" label="Nazwa (opcjonalnie)" placeholder="Np. leczenie kanałowe" />

      <div class="flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <span class="px-2 text-xs font-medium text-muted-foreground">Leki</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            @click="push({ medicine_uuid: '', quantity: 1, dosage: '' })"
          >
            <Plus class="size-4" />
            Dodaj lek
          </Button>
        </div>

        <div
          v-for="(field, index) in fields"
          :key="field.key"
          class="flex flex-col gap-2 rounded-lg border p-3"
        >
          <div class="flex items-end gap-2">
            <div class="flex-1">
              <MedicineSearchForm
                :name="`medicines[${index}].medicine_uuid`"
                label="Lek"
                placeholder="Wyszukaj lek z Rejestru Produktów Leczniczych"
              />
            </div>
            <Button
              v-if="fields.length > 1"
              type="button"
              variant="ghost"
              size="icon"
              @click="remove(index)"
            >
              <Trash2 class="size-4" />
            </Button>
          </div>
          <div class="grid grid-cols-[1fr_120px] gap-2">
            <BaseInputForm
              :name="`medicines[${index}].dosage`"
              label="Dawkowanie"
              placeholder="Np. 1 tabletka 2× dziennie"
            />
            <BaseInputForm
              :name="`medicines[${index}].quantity`"
              label="Ilość opakowań"
              placeholder="1"
              type="number"
            />
          </div>
        </div>
        <p v-if="errors.medicines" class="px-2 text-xs text-destructive">
          {{ errors.medicines }}
        </p>
      </div>
    </div>

    <div class="flex items-center justify-end gap-3 border-t px-3 py-3">
      <Button variant="ghost" size="sm" type="button" @click="emit('cancel')">Anuluj</Button>
      <Button
        variant="outline"
        size="sm"
        type="submit"
        class="rounded-lg"
        @click="sendToP1 = false"
      >
        Zapisz szkic
      </Button>
      <Button size="sm" type="submit" class="min-w-[160px] rounded-lg" @click="sendToP1 = true">
        Zapisz i wyślij do P1
      </Button>
    </div>
  </form>
</template>
