export const RoomsEndpoints = {
  BASE: '/room',
  LIST_SELECT: '/room/selectlist',
  DETAILS: (uuid: string) => `/room/${uuid}`,
}
