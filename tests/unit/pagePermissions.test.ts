import { describe, expect, it } from 'vitest'
import { requiredPagePermission } from '~/utils/pagePermissions'

describe('requiredPagePermission', () => {
  it('maps module pages and their subpages', () => {
    expect(requiredPagePermission('/invoices')).toBe('invoice.view')
    expect(requiredPagePermission('/patients/123')).toBe('patient.view')
    expect(requiredPagePermission('/statistics/gus')).toBe('statistics.view')
    expect(requiredPagePermission('/facility')).toBe('facility.view')
  })

  it('does not confuse pages sharing a prefix', () => {
    expect(requiredPagePermission('/schedule')).toBe('own-schedule.view')
    expect(requiredPagePermission('/schedule-room')).toBe('calendar.view')
    expect(requiredPagePermission('/permissions')).toBe('permission.view')
    expect(requiredPagePermission('/permission-groups')).toBe('permission-group.view')
  })

  it('leaves pages open to every logged-in user unrestricted', () => {
    expect(requiredPagePermission('/dashboard')).toBeNull()
    expect(requiredPagePermission('/profile')).toBeNull()
    expect(requiredPagePermission('/settings')).toBeNull()
  })
})
