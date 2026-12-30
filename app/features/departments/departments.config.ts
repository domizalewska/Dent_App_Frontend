import { z } from 'zod'
import type { CrudConfig, Department } from '~/types'
import { textColumn } from '~/utils/crudColumns'

export const DepartmentsEndpoints = {
  BASE: '/department',
  LIST_SELECT: '/department/selectlist',
  DETAILS: (uuid: string) => `/department/${uuid}`,
  ROLES: (uuid: string) => `/department/${uuid}/roles`,
}

export const departmentsKey = 'departments'

export const departmentsConfig: CrudConfig<Department> = {
  permission: 'department',
  title: 'Działy',
  singular: 'dział',
  link: '/departments',
  key: departmentsKey,
  endpoints: DepartmentsEndpoints,
  columns: [
    textColumn<Department>('name', 'Nazwa', { sortable: true }),
    textColumn<Department>('roles', 'Role', {
      value: (d) => (d.roles ?? []).map((r) => r.name).join(', '),
    }),
  ],
  fields: [{ name: 'name', label: 'Nazwa', schema: z.string().nonempty('Nazwa jest wymagana') }],
  relations: [
    {
      name: 'roles',
      label: 'Role w dziale',
      apiUrl: '/role/selectlist',
      endpoint: DepartmentsEndpoints.ROLES,
      selected: (d) => (d.roles ?? []).map((r) => r.uuid),
    },
  ],
}
