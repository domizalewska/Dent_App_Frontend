const PAGE_PERMISSIONS: [prefix: string, permission: string][] = [
  ['/announcements', 'announcement.view'],
  ['/users', 'user.view'],
  ['/patients', 'patient.view'],
  ['/schedule-room', 'calendar.view'],
  ['/schedule-doctors', 'calendar.view'],
  ['/schedule', 'own-schedule.view'],
  ['/employee-schedule', 'employee-schedule.view'],
  ['/rooms', 'room.view'],
  ['/prescriptions', 'prescription.view'],
  ['/invoices', 'invoice.view'],
  ['/facility', 'facility.view'],
  ['/job-positions', 'jobPosition.view'],
  ['/statistics', 'statistics.view'],
  ['/treatments', 'dentalExamination.view'],
  ['/materials', 'material.view'],
  ['/medicines', 'medicine.view'],
  ['/departments', 'department.view'],
  ['/roles', 'role.view'],
  ['/permission-groups', 'permission-group.view'],
  ['/permissions', 'permission.view'],
  ['/user-groups', 'user-group.view'],
  ['/companies', 'company.view'],
]

export function requiredPagePermission(path: string): string | null {
  const match = PAGE_PERMISSIONS.find(
    ([prefix]) => path === prefix || path.startsWith(`${prefix}/`),
  )
  return match?.[1] ?? null
}
