<script setup lang="ts">
import { toast } from 'vue-sonner'
import BaseMultiselect from '~/components/base/form/BaseMultiselect.vue'
import { useAPI } from '~/composables/useAPI'
import {
  PERMISSION_RESOURCE_LABELS,
  PERMISSION_TARGETS,
  PermissionGrantEndpoints,
  type PermissionAssignableType,
  type PermissionGrants,
  type PermissionItem,
} from '~/features/permissions'
import type { SelectOption } from '~/types'
import { toastErrorStyle, toastSuccessStyle } from '~/utils/toast'

definePageMeta({ layout: 'dashboard' })

const { can } = usePermissions()
const { set } = useBreadcrumbs()
const { setHeader, resetHeader } = useHeader()
set([{ name: 'Uprawnienia', link: '/permissions' }])
resetHeader()
setHeader('Uprawnienia')

const { $api } = useNuxtApp()
const api = $api as typeof $fetch

const targetType = ref<PermissionAssignableType>('role')
const targetUuid = ref<string>('')
const target = computed(() => PERMISSION_TARGETS.find((t) => t.value === targetType.value)!)

const { data: targetOptionsData } = useAPI<SelectOption[] | { data: SelectOption[] }>(
  () => target.value.selectList,
  { key: computed(() => `permission-targets-${targetType.value}`) },
)
const targetOptions = computed(() => {
  const value = targetOptionsData.value
  return Array.isArray(value) ? value : (value?.data ?? [])
})
const optionLabel = (option: SelectOption) =>
  option.first_name ? `${option.first_name} ${option.last_name ?? ''}`.trim() : (option.name ?? '')

watch(targetType, () => {
  targetUuid.value = ''
})

const { data: permissionsData } = useAPI<PermissionItem[] | { data: PermissionItem[] }>(
  PermissionGrantEndpoints.PERMISSIONS,
  { key: 'permissions-all' },
)
const permissions = computed(() => {
  const value = permissionsData.value
  return Array.isArray(value) ? value : (value?.data ?? [])
})

const rows = computed(() => {
  const byResource = new Map<string, { view?: string; edit?: string }>()
  for (const permission of permissions.value) {
    const row = byResource.get(permission.resource) ?? {}
    row[permission.type] = permission.uuid
    byResource.set(permission.resource, row)
  }
  return [...byResource.entries()]
    .map(([resource, ids]) => ({
      resource,
      label: PERMISSION_RESOURCE_LABELS[resource] ?? resource,
      ...ids,
    }))
    .sort((a, b) => a.label.localeCompare(b.label, 'pl'))
})

const selectedPermissions = ref<Set<string>>(new Set())
const selectedGroups = ref<string[]>([])
const loading = ref(false)
const saving = ref(false)
const dirty = ref(false)

watch([targetType, targetUuid], async ([type, uuid]) => {
  selectedPermissions.value = new Set()
  selectedGroups.value = []
  dirty.value = false
  if (!uuid) return
  loading.value = true
  try {
    const grants = await api<PermissionGrants>(PermissionGrantEndpoints.GRANTS(type, uuid))
    selectedPermissions.value = new Set(grants.permissions)
    selectedGroups.value = grants.permission_groups
  } finally {
    loading.value = false
  }
})

watch(selectedGroups, () => {
  if (!loading.value) dirty.value = true
})

function toggle(uuid?: string) {
  if (!uuid) return
  const next = new Set(selectedPermissions.value)
  if (next.has(uuid)) next.delete(uuid)
  else next.add(uuid)
  selectedPermissions.value = next
  dirty.value = true
}

function setColumn(type: 'view' | 'edit', value: boolean) {
  const next = new Set(selectedPermissions.value)
  for (const row of rows.value) {
    const uuid = row[type]
    if (!uuid) continue
    if (value) next.add(uuid)
    else next.delete(uuid)
  }
  selectedPermissions.value = next
  dirty.value = true
}

async function save() {
  if (!targetUuid.value) return
  saving.value = true
  try {
    await api(PermissionGrantEndpoints.GRANTS(targetType.value, targetUuid.value), {
      method: 'PUT',
      body: {
        permissions: [...selectedPermissions.value],
        permission_groups: selectedGroups.value,
      },
    })
    dirty.value = false
    toast('Uprawnienia zostały zapisane', { style: toastSuccessStyle })
  } catch {
    toast('Nie udało się zapisać uprawnień', { style: toastErrorStyle })
  } finally {
    saving.value = false
  }
}
</script>

<template>
  <Card class="h-full overflow-y-auto">
    <div class="flex flex-col gap-4 px-4 pb-6">
      <div class="flex flex-wrap items-end gap-3 pt-2">
        <div class="flex flex-col gap-1.5">
          <Label class="px-2 text-xs font-medium text-muted-foreground">Komu nadajesz</Label>
          <Select v-model="targetType">
            <SelectTrigger class="w-52"><SelectValue /></SelectTrigger>
            <SelectContent>
              <SelectItem v-for="t in PERMISSION_TARGETS" :key="t.value" :value="t.value">
                {{ t.label }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div class="flex flex-col gap-1.5">
          <Label class="px-2 text-xs font-medium text-muted-foreground">{{ target.label }}</Label>
          <Select v-model="targetUuid">
            <SelectTrigger class="w-72">
              <SelectValue :placeholder="`Wybierz: ${target.label.toLowerCase()}`" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem v-for="option in targetOptions" :key="option.uuid" :value="option.uuid">
                {{ optionLabel(option) }}
              </SelectItem>
            </SelectContent>
          </Select>
        </div>
        <Button
          v-if="can('permission.edit')"
          class="ml-auto"
          :disabled="!targetUuid || !dirty || saving"
          @click="save"
        >
          {{ saving ? 'Zapisywanie…' : 'Zapisz uprawnienia' }}
        </Button>
      </div>

      <p v-if="!targetUuid" class="py-10 text-center text-sm text-muted-foreground">
        Wybierz użytkownika, rolę, grupę, dział lub stanowisko, aby zobaczyć i zmienić jego
        uprawnienia. Uprawnienia sumują się: użytkownik ma to, co nadano jemu, jego rolom, grupom,
        działom i stanowisku.
      </p>

      <template v-else>
        <BaseMultiselect
          v-model="selectedGroups"
          label="Grupy uprawnień"
          :api="PermissionGrantEndpoints.PERMISSION_GROUPS"
          :option-value="(g: SelectOption) => g.uuid"
          :option-label="(g: SelectOption) => g.name ?? ''"
          placeholder="Brak przypisanych grup"
        />

        <div class="rounded-lg border" :class="loading ? 'opacity-50' : ''">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Zasób</TableHead>
                <TableHead class="w-40 text-center">
                  <div class="flex flex-col items-center gap-1">
                    Podgląd
                    <span class="flex gap-2 text-[11px] font-normal">
                      <button type="button" class="underline" @click="setColumn('view', true)">
                        wszystkie
                      </button>
                      <button type="button" class="underline" @click="setColumn('view', false)">
                        żadne
                      </button>
                    </span>
                  </div>
                </TableHead>
                <TableHead class="w-40 text-center">
                  <div class="flex flex-col items-center gap-1">
                    Edycja
                    <span class="flex gap-2 text-[11px] font-normal">
                      <button type="button" class="underline" @click="setColumn('edit', true)">
                        wszystkie
                      </button>
                      <button type="button" class="underline" @click="setColumn('edit', false)">
                        żadne
                      </button>
                    </span>
                  </div>
                </TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow v-for="row in rows" :key="row.resource">
                <TableCell class="font-medium">{{ row.label }}</TableCell>
                <TableCell class="text-center">
                  <Checkbox
                    v-if="row.view"
                    :model-value="selectedPermissions.has(row.view)"
                    :aria-label="`${row.label}: podgląd`"
                    @update:model-value="toggle(row.view)"
                  />
                </TableCell>
                <TableCell class="text-center">
                  <Checkbox
                    v-if="row.edit"
                    :model-value="selectedPermissions.has(row.edit)"
                    :aria-label="`${row.label}: edycja`"
                    @update:model-value="toggle(row.edit)"
                  />
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        </div>
      </template>
    </div>
  </Card>
</template>
