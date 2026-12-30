import { ref } from 'vue'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { User } from '~/types'

const user = ref<Partial<User> | null>(null)
vi.stubGlobal('useAuth', () => ({ user }))

const { usePermissions } = await import('~/composables/usePermissions')

describe('usePermissions', () => {
  beforeEach(() => {
    user.value = null
  })

  it('denies everything before the user is loaded', () => {
    expect(usePermissions().can('invoice.view')).toBe(false)
  })

  it('lets the admin through every permission', () => {
    user.value = { is_admin: true, permissions: [] }
    expect(usePermissions().can('role.edit')).toBe(true)
  })

  it('checks the permission list for everyone else, superuser included', () => {
    user.value = { is_admin: false, is_superuser: true, permissions: ['role.view', 'invoice.edit'] }
    const { can } = usePermissions()
    expect(can('invoice.edit')).toBe(true)
    expect(can('role.view')).toBe(true)
    expect(can('role.edit')).toBe(false)
  })
})
