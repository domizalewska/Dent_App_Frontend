import type { Company, Patient } from '~/types'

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
  company_uuid: string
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
  ksef_error: string | null
  ksef_sent_at: string | null
  created_at: string
  items?: InvoiceItem[]
  company?: Company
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
  company_uuid: string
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
