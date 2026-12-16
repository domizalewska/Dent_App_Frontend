export const TreatmentsEndpoints = {
  BASE: '/dental-examination',
  LIST_SELECT: '/dental-examination/selectlist',
  DETAILS: (uuid: string) => `/dental-examination/${uuid}`,
  HISTORY: (uuid: string) => `/dental-examination/${uuid}/history`,
  EXPORT: '/dental-examination/export',
}
