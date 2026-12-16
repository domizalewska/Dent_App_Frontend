export const JobPositionsEndpoints = {
  BASE: '/job-position',
  LIST_SELECT: '/job-position/selectlist',
  EXPORT: '/job-position/export',
  DETAILS: (uuid: string) => `/job-position/${uuid}`,
  FILES: (uuid: string) => `/job-position/${uuid}/file`,
  FILE_DOWNLOAD: (uuid: string, fileUuid: string) =>
    `/job-position/${uuid}/file-download/${fileUuid}`,
  FILE_DELETE: (uuid: string, fileUuid: string) => `/job-position/${uuid}/file/${fileUuid}`,
  HISTORY: (uuid: string) => `/job-position/${uuid}/history`,
}
