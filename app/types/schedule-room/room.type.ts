export interface RoomType {
  uuid: string
  name: string
}

export interface Room extends RoomType {
  description?: string | null
  is_active: boolean
  created_at?: string
  updated_at?: string
}
