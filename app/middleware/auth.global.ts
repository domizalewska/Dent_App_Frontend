import { useAuth } from '~/composables/useAuth'

const PUBLIC_PAGES = ['/login', '/forgot-password', '/forgot-password/details', '/reset-password']

export default defineNuxtRouteMiddleware((to) => {
  const { isAuthenticated } = useAuth()
  const isPublic = PUBLIC_PAGES.includes(to.path)

  if (!isAuthenticated.value && !isPublic) {
    return navigateTo('/login')
  }

  if (isAuthenticated.value && (to.path === '/' || to.path === '/login')) {
    return navigateTo('/dashboard')
  }
})
