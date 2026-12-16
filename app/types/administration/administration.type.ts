import type { PersonSummary } from '~/types/calendar'

export type NamedRecord = {
  uuid: string
  name: string
  created_at?: string
  updated_at?: string
}

export type Role = NamedRecord

export type UserGroup = NamedRecord

export type Department = NamedRecord & {
  roles?: Role[]
}

export type Permission = {
  uuid: string
  resource: string
  type: string
  name?: string | null
}

export type PermissionGroup = NamedRecord & {
  description: string | null
  permissions?: Permission[]
  users?: PersonSummary[]
}

export type Company = NamedRecord & {
  regon: string
  nip: string
  address: string
  province: string
  district: string
  municipality: string
  business_form: string | null
  type_of_business: string | null
  form_of_ownership: string | null
}

export type Material = NamedRecord & {
  description: string | null
  short_description: string | null
  price: number | null
}
