import { z } from 'zod'
import { MedicineAvailabilityCategory, ReimbursementLevel } from '~/types'
import type { CrudConfig, Medicine } from '~/types'
import { textColumn } from '~/utils/crudColumns'
import { MedicineEndpoints } from '~/features/medicine'

export const medicinesKey = 'medicines'

export const reimbursementLabels: Record<ReimbursementLevel, string> = {
  [ReimbursementLevel.FULL]: '100%',
  [ReimbursementLevel.FLAT_RATE]: 'Ryczałt',
  [ReimbursementLevel.FREE]: 'Bezpłatny',
  [ReimbursementLevel.R]: 'R',
  [ReimbursementLevel.OTHER]: 'Inna',
}

export const availabilityLabels: Record<MedicineAvailabilityCategory, string> = {
  [MedicineAvailabilityCategory.RP]: 'Rp – na receptę',
  [MedicineAvailabilityCategory.RPZ]: 'Rpz – recepta, zastrzeżone stosowanie',
  [MedicineAvailabilityCategory.RPW]: 'Rpw – recepta, środki odurzające',
  [MedicineAvailabilityCategory.OTC]: 'OTC – bez recepty',
  [MedicineAvailabilityCategory.LZ]: 'Lz – lecznictwo zamknięte',
  [MedicineAvailabilityCategory.LZRP]: 'LzRp – lecznictwo zamknięte lub recepta',
  [MedicineAvailabilityCategory.LW]: 'Lw – weterynaryjny',
}

export const medicinesConfig: CrudConfig<Medicine> = {
  permission: 'medicine',
  title: 'Leki',
  singular: 'lek',
  link: '/medicines',
  key: medicinesKey,
  endpoints: {
    BASE: MedicineEndpoints.BASE,
    DETAILS: MedicineEndpoints.DETAILS,
  },
  columns: [
    textColumn<Medicine>('name', 'Nazwa', { sortable: true }),
    textColumn<Medicine>('common_name', 'Substancja czynna', { sortable: true }),
    textColumn<Medicine>('strength', 'Moc'),
    textColumn<Medicine>('package_description', 'Opakowanie'),
    textColumn<Medicine>('availability_category', 'Kategoria', { sortable: true }),
    textColumn<Medicine>('ean_gtin', 'EAN/GTIN'),
    textColumn<Medicine>('is_active', 'Status', {
      value: (m) => (m.is_active ? 'Aktywny' : 'Wycofany'),
    }),
  ],
  fields: [
    { name: 'name', label: 'Nazwa handlowa', schema: z.string().nonempty('Nazwa jest wymagana') },
    { name: 'common_name', label: 'Substancja czynna', schema: z.string().optional() },
    { name: 'strength', label: 'Moc', span: 1, schema: z.string().optional() },
    { name: 'pharmaceutical_form', label: 'Postać', span: 1, schema: z.string().optional() },
    { name: 'package_description', label: 'Opakowanie', span: 1, schema: z.string().optional() },
    {
      name: 'ean_gtin',
      label: 'EAN/GTIN',
      span: 1,
      schema: z.string().max(14, 'Maksymalnie 14 znaków').optional(),
    },
    {
      name: 'availability_category',
      label: 'Kategoria dostępności',
      type: 'select',
      span: 1,
      options: Object.entries(availabilityLabels).map(([value, label]) => ({ value, label })),
      schema: z.string().optional(),
    },
    {
      name: 'reimbursement_level',
      label: 'Poziom refundacji',
      type: 'select',
      span: 1,
      options: Object.entries(reimbursementLabels).map(([value, label]) => ({ value, label })),
      schema: z.string().optional(),
    },
    { name: 'atc_code', label: 'Kod ATC', span: 1, schema: z.string().max(128).optional() },
    { name: 'description', label: 'Opis', type: 'textarea', schema: z.string().optional() },
  ],
}
