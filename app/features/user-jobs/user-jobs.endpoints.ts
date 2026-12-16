export const UserJobsEndpoints = {
  FOR_USER: (userUuid: string) => `/user/${userUuid}/job`,
  DETAILS: (uuid: string) => `/user-job/${uuid}`,
}
