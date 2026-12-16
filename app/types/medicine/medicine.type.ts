export enum ReimbursementLevel {
  FULL = 'FULL',
  FLAT_RATE = 'FLAT_RATE',
  FREE = 'FREE',
  R = 'R',
  OTHER = 'OTHER',
}

export enum MedicineAvailabilityCategory {
  RP = 'Rp',
  RPZ = 'Rpz',
  RPW = 'Rpw',
  OTC = 'OTC',
  LZ = 'Lz',
  LZRP = 'LzRp',
  LW = 'Lw',
}

export enum MedicineSource {
  MANUAL = 'MANUAL',
  RPL = 'RPL',
}

export type Medicine = {
  uuid: string
  name: string
  common_name: string | null
  strength: string | null
  pharmaceutical_form: string | null
  package_description: string | null
  atc_code: string | null
  availability_category: MedicineAvailabilityCategory | null
  marketing_authorisation_holder: string | null
  description: string | null
  ean_gtin: string | null
  reimbursement_level: ReimbursementLevel | null
  external_reference: string | null
  source: MedicineSource
  is_active: boolean
}
