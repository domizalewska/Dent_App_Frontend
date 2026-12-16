import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import { sortableHeader } from '~/utils/sortingHelper'

export function textColumn<T>(
  key: string,
  label: string,
  options: { sortable?: boolean; value?: (row: T) => string | number | null | undefined } = {},
): ColumnDef<T> {
  return {
    accessorKey: key,
    header: options.sortable
      ? sortableHeader(label)
      : () => h('div', { class: 'text-foreground' }, label),
    cell: ({ row }) => {
      const value = options.value
        ? options.value(row.original)
        : (row.original as Record<string, unknown>)[key]
      return h(
        'div',
        { class: 'text-left font-normal text-muted-foreground' },
        value === null || value === undefined || value === '' ? '—' : String(value),
      )
    },
    enableSorting: !!options.sortable,
  }
}
