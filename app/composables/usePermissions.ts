export function usePermissions() {
  const { user } = useAuth()

  function can(permission: string): boolean {
    const current = user.value
    if (!current) return false
    if (current.is_admin) return true
    return current.permissions?.includes(permission) ?? false
  }

  return { can }
}
