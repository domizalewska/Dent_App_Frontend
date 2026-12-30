import { z } from 'zod'
import type { CrudConfig, Room } from '~/types'
import { textColumn } from '~/utils/crudColumns'
import { RoomsEndpoints } from './rooms.endpoints'
import { roomsKey, roomsListKey } from './rooms.key'

export const roomsConfig: CrudConfig<Room> = {
  permission: 'room',
  title: 'Gabinety',
  singular: 'gabinet',
  link: '/rooms',
  key: roomsListKey,
  refreshKeys: [roomsKey],
  endpoints: RoomsEndpoints,
  columns: [
    textColumn<Room>('name', 'Nazwa', { sortable: true }),
    textColumn<Room>('description', 'Opis'),
    textColumn<Room>('is_active', 'Status', {
      value: (r) => (r.is_active ? 'Aktywny' : 'Nieaktywny'),
    }),
  ],
  fields: [
    { name: 'name', label: 'Nazwa', schema: z.string().nonempty('Nazwa jest wymagana').max(255) },
    {
      name: 'description',
      label: 'Opis',
      type: 'textarea',
      schema: z.string().optional().nullable(),
    },
    {
      name: 'is_active',
      label: 'Aktywny (dostępny przy umawianiu wizyt)',
      type: 'switch',
      defaultValue: true,
      schema: z.boolean(),
    },
  ],
}
