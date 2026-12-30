export const InvoicesEndpoints = {
  BASE: '/invoice',
  DETAILS: (uuid: string) => `/invoice/${uuid}`,
  OPTIONS: '/invoice/options',
  VISIT_DRAFT: (calendarUuid: string) => `/invoice/visit-draft/${calendarUuid}`,
  CORRECTION_DRAFT: (uuid: string) => `/invoice/${uuid}/correction-draft`,
  ISSUE: (uuid: string) => `/invoice/${uuid}/issue`,
  PAID: (uuid: string) => `/invoice/${uuid}/paid`,
  KSEF: (uuid: string) => `/invoice/${uuid}/ksef`,
  KSEF_STATUS: (uuid: string) => `/invoice/${uuid}/ksef-status`,
  UPO: (uuid: string) => `/invoice/${uuid}/upo`,
  PDF: (uuid: string) => `/invoice/${uuid}/pdf`,
}

export const InvoiceClientsEndpoints = {
  BASE: '/invoice-client',
  DETAILS: (uuid: string) => `/invoice-client/${uuid}`,
}

export const InvoiceSettingsEndpoints = {
  BASE: '/invoice-settings',
  ACTIVATE: '/invoice-settings/activate',
  KSEF_TOKEN: '/invoice-settings/ksef-token',
}

export const FacilityEndpoints = {
  BASE: '/facility',
}
