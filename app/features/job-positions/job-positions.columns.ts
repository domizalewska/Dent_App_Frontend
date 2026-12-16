import { h } from 'vue'
import type { ColumnDef } from '@tanstack/vue-table'
import type { JobPosition } from '~/types/job-position/job-position.type'
import JobPositionColumnAction from '~/components/job-positions/columns/JobPositionColumnAction.vue'
import { sortableHeader } from '~/utils/sortingHelper'

export const jobPositionsColumns: ColumnDef<JobPosition>[] = [
  {
    accessorKey: 'name',
    header: sortableHeader('Stanowisko'),
    enableSorting: true,
    cell: ({ row }) => {
      return h('div', { class: 'text-left font-normal text-muted-foreground' }, row.original.name)
    },
  },
  {
    accessorKey: 'f_name',
    header: sortableHeader('Nazwa żeńska'),
    enableSorting: true,
    cell: ({ row }) => {
      return h('div', { class: 'text-left font-normal text-muted-foreground' }, row.original.f_name)
    },
  },
  {
    accessorKey: 'm_name',
    header: sortableHeader('Nazwa męska'),
    enableSorting: true,
    cell: ({ row }) => {
      return h('div', { class: 'text-left font-normal text-muted-foreground' }, row.original.m_name)
    },
  },
  {
    accessorKey: 'action',
    header: () => h('div', { class: 'flex item-center text-center text-foreground' }),
    cell: ({ row }) => h(JobPositionColumnAction, { uuid: row.original.uuid }),
  },
]
