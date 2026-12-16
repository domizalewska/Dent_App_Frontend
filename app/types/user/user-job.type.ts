export enum ContractType {
  EMPLOYMENT = 'EMPLOYMENT',
  MANDATE = 'MANDATE',
  B2B = 'B2B',
}

export const CONTRACT_TYPE_LABELS: Record<ContractType, string> = {
  [ContractType.EMPLOYMENT]: 'Umowa o pracę',
  [ContractType.MANDATE]: 'Umowa zlecenie',
  [ContractType.B2B]: 'Kontrakt B2B',
}

export interface UserJob {
  uuid: string
  user_uuid: string
  contract_type: ContractType
  is_medical: boolean
  working_time: number | null
  starts_at: string
  ends_at: string | null
  notes: string | null
  created_at?: string
  updated_at?: string
}

export type UserJobPayload = Omit<UserJob, 'uuid' | 'user_uuid' | 'created_at' | 'updated_at'>
