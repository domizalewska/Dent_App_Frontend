export const AppointmentsEndpoints = {
  BASE: '/calendar',
  TODAY: '/calendar/today',
  EXPORT: '/calendar/export',
  DETAILS: (uuid: string) => `/calendar/${uuid}`,
  USERS: (uuid: string) => `/calendar/${uuid}/users`,
  HISTORY: (uuid: string) => `/calendar/${uuid}/history`,
  FILES: (uuid: string) => `/calendar/${uuid}/file`,
  FILE_DOWNLOAD: (uuid: string, fileUuid: string) => `/calendar/${uuid}/file-download/${fileUuid}`,
  FILE_DELETE: (uuid: string, fileUuid: string) => `/calendar/${uuid}/file/${fileUuid}`,
}

export const APPOINTMENT_FILTER_PREFIX = 'calendar'
