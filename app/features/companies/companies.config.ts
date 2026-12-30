import { z } from 'zod'
import type { Company, CrudConfig } from '~/types'
import { textColumn } from '~/utils/crudColumns'

export const CompaniesEndpoints = {
  BASE: '/company',
  DETAILS: (uuid: string) => `/company/${uuid}`,
}

export const companiesKey = 'companies'

const required = (label: string) => z.string().nonempty(`${label} jest wymagane`)

export const companiesConfig: CrudConfig<Company> = {
  permission: 'company',
  title: 'Firmy',
  singular: 'firma',
  link: '/companies',
  key: companiesKey,
  endpoints: CompaniesEndpoints,
  columns: [
    textColumn<Company>('name', 'Nazwa', { sortable: true }),
    textColumn<Company>('nip', 'NIP'),
    textColumn<Company>('regon', 'REGON'),
    textColumn<Company>('address', 'Adres'),
  ],
  fields: [
    { name: 'name', label: 'Nazwa', schema: required('Pole nazwa') },
    {
      name: 'nip',
      label: 'NIP',
      span: 1,
      schema: z.string().regex(/^\d{10}$/, 'NIP to 10 cyfr'),
    },
    {
      name: 'regon',
      label: 'REGON',
      span: 1,
      schema: z.string().regex(/^(\d{9}|\d{14})$/, 'REGON to 9 lub 14 cyfr'),
    },
    { name: 'address', label: 'Adres', schema: required('Pole adres') },
    { name: 'province', label: 'Województwo', span: 1, schema: required('Pole województwo') },
    { name: 'district', label: 'Powiat', span: 1, schema: required('Pole powiat') },
    { name: 'municipality', label: 'Gmina', span: 1, schema: required('Pole gmina') },
    { name: 'business_form', label: 'Forma prawna', span: 1, schema: z.string().optional() },
    {
      name: 'type_of_business',
      label: 'Rodzaj działalności',
      span: 1,
      schema: z.string().optional(),
    },
    {
      name: 'form_of_ownership',
      label: 'Forma własności',
      span: 1,
      schema: z.string().optional(),
    },
  ],
}
