import apiClient from '../../lib/apiClient.js'

export async function sendChatMessage(payload) {
  const response = await apiClient.post('/chatbot/messages', payload)
  return response.data
}
