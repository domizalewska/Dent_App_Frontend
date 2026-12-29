export const InvoicesEndpoints = {
  BASE: '/invoice',
  DETAILS: (uuid: string) => `/invoice/${uuid}`,
  OPTIONS: '/invoice/options',
  VISIT_DRAFT: (calendarUuid: string) => `/invoice/visit-draft/${calendarUuid}`,
  ISSUE: (uuid: string) => `/invoice/${uuid}/issue`,
  PAID: (uuid: string) => `/invoice/${uuid}/paid`,
  KSEF: (uuid: string) => `/invoice/${uuid}/ksef`,
  KSEF_STATUS: (uuid: string) => `/invoice/${uuid}/ksef-status`,
  UPO: (uuid: string) => `/invoice/${uuid}/upo`,
  PDF: (uuid: string) => `/invoice/${uuid}/pdf`,
}
