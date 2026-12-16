import { toast } from 'vue-sonner'
import { refreshNuxtData } from 'nuxt/app'
import { UserJobsEndpoints, userJobsKey } from '~/features/user-jobs'
import type { UserJobPayload } from '~/types'
import { toastSuccessStyle, toastErrorStyle } from '~/utils/toast'

export const useUserJobs = (userUuid: string) => {
  const { $api } = useNuxtApp()
  const api = $api as typeof $fetch
  const refresh = () => refreshNuxtData(userJobsKey(userUuid))

  async function addJob(payload: UserJobPayload) {
    return toast.promise(
      api(UserJobsEndpoints.FOR_USER(userUuid), { method: 'POST', body: payload }).then(refresh),
      {
        success: { message: 'Umowa została dodana', style: toastSuccessStyle },
        error: { message: 'Nie udało się dodać umowy', style: toastErrorStyle },
      },
    )
  }

  async function editJob(uuid: string, payload: Partial<UserJobPayload>) {
    return toast.promise(
      api(UserJobsEndpoints.DETAILS(uuid), { method: 'PUT', body: payload }).then(refresh),
      {
        success: { message: 'Zmiany w umowie zostały zapisane', style: toastSuccessStyle },
        error: { message: 'Nie udało się zapisać umowy', style: toastErrorStyle },
      },
    )
  }

  async function deleteJob(uuid: string) {
    return toast.promise(api(UserJobsEndpoints.DETAILS(uuid), { method: 'DELETE' }).then(refresh), {
      success: { message: 'Umowa została usunięta', style: toastSuccessStyle },
      error: { message: 'Nie udało się usunąć umowy', style: toastErrorStyle },
    })
  }

  return { addJob, editJob, deleteJob }
}
