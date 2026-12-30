import { requiredPagePermission } from '~/utils/pagePermissions'

export default defineNuxtRouteMiddleware((to) => {
  const { user } = useAuth()
  if (!user.value) return

  const permission = requiredPagePermission(to.path)
  if (permission && !usePermissions().can(permission)) {
    return navigateTo('/dashboard')
  }
})
