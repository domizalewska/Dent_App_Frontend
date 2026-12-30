import type { Patient } from '~/types'

export enum InvoiceStatus {
  DRAFT = 'DRAFT',
  ISSUED = 'ISSUED',
}

export enum KsefStatus {
  NOT_SENT = 'NOT_SENT',
  PENDING = 'PENDING',
  ACCEPTED = 'ACCEPTED',
  REJECTED = 'REJECTED',
}

export enum InvoiceKind {
  VAT = 'VAT',
  CORRECTION = 'KOR',
}

export enum InvoiceClientType {
  COMPANY = 'COMPANY',
  PERSON = 'PERSON',
}

export enum InvoiceBuyerType {
  PATIENT = 'PATIENT',
  COMPANY = 'COMPANY',
}

export type VatRateValue = 'zw' | '5' | '8' | '23'

export type InvoiceOption = {
  value: string
  label: string
}

export type InvoiceOptions = {
  vat_rates: InvoiceOption[]
  vat_exemption_bases: InvoiceOption[]
  payment_methods: InvoiceOption[]
}

export type InvoiceItem = {
  uuid: string
  dental_examination_uuid: string | null
  position: number
  name: string
  quantity: number
  unit_price_gross: number
  vat_rate: VatRateValue
  net: number
  vat: number
  gross: number
}

export type Invoice = {
  uuid: string
  number: string | null
  status: InvoiceStatus
  kind: InvoiceKind
  corrected_invoice_uuid: string | null
  correction_reason: string | null
  client_uuid: string | null
  seller_name: string | null
  seller_nip: string | null
  seller_address: string | null
  calendar_uuid: string | null
  patient_uuid: string | null
  buyer_type: InvoiceBuyerType
  buyer_name: string
  buyer_nip: string | null
  buyer_pesel: string | null
  buyer_address_line1: string
  buyer_address_line2: string | null
  issue_date: string
  sale_date: string
  payment_method: string
  payment_due_date: string | null
  paid_at: string | null
  vat_exemption_basis: string | null
  notes: string | null
  net_total: number
  vat_total: number
  gross_total: number
  ksef_status: KsefStatus
  ksef_number: string | null
  verification_url: string | null
  ksef_error: string | null
  ksef_sent_at: string | null
  created_at: string
  items?: InvoiceItem[]
  correction_base_items?: InvoiceItem[]
  corrected_invoice?: InvoiceSummary | null
  corrections?: InvoiceSummary[]
  client?: InvoiceClient | null
  patient?: Patient | null
}

export type InvoiceItemPayload = {
  dental_examination_uuid?: string | null
  name: string
  quantity: number
  unit_price_gross: number
  vat_rate: VatRateValue
}

export type InvoicePayload = {
  corrected_invoice_uuid?: string | null
  correction_reason?: string | null
  client_uuid?: string | null
  calendar_uuid?: string | null
  patient_uuid?: string | null
  buyer_type: InvoiceBuyerType
  buyer_name: string
  buyer_nip?: string | null
  buyer_pesel?: string | null
  buyer_address_line1: string
  buyer_address_line2?: string | null
  issue_date: string
  sale_date: string
  payment_method: string
  payment_due_date?: string | null
  vat_exemption_basis?: string | null
  notes?: string | null
  items: InvoiceItemPayload[]
}

export type InvoiceSummary = {
  uuid: string
  number: string | null
  kind: InvoiceKind
  status: InvoiceStatus
  issue_date: string
  gross_total: number
  ksef_number: string | null
}

export type InvoiceClient = {
  uuid: string
  type: InvoiceClientType
  name: string
  nip: string | null
  address_line1: string
  address_line2: string | null
  email: string | null
  phone: string | null
  notes: string | null
  created_at: string
}

export type InvoiceClientPayload = Omit<InvoiceClient, 'uuid' | 'created_at'>

export type InvoiceSettings = {
  active: boolean
  nip: string | null
  ksef_token_set: boolean
  ksef_verified_at: string | null
  activated_at: string | null
  activated_by: string | null
  facility_complete: boolean
  demo: boolean
  demo_nip: string | null
  can_manage: boolean
}

export type Facility = {
  name: string | null
  nip: string | null
  regon: string | null
  street: string | null
  postal_code: string | null
  city: string | null
  phone: string | null
  email: string | null
  website: string | null
  description: string | null
  updated_at: string | null
}

export type FacilityPayload = Omit<Facility, 'nip' | 'updated_at'>
