export const EmployeeScheduleEndpoints = {
  BASE: '/employee-schedule',
  MY: '/employee-schedule/my',
  LIST_SELECT: '/employee-schedule/selectlist',
  DETAILS: (uuid: string) => `/employee-schedule/${uuid}`,
  USERS: (uuid: string) => `/employee-schedule/${uuid}/users`,
  HISTORY: (uuid: string) => `/employee-schedule/${uuid}/history`,
}

export const EMPLOYEE_SCHEDULE_FILTER_PREFIX = 'employeeSchedule'

export const employeeScheduleKey = 'employee-schedule'
export const myEmployeeScheduleKey = 'employee-schedule-my'
