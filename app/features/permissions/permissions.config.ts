export const PermissionGrantEndpoints = {
  GRANTS: (type: PermissionAssignableType, uuid: string) => `/permission-grant/${type}/${uuid}`,
  PERMISSIONS: '/permission/selectlist',
  PERMISSION_GROUPS: '/permission-group/selectlist',
}

export type PermissionAssignableType =
  | 'user'
  | 'role'
  | 'user-group'
  | 'department'
  | 'job-position'

export const PERMISSION_TARGETS: {
  value: PermissionAssignableType
  label: string
  selectList: string
}[] = [
  { value: 'user', label: 'Użytkownik', selectList: '/user/selectlist' },
  { value: 'role', label: 'Rola', selectList: '/role/selectlist' },
  { value: 'user-group', label: 'Grupa użytkowników', selectList: '/user-group/selectlist' },
  { value: 'department', label: 'Dział', selectList: '/department/selectlist' },
  { value: 'job-position', label: 'Stanowisko', selectList: '/job-position/selectlist' },
]

export const PERMISSION_RESOURCE_LABELS: Record<string, string> = {
  announcement: 'Ogłoszenia',
  calendar: 'Wizyty',
  calendarfile: 'Wizyty – pliki',
  company: 'Firmy',
  dentalExamination: 'Usługi',
  dentalexaminationfile: 'Usługi – pliki',
  department: 'Działy',
  jobPosition: 'Stanowiska',
  jobpositionfile: 'Stanowiska – pliki',
  material: 'Materiały',
  materialfile: 'Materiały – pliki',
  medicine: 'Leki',
  message: 'Wiadomości',
  messagefile: 'Wiadomości – pliki',
  messageGroup: 'Grupy wiadomości',
  notifications: 'Powiadomienia',
  'own-schedule': 'Własny grafik',
  patient: 'Pacjenci',
  patientfile: 'Pacjenci – pliki',
  patientphoto: 'Pacjenci – zdjęcia',
  permission: 'Uprawnienia',
  'permission-group': 'Grupy uprawnień',
  prescription: 'Recepty',
  role: 'Role',
  room: 'Gabinety',
  statistics: 'Statystyki',
  user: 'Pracownicy',
  userfile: 'Pracownicy – pliki',
  'user-group': 'Grupy użytkowników',
  'user-job': 'Umowy pracowników',
}

export type PermissionItem = {
  uuid: string
  resource: string
  type: 'view' | 'edit'
}

export type PermissionGrants = {
  permissions: string[]
  permission_groups: string[]
}
