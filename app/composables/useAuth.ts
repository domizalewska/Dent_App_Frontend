import type { LoginPayload, User } from '~/types'

const TOKEN_MAX_AGE = 60 * 60 * 24 * 30
const LOGIN_URL: string = '/login'

export function useAuth() {
  const user = useState<User | null>('user', () => null)
  const token = useCookie<string | null>('token', {
    maxAge: TOKEN_MAX_AGE,
    sameSite: 'lax',
    default: () => null,
  })

  if (import.meta.client && !token.value) {
    const legacyToken = localStorage.getItem('token')
    if (legacyToken) {
      token.value = legacyToken
      localStorage.removeItem('token')
      localStorage.removeItem('type')
    }
  }

  const isAuthenticated = computed(() => !!token.value)

  async function loginUser(payload: LoginPayload) {
    const { $api } = useNuxtApp()
    const { token: authToken } = await ($api as typeof $fetch)<{ token: string; type: string }>(
      LOGIN_URL,
      {
        method: 'POST',
        body: payload,
        onResponseError({ response }) {
          if (response.status === 401 || response.status === 404) {
            throw new Error('Nieprawidłowy email lub hasło')
          }
          throw new Error('Wystąpił błąd. Spróbuj ponownie później.')
        },
      },
    )

    token.value = authToken

    await navigateTo('/dashboard')
  }

  async function logoutUser() {
    user.value = null
    token.value = null
    await navigateTo('/login')
  }

  return {
    user,
    token,
    isAuthenticated,
    loginUser,
    logoutUser,
  }
}
