export enum HistoryEventType {
  CREATE = 'CREATE',
  UPDATE = 'UPDATE',
  DELETE = 'DELETE',
}

export type HistoryEntry = {
  uuid: string
  auditable_type: string
  auditable_id: string
  user_uuid: string | null
  user?: { uuid: string; first_name: string; last_name: string } | null
  type: HistoryEventType
  change_from: Record<string, unknown> | null
  change_to: Record<string, unknown> | null
  created_at: string
}
