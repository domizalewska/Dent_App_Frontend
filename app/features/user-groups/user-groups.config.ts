import { z } from 'zod'
import type { CrudConfig, UserGroup } from '~/types'
import { textColumn } from '~/utils/crudColumns'

export const UserGroupsEndpoints = {
  BASE: '/user-group',
  LIST_SELECT: '/user-group/selectlist',
  DETAILS: (uuid: string) => `/user-group/${uuid}`,
}

export const userGroupsKey = 'user-groups'

export const userGroupsConfig: CrudConfig<UserGroup> = {
  permission: 'user-group',
  title: 'Grupy użytkowników',
  singular: 'grupa użytkowników',
  link: '/user-groups',
  key: userGroupsKey,
  endpoints: UserGroupsEndpoints,
  columns: [textColumn<UserGroup>('name', 'Nazwa', { sortable: true })],
  fields: [{ name: 'name', label: 'Nazwa', schema: z.string().nonempty('Nazwa jest wymagana') }],
}
