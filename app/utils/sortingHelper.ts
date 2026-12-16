import { h } from 'vue'
import type { Column } from '@tanstack/vue-table'
import { ArrowDown, ArrowUp, ArrowUpDown } from 'lucide-vue-next'
import { Button } from '~/components/ui/button'

export const sortableHeader =
  (label: string) =>
  <TData>({ column }: { column: Column<TData, unknown> }) => {
    const sorted = column.getIsSorted()
    const icon = sorted === 'asc' ? ArrowUp : sorted === 'desc' ? ArrowDown : ArrowUpDown
    return h(
      Button,
      {
        variant: 'ghost',
        class: sorted ? 'text-foreground' : '',
        'aria-sort': sorted === 'asc' ? 'ascending' : sorted === 'desc' ? 'descending' : 'none',
        onClick: () => column.toggleSorting(sorted === 'asc'),
      },
      () => [label, h(icon, { class: `ml-2 h-4 w-4 ${sorted ? '' : 'opacity-50'}` })],
    )
  }
