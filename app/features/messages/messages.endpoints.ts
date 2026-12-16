export const MessagesEndpoints = {
  BASE: '/message',
  UNREAD_COUNT: '/message/unread-count',
  CONVERSATIONS: '/message/conversations',
  CONVERSATION: (userUuid: string) => `/message/conversation/${userUuid}`,
  CONVERSATION_READ: (userUuid: string) => `/message/conversation/${userUuid}/read`,
  DETAILS: (uuid: string) => `/message/${uuid}`,
  FILES: (messageUuid: string) => `/message/${messageUuid}/file`,
  FILE_DETAILS: (messageUuid: string, fileUuid: string) =>
    `/message/${messageUuid}/file/${fileUuid}`,
  FILE_DOWNLOAD: (messageUuid: string, fileUuid: string) =>
    `/message/${messageUuid}/file-download/${fileUuid}`,
}

export const MessageGroupsEndpoints = {
  BASE: '/message-group',
  DETAILS: (uuid: string) => `/message-group/${uuid}`,
  MESSAGES: (uuid: string) => `/message-group/${uuid}/messages`,
  READ: (uuid: string) => `/message-group/${uuid}/read`,
  ADD_USER: (groupUuid: string, userUuid: string) =>
    `/message-group/${groupUuid}/users/${userUuid}`,
  REMOVE_USER: (groupUuid: string, userUuid: string) =>
    `/message-group/${groupUuid}/users/${userUuid}`,
}
