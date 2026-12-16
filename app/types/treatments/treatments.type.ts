export type TreatmentMaterial = {
  uuid: string
  name: string
}

export type TreatmentType = {
  uuid: string
  name: string
  description: string
  short_description: string
  price: number
  created_at: string
  materials?: TreatmentMaterial[]
}

export type TreatmentPayload = Omit<TreatmentType, 'uuid' | 'created_at' | 'materials'> & {
  materials: string[]
}
