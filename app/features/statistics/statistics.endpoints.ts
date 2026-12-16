export const StatisticsEndpoints = {
  USERS: '/statistics/users',
  GUS: '/statistics/gus',
  USER_SUMMARY: (uuid: string) => `/statistics/users/${uuid}/summary`,
  USER_DISTRIBUTION: (uuid: string) => `/statistics/users/${uuid}/distribution`,
  USER_DAILY: (uuid: string) => `/statistics/users/${uuid}/daily`,
  USER_MONTHLY: (uuid: string) => `/statistics/users/${uuid}/monthly`,
  EMPLOYEES_SUMMARY: '/statistics/employees/summary',
  EMPLOYEES_MONTHLY: '/statistics/employees/monthly',
}
