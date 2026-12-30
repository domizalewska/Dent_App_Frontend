import { z } from 'zod'
import type { CrudConfig, PermissionGroup } from '~/types'
import { textColumn } from '~/utils/crudColumns'

export const PermissionGroupsEndpoints = {
  BASE: '/permission-group',
  LIST_SELECT: '/permission-group/selectlist',
  DETAILS: (uuid: string) => `/permission-group/${uuid}`,
  PERMISSIONS: (uuid: string) => `/permission-group/${uuid}/permissions`,
  USERS: (uuid: string) => `/permission-group/${uuid}/users`,
}

export const permissionGroupsKey = 'permission-groups'

export const permissionGroupsConfig: CrudConfig<PermissionGroup> = {
  permission: 'permission-group',
  title: 'Grupy uprawnień',
  singular: 'grupa uprawnień',
  link: '/permission-groups',
  key: permissionGroupsKey,
  endpoints: PermissionGroupsEndpoints,
  columns: [
    textColumn<PermissionGroup>('name', 'Nazwa', { sortable: true }),
    textColumn<PermissionGroup>('description', 'Opis'),
    textColumn<PermissionGroup>('permissions', 'Uprawnienia', {
      value: (g) => g.permissions?.length ?? 0,
    }),
  ],
  fields: [
    {
      name: 'name',
      label: 'Nazwa',
      schema: z.string().nonempty('Nazwa jest wymagana').max(255, 'Maksymalnie 255 znaków'),
    },
    {
      name: 'description',
      label: 'Opis',
      type: 'textarea',
      schema: z.string().max(1000, 'Maksymalnie 1000 znaków').optional(),
    },
  ],
  relations: [
    {
      name: 'permissions',
      label: 'Uprawnienia',
      apiUrl: '/permission/selectlist',
      endpoint: PermissionGroupsEndpoints.PERMISSIONS,
      optionLabel: (p) => `${p.resource}.${p.type}`,
      selected: (g) => (g.permissions ?? []).map((p) => p.uuid),
    },
    {
      name: 'users',
      label: 'Użytkownicy',
      apiUrl: '/user/selectlist',
      endpoint: PermissionGroupsEndpoints.USERS,
      selected: (g) => (g.users ?? []).map((u) => u.uuid),
    },
  ],
}
