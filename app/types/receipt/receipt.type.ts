import type { Medicine, Patient, User } from '~/types'

export enum ReceiptStatus {
  DRAFT = 'DRAFT',
  ISSUED = 'ISSUED',
  REALIZED = 'REALIZED',
  CANCELLED = 'CANCELLED',
  EXPIRED = 'EXPIRED',
}

export type ReceiptMedicine = Medicine & {
  quantity: number
  dosage: string
}

export type Receipt = {
  uuid: string
  name: string | null
  code: string | null
  status: ReceiptStatus
  patient_uuid: string
  doctor_uuid: string
  external_reference: string | null
  created_at: string
  updated_at: string
  patient?: Patient
  doctor?: User
  medicines?: ReceiptMedicine[]
}

export type ReceiptMedicinePayload = {
  medicine_uuid: string
  quantity: number
  dosage: string
}

export type ReceiptPayload = {
  name?: string | null
  status: ReceiptStatus
  patient_uuid: string
  doctor_uuid: string
  medicines: ReceiptMedicinePayload[]
}
