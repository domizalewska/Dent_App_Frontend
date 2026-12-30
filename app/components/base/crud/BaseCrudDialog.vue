<script setup lang="ts" generic="T extends { uuid: string }">
import { toTypedSchema } from '@vee-validate/zod'
import { useForm } from 'vee-validate'
import { z } from 'zod'
import { Trash2 } from 'lucide-vue-next'
import { toast } from 'vue-sonner'
import { refreshNuxtData } from 'nuxt/app'
import type { CrudConfig, SelectOption } from '~/types'
import BaseInputForm from '~/components/base/form/BaseInputForm.vue'
import BaseSelectForm from '~/components/base/form/BaseSelectForm.vue'
import BaseSwitchForm from '~/components/base/form/BaseSwitchForm.vue'
import BaseTextareaForm from '~/components/base/form/BaseTextareaForm.vue'
import BaseMultiselect from '~/components/base/form/BaseMultiselect.vue'
import BaseHistoryButton from '~/components/base/history/BaseHistoryButton.vue'
import BaseFilesSection from '~/components/base/file/BaseFilesSection.vue'
import { toastErrorStyle, toastSuccessStyle } from '~/utils/toast'
import { toDateOnly, toTimeOnly } from '~/utils/calendarEntry'

interface Props {
  config: CrudConfig<T>
  record?: T
  defaults?: Record<string, unknown>
}

const props = defineProps<Props>()
const emit = defineEmits<{ close: [] }>()

const { $api } = useNuxtApp()
const api = $api as typeof $fetch

const { can } = usePermissions()
const canEdit = computed(() => can(`${props.config.permission}.edit`))
const isEdit = computed(() => !!props.record)
const showConfirm = ref(false)
const isSaving = ref(false)

const { data: details } = useAPI<T>(
  () => (props.record ? props.config.endpoints.DETAILS(props.record.uuid) : ''),
  { immediate: !!props.record },
)

const relationValues = reactive<Record<string, string[]>>(
  Object.fromEntries((props.config.relations ?? []).map((r) => [r.name, []])),
)

watch(
  details,
  (record) => {
    if (!record) return
    for (const relation of props.config.relations ?? []) {
      relationValues[relation.name] = relation.selected(record as T)
    }
  },
  { immediate: true },
)

const formSchema = toTypedSchema(
  z.object(Object.fromEntries(props.config.fields.map((f) => [f.name, f.schema]))),
)

const initialValues = Object.fromEntries(
  props.config.fields.map((f) => {
    const source = (props.record as Record<string, unknown> | undefined) ?? props.defaults
    const value = source ? source[f.name] : undefined
    if (f.type === 'switch') return [f.name, value === undefined || value === null ? (f.defaultValue ?? false) : Boolean(value)]
    if (value === null || value === undefined) return [f.name, f.defaultValue]
    if (f.type === 'date') return [f.name, toDateOnly(String(value))]
    if (f.type === 'time') return [f.name, toTimeOnly(String(value))]
    return [f.name, String(value)]
  }),
)

const { handleSubmit } = useForm({ validationSchema: formSchema, initialValues })

function optionLabel(option: SelectOption): string {
  if (option.first_name) return `${option.first_name} ${option.last_name ?? ''}`.trim()
  return option.name ?? option.label ?? option.uuid
}

async function saveRelations(uuid: string) {
  for (const relation of props.config.relations ?? []) {
    await api(relation.endpoint(uuid), {
      method: relation.method ?? 'PATCH',
      body: { [relation.name]: relationValues[relation.name] },
    })
  }
}

const onSubmit = handleSubmit(async (values) => {
  const payload = Object.fromEntries(
    Object.entries(values).map(([key, value]) => [key, value === '' ? null : value]),
  )
  isSaving.value = true
  try {
    const uuid = props.record
      ? (await api(props.config.endpoints.DETAILS(props.record.uuid), {
          method: 'PUT',
          body: payload,
        }),
        props.record.uuid)
      : (
          await api<{ uuid: string }>(props.config.endpoints.BASE, {
            method: 'POST',
            body: payload,
          })
        ).uuid
    await saveRelations(uuid)
    await refreshNuxtData([props.config.key, ...(props.config.refreshKeys ?? [])])
    toast.success(isEdit.value ? 'Zmiany zostały zapisane' : 'Dodano nowy rekord', {
      style: toastSuccessStyle,
    })
    emit('close')
  } catch {
    toast.error('Nie udało się zapisać zmian', { style: toastErrorStyle })
  } finally {
    isSaving.value = false
  }
})

async function onDelete() {
  if (!props.record) return
  try {
    await api(props.config.endpoints.DETAILS(props.record.uuid), { method: 'DELETE' })
    await refreshNuxtData([props.config.key, ...(props.config.refreshKeys ?? [])])
    toast.success('Rekord został usunięty', { style: toastSuccessStyle })
    emit('close')
  } catch {
    toast.error('Nie udało się usunąć rekordu', { style: toastErrorStyle })
  } finally {
    showConfirm.value = false
  }
}
</script>

<template>
  <Dialog open @update:open="emit('close')">
    <DialogContent class="max-h-[90vh] flex flex-col overflow-hidden p-0">
      <DialogHeader class="flex flex-row items-center justify-between border-b px-4 py-3">
        <DialogTitle>
          {{ !canEdit ? config.singular : isEdit ? `Edytuj: ${config.singular}` : `Dodaj: ${config.singular}` }}
        </DialogTitle>
        <div v-if="record" class="mr-6 flex gap-2">
          <BaseHistoryButton
            v-if="config.endpoints.HISTORY"
            :endpoint="config.endpoints.HISTORY(record.uuid)"
          />
          <Button
            v-if="canEdit"
            type="button"
            variant="outline"
            size="icon"
            class="rounded-full"
            @click="showConfirm = true"
          >
            <Trash2 class="size-4" />
          </Button>
        </div>
      </DialogHeader>

      <form class="flex min-h-0 flex-1 flex-col" @submit="onSubmit">
        <fieldset
          :disabled="!canEdit"
          class="grid flex-1 grid-cols-2 gap-4 overflow-y-auto px-4 py-4"
        >
          <div
            v-for="field in config.fields"
            :key="field.name"
            :class="field.span === 1 ? 'col-span-1' : 'col-span-2'"
          >
            <BaseTextareaForm
              v-if="field.type === 'textarea'"
              :name="field.name"
              :label="field.label"
              :placeholder="field.placeholder ?? ''"
            />
            <BaseSwitchForm v-else-if="field.type === 'switch'" :name="field.name" :label="field.label" />
            <BaseSelectForm
              v-else-if="field.type === 'select'"
              :name="field.name"
              :label="field.label"
              :options="field.options"
              option-value="value"
              option-label="label"
            />
            <BaseInputForm
              v-else
              :name="field.name"
              :label="field.label"
              :placeholder="field.placeholder ?? ''"
              :type="field.type ?? 'text'"
            />
          </div>

          <div v-for="relation in config.relations ?? []" :key="relation.name" class="col-span-2">
            <BaseMultiselect
              v-model="relationValues[relation.name]"
              :api="relation.apiUrl"
              :label="relation.label"
              :option-value="(o: SelectOption) => o.uuid"
              :option-label="relation.optionLabel ?? optionLabel"
            />
          </div>

          <BaseFilesSection
            v-if="record && config.files"
            class="col-span-2"
            :endpoint="config.files.list(record.uuid)"
            :download-url="(fileUuid) => config.files!.download(record!.uuid, fileUuid)"
            :delete-url="(fileUuid) => config.files!.delete(record!.uuid, fileUuid)"
          />
        </fieldset>

        <div class="flex items-center justify-end gap-3 border-t px-4 py-3">
          <Button variant="ghost" size="sm" type="button" @click="emit('close')">Anuluj</Button>
          <Button
            v-if="canEdit"
            size="sm"
            type="submit"
            class="min-w-[140px]"
            :disabled="isSaving"
          >
            Zapisz
          </Button>
        </div>
      </form>
    </DialogContent>
  </Dialog>
  <BaseConfirmDialog
    v-if="showConfirm"
    :title="`Usuń: ${config.singular}`"
    @confirm="onDelete"
    @cancel="showConfirm = false"
  />
</template>
