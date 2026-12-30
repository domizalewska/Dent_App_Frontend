<script setup lang="ts">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import { LockKeyhole } from 'lucide-vue-next'
import type { InvoiceSettings } from '~/types'
import BaseInputForm from '~/components/base/form/BaseInputForm.vue'
import { nipSchema } from '~/utils/nip'

const props = defineProps<{ settings: InvoiceSettings }>()

const { activate } = useInvoiceSettings()
const saving = ref(false)

const schema = z
  .object({
    nip: nipSchema,
    ksef_token: z.string().optional().nullable(),
  })
  .superRefine((values, ctx) => {
    if (!props.settings.demo && !values.ksef_token) {
      ctx.addIssue({ code: 'custom', path: ['ksef_token'], message: 'Podaj token KSeF' })
    }
  })

const { handleSubmit } = useForm({
  validationSchema: toTypedSchema(schema),
  initialValues: { nip: '', ksef_token: '' },
})

const onSubmit = handleSubmit(async (values) => {
  saving.value = true
  await activate(values.nip, values.ksef_token ?? null)
  saving.value = false
})
</script>

<template>
  <div class="flex h-full items-center justify-center p-6">
    <Card class="w-full max-w-lg">
      <CardHeader>
        <div class="flex items-center gap-3">
          <div class="rounded-full bg-muted p-2">
            <LockKeyhole class="size-5" />
          </div>
          <div>
            <CardTitle>Moduł faktur jest zablokowany</CardTitle>
            <CardDescription>
              Aby wystawiać faktury, podaj NIP placówki i token KSeF. NIP podaje się jednorazowo,
              token można później zmienić w ustawieniach faktur.
            </CardDescription>
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <form v-if="settings.can_manage" class="flex flex-col gap-4" @submit="onSubmit">
          <Alert v-if="settings.demo">
            <AlertTitle>Wersja demonstracyjna</AlertTitle>
            <AlertDescription>
              Moduł odblokujesz tylko NIP-em {{ settings.demo_nip }}. Token nie jest wymagany, a
              wysyłka do KSeF jest symulowana.
            </AlertDescription>
          </Alert>
          <BaseInputForm name="nip" label="NIP placówki" placeholder="10 cyfr bez kresek" />
          <BaseInputForm
            name="ksef_token"
            type="password"
            :label="settings.demo ? 'Token KSeF (opcjonalnie)' : 'Token KSeF'"
            placeholder="Token wygenerowany w Aplikacji Podatnika KSeF"
          />
          <p class="px-2 text-xs text-muted-foreground">
            Token zostanie sprawdzony w KSeF. Moduł odblokuje się dopiero, gdy KSeF go przyjmie.
          </p>
          <Button type="submit" :disabled="saving">
            {{ saving ? 'Sprawdzanie tokenu…' : 'Sprawdź i odblokuj' }}
          </Button>
        </form>
        <p v-else class="text-sm text-muted-foreground">
          Odblokować moduł może tylko administrator albo super użytkownik. Poproś go o podanie NIP-u
          placówki i tokenu KSeF.
        </p>
      </CardContent>
    </Card>
  </div>
</template>
