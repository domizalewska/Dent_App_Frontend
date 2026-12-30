import type { ColumnDef } from '@tanstack/vue-table'
import type { ZodTypeAny } from 'zod'

export type SelectOption = {
  uuid: string
  name?: string
  first_name?: string
  last_name?: string
  resource?: string
  type?: string
  value?: string
  label?: string
}

export type CrudField = {
  name: string
  label: string
  type?: 'text' | 'textarea' | 'number' | 'select' | 'date' | 'time' | 'switch'
  defaultValue?: unknown
  placeholder?: string
  schema: ZodTypeAny
  options?: { value: string; label: string }[]
  span?: 1 | 2
}

export type CrudRelation<T> = {
  name: string
  label: string
  apiUrl: string
  endpoint: (uuid: string) => string
  method?: 'PATCH' | 'POST'
  selected: (record: T) => string[]
  optionLabel?: (option: SelectOption) => string
}

export type CrudEndpoints = {
  BASE: string
  DETAILS: (uuid: string) => string
  EXPORT?: string
  HISTORY?: (uuid: string) => string
}

export type CrudConfig<T> = {
  permission: string
  title: string
  singular: string
  link: string
  key: string
  endpoints: CrudEndpoints
  columns: ColumnDef<T>[]
  fields: CrudField[]
  relations?: CrudRelation<T>[]
  files?: {
    list: (uuid: string) => string
    download: (uuid: string, fileUuid: string) => string
    delete: (uuid: string, fileUuid: string) => string
  }
  initialSort?: string
  refreshKeys?: string[]
}
