import apiClient from '../../lib/apiClient.js'

export async function getAdminUsers() {
  const response = await apiClient.get('/admin/users')
  return response.data
}

export async function deleteAdminUser(userId) {
  await apiClient.delete(`/admin/users/${userId}`)
}
