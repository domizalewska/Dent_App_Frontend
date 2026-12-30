import { z } from 'zod'
import type { CrudConfig, Role } from '~/types'
import { textColumn } from '~/utils/crudColumns'

export const RolesEndpoints = {
  BASE: '/role',
  LIST_SELECT: '/role/selectlist',
  DETAILS: (uuid: string) => `/role/${uuid}`,
}

export const rolesKey = 'roles'

export const rolesConfig: CrudConfig<Role> = {
  permission: 'role',
  title: 'Role',
  singular: 'rola',
  link: '/roles',
  key: rolesKey,
  endpoints: RolesEndpoints,
  columns: [textColumn<Role>('name', 'Nazwa', { sortable: true })],
  fields: [{ name: 'name', label: 'Nazwa', schema: z.string().nonempty('Nazwa jest wymagana') }],
}
