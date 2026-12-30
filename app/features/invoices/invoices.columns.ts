import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { type Invoice, InvoiceKind, InvoiceStatus, KsefStatus } from '~/types/invoice/invoice.type'
import { formatDateToString } from '~/utils/formatDate'
import { formatGrosze } from '~/utils/money'
import { sortableHeader } from '~/utils/sortingHelper'
import InvoiceColumnAction from '~/components/invoices/columns/InvoiceColumnAction.vue'

const badge = (label: string, classes: string) =>
  h('span', { class: `text-xs px-2.5 py-0.5 rounded-full font-medium ${classes}` }, label)

const muted = 'bg-muted text-muted-foreground border border-border'

const ksefConfig: Record<KsefStatus, { label: string; class: string }> = {
  [KsefStatus.NOT_SENT]: { label: 'Niewysłana', class: muted },
  [KsefStatus.PENDING]: {
    label: 'Przetwarzanie',
    class: 'bg-yellow-500/15 text-yellow-500 border border-yellow-500/30',
  },
  [KsefStatus.ACCEPTED]: {
    label: 'Przyjęta',
    class: 'bg-green-500/15 text-green-500 border border-green-500/30',
  },
  [KsefStatus.REJECTED]: {
    label: 'Odrzucona',
    class: 'bg-destructive/15 text-destructive border border-destructive/30',
  },
}

export const invoiceColumns: ColumnDef<Invoice>[] = [
  {
    accessorKey: 'number',
    header: sortableHeader('Numer'),
    enableSorting: true,
    cell: ({ row }) =>
      h('div', { class: 'flex flex-col items-start gap-1 text-left font-medium' }, [
        row.original.number ??
          (row.original.kind === InvoiceKind.CORRECTION ? 'Szkic korekty' : 'Szkic'),
        row.original.kind === InvoiceKind.CORRECTION
          ? badge('Korekta', 'bg-purple-500/15 text-purple-500 border border-purple-500/30')
          : null,
      ]),
  },
  {
    accessorKey: 'buyer_name',
    header: sortableHeader('Nabywca'),
    enableSorting: true,
    cell: ({ row }) =>
      h('div', { class: 'text-left' }, [
        h('div', { class: 'text-foreground' }, row.original.buyer_name),
        row.original.buyer_nip
          ? h('div', { class: 'text-xs text-muted-foreground' }, `NIP ${row.original.buyer_nip}`)
          : null,
      ]),
  },
  {
    accessorKey: 'issue_date',
    header: sortableHeader('Data wystawienia'),
    enableSorting: true,
    cell: ({ row }) =>
      h(
        'div',
        { class: 'text-left font-normal text-muted-foreground' },
        formatDateToString(row.original.issue_date, 'dd.MM.yyyy'),
      ),
  },
  {
    accessorKey: 'gross_total',
    header: sortableHeader('Kwota brutto'),
    enableSorting: true,
    cell: ({ row }) =>
      h(
        'div',
        { class: 'text-left font-medium tabular-nums' },
        formatGrosze(row.original.gross_total),
      ),
  },
  {
    accessorKey: 'status',
    header: sortableHeader('Status'),
    enableSorting: true,
    cell: ({ row }) => {
      if (row.original.status === InvoiceStatus.DRAFT) return badge('Szkic', muted)
      if (row.original.gross_total < 0) {
        return row.original.paid_at
          ? badge('Zwrócono', 'bg-green-500/15 text-green-500 border border-green-500/30')
          : badge('Do zwrotu', 'bg-blue-500/15 text-blue-500 border border-blue-500/30')
      }
      return row.original.paid_at
        ? badge('Opłacona', 'bg-green-500/15 text-green-500 border border-green-500/30')
        : badge('Nieopłacona', 'bg-blue-500/15 text-blue-500 border border-blue-500/30')
    },
  },
  {
    accessorKey: 'ksef_status',
    header: sortableHeader('KSeF'),
    enableSorting: true,
    cell: ({ row }) => {
      const config = ksefConfig[row.original.ksef_status] ?? ksefConfig[KsefStatus.NOT_SENT]
      return h(
        'div',
        { class: 'flex flex-col gap-1 items-start', title: row.original.ksef_error ?? '' },
        [
          badge(config.label, config.class),
          row.original.ksef_number
            ? h('span', { class: 'text-[11px] text-muted-foreground' }, row.original.ksef_number)
            : null,
        ],
      )
    },
  },
  {
    accessorKey: 'action',
    header: () => h('div'),
    cell: ({ row }) => h(InvoiceColumnAction, { invoice: row.original }),
  },
]
