<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useFieldArray, useForm } from 'vee-validate'
import { z } from 'zod'
import { Plus, Trash2 } from 'lucide-vue-next'
import {
  type InvoiceClient,
  InvoiceBuyerType,
  InvoiceClientType,
  type InvoiceOptions,
  type InvoicePayload,
  type VatRateValue,
} from '~/types'
import BaseDateTimeForm from '~/components/base/form/BaseDateTimeForm.vue'
import BaseInputForm from '~/components/base/form/BaseInputForm.vue'
import BaseSelectForm from '~/components/base/form/BaseSelectForm.vue'
import BaseTextareaForm from '~/components/base/form/BaseTextareaForm.vue'
import { InvoiceClientsEndpoints } from '~/features/invoices'
import { usePaginatedAPI } from '~/composables/useAPI'
import { nipSchema } from '~/utils/nip'
import { formatGrosze, groszeToPln, plnToGrosze } from '~/utils/money'

const props = defineProps<{
  initialValues: InvoicePayload
  options: InvoiceOptions
  baseGross?: number
}>()

const emit = defineEmits<{
  confirm: [payload: InvoicePayload, issue: boolean]
  cancel: []
}>()

const VAT_PERCENT: Record<VatRateValue, number> = { zw: 0, '5': 5, '8': 8, '23': 23 }
const DEFAULT_EXEMPTION = 'ART_43_1_19'

const buyerTypeOptions = [
  { value: InvoiceBuyerType.PATIENT, label: 'Pacjent (osoba prywatna)' },
  { value: InvoiceBuyerType.COMPANY, label: 'Firma (z NIP)' },
]

const isCorrection = !!props.initialValues.corrected_invoice_uuid
const minQuantity = isCorrection ? 0 : 1

const schema = z
  .object({
    client_uuid: z.string().optional().nullable(),
    correction_reason: z.string().max(256, 'Maksymalnie 256 znaków').optional().nullable(),
    buyer_type: z.nativeEnum(InvoiceBuyerType),
    buyer_name: z.string({ required_error: 'Podaj nabywcę' }).nonempty('Podaj nabywcę'),
    buyer_nip: z.string().optional().nullable(),
    buyer_pesel: z
      .string()
      .regex(/^\d{11}$/, 'PESEL to 11 cyfr')
      .optional()
      .nullable()
      .or(z.literal('')),
    buyer_address_line1: z.string({ required_error: 'Podaj adres' }).nonempty('Podaj adres'),
    buyer_address_line2: z.string().optional().nullable(),
    issue_date: z
      .string({ required_error: 'Podaj datę wystawienia' })
      .nonempty('Podaj datę wystawienia'),
    sale_date: z
      .string({ required_error: 'Podaj datę sprzedaży' })
      .nonempty('Podaj datę sprzedaży'),
    payment_method: z
      .string({ required_error: 'Wybierz formę płatności' })
      .nonempty('Wybierz formę płatności'),
    payment_due_date: z.string().optional().nullable(),
    vat_exemption_basis: z.string().optional().nullable(),
    notes: z.string().optional().nullable(),
    items: z
      .array(
        z.object({
          dental_examination_uuid: z.string().optional().nullable(),
          name: z.string({ required_error: 'Podaj nazwę usługi' }).nonempty('Podaj nazwę usługi'),
          quantity: z.coerce
            .number({ invalid_type_error: 'Ilość musi być liczbą' })
            .int('Ilość musi być liczbą całkowitą')
            .min(
              minQuantity,
              isCorrection ? 'Ilość nie może być ujemna' : 'Ilość musi być większa od 0',
            ),
          price: z.coerce
            .number({ invalid_type_error: 'Cena musi być liczbą' })
            .min(0, 'Cena nie może być ujemna'),
          vat_rate: z.enum(['zw', '5', '8', '23']),
        }),
      )
      .min(minQuantity, 'Dodaj co najmniej jedną pozycję'),
  })
  .superRefine((values, ctx) => {
    if (isCorrection && !values.correction_reason?.trim()) {
      ctx.addIssue({
        code: 'custom',
        path: ['correction_reason'],
        message: 'Podaj przyczynę korekty',
      })
    }
    if (!isCorrection && values.buyer_type === InvoiceBuyerType.COMPANY) {
      const result = nipSchema.safeParse(values.buyer_nip ?? '')
      if (!result.success) {
        ctx.addIssue({
          code: 'custom',
          path: ['buyer_nip'],
          message: result.error.issues[0]!.message,
        })
      }
    }
    if (values.sale_date && values.issue_date && values.sale_date > values.issue_date) {
      ctx.addIssue({
        code: 'custom',
        path: ['sale_date'],
        message: 'Data sprzedaży nie może być późniejsza niż data wystawienia',
      })
    }
    if (values.items.some((item) => item.vat_rate === 'zw') && !values.vat_exemption_basis) {
      ctx.addIssue({
        code: 'custom',
        path: ['vat_exemption_basis'],
        message: 'Wybierz podstawę zwolnienia z VAT',
      })
    }
  })

type FormValues = z.infer<typeof schema>

const { handleSubmit, values, errors, setFieldValue } = useForm<FormValues>({
  validationSchema: toTypedSchema(schema),
  initialValues: {
    ...props.initialValues,
    client_uuid: props.initialValues.client_uuid ?? null,
    correction_reason: props.initialValues.correction_reason ?? '',
    vat_exemption_basis: props.initialValues.vat_exemption_basis ?? DEFAULT_EXEMPTION,
    items: props.initialValues.items.map((item) => ({
      dental_examination_uuid: item.dental_examination_uuid ?? null,
      name: item.name,
      quantity: item.quantity,
      price: groszeToPln(item.unit_price_gross),
      vat_rate: item.vat_rate,
    })),
  },
})

const { fields, push, remove } = useFieldArray<FormValues['items'][number]>('items')

const isCompany = computed(() => values.buyer_type === InvoiceBuyerType.COMPANY)
const isTransfer = computed(() => values.payment_method === 'TRANSFER')
const hasExemptItems = computed(() => (values.items ?? []).some((item) => item.vat_rate === 'zw'))

const totals = computed(() => {
  let gross = 0
  let vat = 0
  for (const item of values.items ?? []) {
    const lineGross = plnToGrosze(Number(item.price) || 0) * (Number(item.quantity) || 0)
    const percent = VAT_PERCENT[item.vat_rate as VatRateValue] ?? 0
    gross += lineGross
    vat += percent ? Math.round((lineGross * percent) / (100 + percent)) : 0
  }
  return { gross, vat, net: gross - vat }
})

watch(isTransfer, (transfer) => {
  if (!transfer) setFieldValue('payment_due_date', null)
})

const { data: clients } = usePaginatedAPI<InvoiceClient>(InvoiceClientsEndpoints.BASE, {
  query: { perPage: 500, sort: 'name,asc' },
})

const clientOptions = computed(() =>
  (clients.value?.data ?? []).map((client) => ({
    value: client.uuid,
    label: client.nip ? `${client.name} (NIP ${client.nip})` : client.name,
  })),
)

watch(
  () => values.client_uuid,
  (uuid, previous) => {
    if (!uuid || uuid === previous || isCorrection) return
    const client = clients.value?.data.find((entry) => entry.uuid === uuid)
    if (!client) return
    const company = client.type === InvoiceClientType.COMPANY || !!client.nip
    setFieldValue('buyer_type', company ? InvoiceBuyerType.COMPANY : InvoiceBuyerType.PATIENT)
    setFieldValue('buyer_name', client.name)
    setFieldValue('buyer_nip', client.nip)
    setFieldValue('buyer_pesel', null)
    setFieldValue('buyer_address_line1', client.address_line1)
    setFieldValue('buyer_address_line2', client.address_line2)
  },
)

const difference = computed(() => totals.value.gross - (props.baseGross ?? 0))

const issueAfterSave = ref(false)

const onSubmit = handleSubmit((formValues) => {
  const company = formValues.buyer_type === InvoiceBuyerType.COMPANY
  emit(
    'confirm',
    {
      corrected_invoice_uuid: props.initialValues.corrected_invoice_uuid ?? null,
      correction_reason: isCorrection ? formValues.correction_reason : null,
      client_uuid: formValues.client_uuid || null,
      calendar_uuid: props.initialValues.calendar_uuid ?? null,
      patient_uuid: props.initialValues.patient_uuid ?? null,
      buyer_type: formValues.buyer_type,
      buyer_name: formValues.buyer_name,
      buyer_nip: company ? formValues.buyer_nip : null,
      buyer_pesel: company ? null : formValues.buyer_pesel || null,
      buyer_address_line1: formValues.buyer_address_line1,
      buyer_address_line2: formValues.buyer_address_line2 || null,
      issue_date: formValues.issue_date,
      sale_date: formValues.sale_date,
      payment_method: formValues.payment_method,
      payment_due_date: formValues.payment_due_date || null,
      vat_exemption_basis: formValues.items.some((item) => item.vat_rate === 'zw')
        ? formValues.vat_exemption_basis
        : null,
      notes: formValues.notes || null,
      items: formValues.items.map((item) => ({
        dental_examination_uuid: item.dental_examination_uuid ?? null,
        name: item.name,
        quantity: item.quantity,
        unit_price_gross: plnToGrosze(item.price),
        vat_rate: item.vat_rate,
      })),
    },
    issueAfterSave.value,
  )
})
</script>

<template>
  <form class="flex flex-1 flex-col min-h-0 overflow-hidden" @submit="onSubmit">
    <div class="flex-1 overflow-y-auto min-h-0 px-3 py-4 flex flex-col gap-5">
      <section v-if="isCorrection" class="flex flex-col gap-3">
        <span class="px-2 text-xs font-semibold uppercase text-muted-foreground">Korekta</span>
        <BaseTextareaForm
          name="correction_reason"
          label="Przyczyna korekty"
          placeholder="Np. rabat udzielony po wystawieniu faktury, błędna cena usługi"
        />
        <p class="px-2 text-xs text-muted-foreground">
          Wpisz pozycje w stanie po korekcie. Usługę anulowaną w całości usuń albo ustaw ilość 0.
          Stan przed korektą zostanie dołączony automatycznie.
        </p>
        <div class="rounded-lg border px-3 py-2 text-sm">
          <div class="text-xs text-muted-foreground">Nabywca (jak na fakturze korygowanej)</div>
          <div class="font-medium">{{ values.buyer_name }}</div>
          <div>{{ values.buyer_address_line1 }} {{ values.buyer_address_line2 }}</div>
          <div v-if="values.buyer_nip">NIP {{ values.buyer_nip }}</div>
        </div>
      </section>

      <section v-else class="flex flex-col gap-3">
        <span class="px-2 text-xs font-semibold uppercase text-muted-foreground">Nabywca</span>
        <BaseSelectForm
          name="client_uuid"
          label="Klient z listy (opcjonalnie)"
          placeholder="Wybierz, aby uzupełnić dane nabywcy"
          :options="clientOptions"
          option-value="value"
          option-label="label"
        />
        <BaseSelectForm
          name="buyer_type"
          label="Rodzaj nabywcy"
          :options="buyerTypeOptions"
          option-value="value"
          option-label="label"
        />
        <BaseInputForm
          name="buyer_name"
          :label="isCompany ? 'Nazwa firmy' : 'Imię i nazwisko'"
          placeholder=""
        />
        <div class="grid grid-cols-2 gap-2">
          <BaseInputForm v-if="isCompany" name="buyer_nip" label="NIP" placeholder="10 cyfr" />
          <BaseInputForm
            v-else
            name="buyer_pesel"
            label="PESEL (opcjonalnie)"
            placeholder="11 cyfr"
          />
        </div>
        <div class="grid grid-cols-2 gap-2">
          <BaseInputForm
            name="buyer_address_line1"
            label="Ulica i numer"
            placeholder="ul. Długa 5/3"
          />
          <BaseInputForm
            name="buyer_address_line2"
            label="Kod i miejscowość"
            placeholder="00-950 Warszawa"
          />
        </div>
      </section>

      <section class="flex flex-col gap-3">
        <span class="px-2 text-xs font-semibold uppercase text-muted-foreground"
          >Daty i płatność</span
        >
        <div class="grid grid-cols-2 gap-2">
          <BaseDateTimeForm name="issue_date" label="Data wystawienia" />
          <BaseDateTimeForm name="sale_date" label="Data wykonania usługi" />
        </div>
        <div class="grid grid-cols-2 gap-2">
          <BaseSelectForm
            name="payment_method"
            label="Forma płatności"
            :options="options.payment_methods"
            option-value="value"
            option-label="label"
          />
          <BaseDateTimeForm v-if="isTransfer" name="payment_due_date" label="Termin płatności" />
        </div>
      </section>

      <section class="flex flex-col gap-3">
        <div class="flex items-center justify-between">
          <span class="px-2 text-xs font-semibold uppercase text-muted-foreground">Pozycje</span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            @click="
              push({
                dental_examination_uuid: null,
                name: '',
                quantity: 1,
                price: 0,
                vat_rate: 'zw',
              })
            "
          >
            <Plus class="size-4" />
            Dodaj pozycję
          </Button>
        </div>

        <div
          v-for="(field, index) in fields"
          :key="field.key"
          class="grid grid-cols-[1fr_70px_110px_150px_auto] items-end gap-2 rounded-lg border p-3"
        >
          <BaseInputForm :name="`items[${index}].name`" label="Usługa" placeholder="Nazwa usługi" />
          <BaseInputForm
            :name="`items[${index}].quantity`"
            label="Ilość"
            placeholder="1"
            type="number"
          />
          <BaseInputForm
            :name="`items[${index}].price`"
            label="Cena brutto (zł)"
            placeholder="0,00"
            type="number"
          />
          <BaseSelectForm
            :name="`items[${index}].vat_rate`"
            label="Stawka VAT"
            :options="options.vat_rates"
            option-value="value"
            option-label="label"
          />
          <Button
            type="button"
            variant="ghost"
            size="icon"
            :disabled="!isCorrection && fields.length === 1"
            aria-label="Usuń pozycję"
            @click="remove(index)"
          >
            <Trash2 class="size-4" />
          </Button>
        </div>
        <p v-if="errors.items" class="px-2 text-xs text-destructive">{{ errors.items }}</p>

        <BaseSelectForm
          v-if="hasExemptItems"
          name="vat_exemption_basis"
          label="Podstawa zwolnienia z VAT"
          :options="options.vat_exemption_bases"
          option-value="value"
          option-label="label"
        />

        <div class="ml-auto grid grid-cols-[auto_auto] gap-x-6 gap-y-1 px-2 text-sm tabular-nums">
          <span class="text-muted-foreground">Netto</span>
          <span class="text-right">{{ formatGrosze(totals.net) }}</span>
          <span class="text-muted-foreground">VAT</span>
          <span class="text-right">{{ formatGrosze(totals.vat) }}</span>
          <span class="font-semibold">{{ isCorrection ? 'Po korekcie' : 'Do zapłaty' }}</span>
          <span class="text-right font-semibold">{{ formatGrosze(totals.gross) }}</span>
          <template v-if="isCorrection">
            <span class="font-semibold">{{ difference < 0 ? 'Do zwrotu' : 'Do dopłaty' }}</span>
            <span class="text-right font-semibold">{{ formatGrosze(Math.abs(difference)) }}</span>
          </template>
        </div>
      </section>

      <BaseTextareaForm
        name="notes"
        label="Uwagi (opcjonalnie)"
        placeholder="Np. dodatkowe informacje dla pacjenta"
      />
    </div>

    <div class="flex items-center justify-end gap-3 border-t px-3 py-3">
      <Button variant="ghost" size="sm" type="button" @click="emit('cancel')">Anuluj</Button>
      <Button
        variant="outline"
        size="sm"
        type="submit"
        class="rounded-lg"
        @click="issueAfterSave = false"
      >
        Zapisz szkic
      </Button>
      <Button
        size="sm"
        type="submit"
        class="min-w-[160px] rounded-lg"
        @click="issueAfterSave = true"
      >
        Zapisz i wystaw
      </Button>
    </div>
  </form>
</template>
