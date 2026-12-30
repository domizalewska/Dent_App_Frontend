import { z } from 'zod'
import type { CrudConfig, Material } from '~/types'
import { textColumn } from '~/utils/crudColumns'

export const MaterialsEndpoints = {
  BASE: '/material',
  LIST_SELECT: '/material/selectlist',
  EXPORT: '/material/export',
  DETAILS: (uuid: string) => `/material/${uuid}`,
  HISTORY: (uuid: string) => `/material/${uuid}/history`,
  FILES: (uuid: string) => `/material/${uuid}/file`,
  FILE_DOWNLOAD: (uuid: string, fileUuid: string) => `/material/${uuid}/file-download/${fileUuid}`,
  FILE_DELETE: (uuid: string, fileUuid: string) => `/material/${uuid}/file/${fileUuid}`,
}

export const materialsKey = 'materials'

export const materialsConfig: CrudConfig<Material> = {
  permission: 'material',
  title: 'Materiały',
  singular: 'materiał',
  link: '/materials',
  key: materialsKey,
  endpoints: MaterialsEndpoints,
  files: {
    list: MaterialsEndpoints.FILES,
    download: MaterialsEndpoints.FILE_DOWNLOAD,
    delete: MaterialsEndpoints.FILE_DELETE,
  },
  columns: [
    textColumn<Material>('name', 'Nazwa', { sortable: true }),
    textColumn<Material>('short_description', 'Krótki opis'),
    textColumn<Material>('price', 'Cena', { sortable: true }),
  ],
  fields: [
    { name: 'name', label: 'Nazwa', schema: z.string().nonempty('Nazwa jest wymagana') },
    { name: 'short_description', label: 'Krótki opis', schema: z.string().optional() },
    { name: 'description', label: 'Opis', type: 'textarea', schema: z.string().optional() },
    {
      name: 'price',
      label: 'Cena',
      type: 'number',
      span: 1,
      schema: z.coerce
        .number({ invalid_type_error: 'Cena musi być liczbą' })
        .int('Cena musi być liczbą całkowitą')
        .min(0, 'Cena nie może być ujemna')
        .optional(),
    },
  ],
}
