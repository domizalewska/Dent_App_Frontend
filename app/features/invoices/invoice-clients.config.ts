import { z } from 'zod'
import { type CrudConfig, type InvoiceClient, InvoiceClientType } from '~/types'
import { textColumn } from '~/utils/crudColumns'
import { isValidNip } from '~/utils/nip'
import { InvoiceClientsEndpoints } from './invoices.endpoints'
import { invoiceClientsKey } from './invoices.key'

export const invoiceClientTypeLabels: Record<InvoiceClientType, string> = {
  [InvoiceClientType.COMPANY]: 'Firma',
  [InvoiceClientType.PERSON]: 'Osoba',
}

const optionalText = z.string().optional().nullable()

export const invoiceClientsConfig: CrudConfig<InvoiceClient> = {
  permission: 'invoice',
  title: 'Klienci',
  singular: 'klient',
  link: '/invoices',
  key: invoiceClientsKey,
  endpoints: InvoiceClientsEndpoints,
  initialSort: 'name,asc',
  columns: [
    textColumn<InvoiceClient>('name', 'Nazwa', { sortable: true }),
    textColumn<InvoiceClient>('type', 'Rodzaj', {
      sortable: true,
      value: (client) => invoiceClientTypeLabels[client.type],
    }),
    textColumn<InvoiceClient>('nip', 'NIP', { sortable: true }),
    textColumn<InvoiceClient>('address_line1', 'Adres', {
      value: (client) => [client.address_line1, client.address_line2].filter(Boolean).join(', '),
    }),
    textColumn<InvoiceClient>('email', 'E-mail'),
  ],
  fields: [
    {
      name: 'type',
      label: 'Rodzaj',
      type: 'select',
      span: 1,
      defaultValue: InvoiceClientType.COMPANY,
      options: Object.entries(invoiceClientTypeLabels).map(([value, label]) => ({ value, label })),
      schema: z.nativeEnum(InvoiceClientType),
    },
    {
      name: 'nip',
      label: 'NIP (wymagany dla firmy)',
      span: 1,
      placeholder: '10 cyfr',
      schema: z
        .string()
        .regex(/^\d{10}$/, 'NIP to 10 cyfr bez kresek')
        .refine(isValidNip, 'Nieprawidłowy NIP (suma kontrolna)')
        .optional()
        .nullable()
        .or(z.literal('')),
    },
    {
      name: 'name',
      label: 'Nazwa firmy albo imię i nazwisko',
      schema: z.string().nonempty('Nazwa jest wymagana').max(512),
    },
    {
      name: 'address_line1',
      label: 'Ulica i numer',
      span: 1,
      schema: z.string().nonempty('Adres jest wymagany').max(255),
    },
    { name: 'address_line2', label: 'Kod i miejscowość', span: 1, schema: optionalText },
    {
      name: 'email',
      label: 'E-mail',
      span: 1,
      schema: z.string().email('Nieprawidłowy e-mail').optional().nullable().or(z.literal('')),
    },
    { name: 'phone', label: 'Telefon', span: 1, schema: optionalText },
    { name: 'notes', label: 'Notatki', type: 'textarea', schema: optionalText },
  ],
}
