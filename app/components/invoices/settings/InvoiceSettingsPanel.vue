<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import type { InvoiceSettings } from '~/types'
import BaseInputForm from '~/components/base/form/BaseInputForm.vue'
import { formatDateToString } from '~/utils/formatDate'

defineProps<{ settings: InvoiceSettings }>()

const { updateKsefToken } = useInvoiceSettings()
const saving = ref(false)

const { handleSubmit, resetForm } = useForm({
  validationSchema: toTypedSchema(
    z.object({ ksef_token: z.string({ required_error: 'Podaj token' }).nonempty('Podaj token') }),
  ),
  initialValues: { ksef_token: '' },
})

const onSubmit = handleSubmit(async (values) => {
  saving.value = true
  const result = await updateKsefToken(values.ksef_token)
  saving.value = false
  if (result) resetForm()
})

function formatDate(value: string | null) {
  return value ? formatDateToString(value, 'dd.MM.yyyy HH:mm') : '—'
}
</script>

<template>
  <div class="grid gap-4 p-4 lg:grid-cols-2">
    <Card>
      <CardHeader>
        <CardTitle>Dane podstawowe faktur</CardTitle>
        <CardDescription>
          Sprzedawcą na fakturach jest placówka. Nazwę i adres zmienisz w module
          <NuxtLink to="/facility" class="underline">Dane placówki</NuxtLink>.
        </CardDescription>
      </CardHeader>
      <CardContent class="grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 text-sm">
        <span class="text-muted-foreground">NIP placówki</span>
        <span class="font-medium">{{ settings.nip }}</span>
        <span class="text-muted-foreground">Odblokowano</span>
        <span>{{ formatDate(settings.activated_at) }} ({{ settings.activated_by ?? '—' }})</span>
        <span class="text-muted-foreground">Token KSeF</span>
        <span>{{ settings.ksef_token_set ? 'ustawiony' : 'brak' }}</span>
        <span class="text-muted-foreground">Ostatnia weryfikacja</span>
        <span>{{ formatDate(settings.ksef_verified_at) }}</span>
        <span class="text-muted-foreground">Dane placówki</span>
        <span :class="settings.facility_complete ? '' : 'text-destructive'">
          {{ settings.facility_complete ? 'kompletne' : 'uzupełnij nazwę i adres' }}
        </span>
        <template v-if="settings.demo">
          <span class="text-muted-foreground">Tryb</span>
          <span>demonstracyjny (KSeF symulowany)</span>
        </template>
      </CardContent>
    </Card>

    <Card>
      <CardHeader>
        <CardTitle>Token KSeF</CardTitle>
        <CardDescription>
          Nowy token jest sprawdzany w KSeF przed zapisaniem. NIP placówki zostaje bez zmian.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form v-if="settings.can_manage" class="flex flex-col gap-4" @submit="onSubmit">
          <BaseInputForm
            name="ksef_token"
            type="password"
            label="Nowy token KSeF"
            placeholder="Token wygenerowany w Aplikacji Podatnika KSeF"
          />
          <Button type="submit" class="self-end" :disabled="saving">
            {{ saving ? 'Sprawdzanie…' : 'Sprawdź i zapisz' }}
          </Button>
        </form>
        <p v-else class="text-sm text-muted-foreground">
          Token może zmienić tylko administrator albo super użytkownik.
        </p>
      </CardContent>
    </Card>
  </div>
</template>
