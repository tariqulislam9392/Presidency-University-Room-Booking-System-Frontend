import apiClient, { AUTH_TOKEN_KEY } from '../../lib/apiClient.js'

export async function registerUser(data) {
  const response = await apiClient.post('/auth/register', data)
  return response.data
}

export async function loginUser(email, password) {
  const formData = new URLSearchParams({
    username: email,
    password,
  })

  const response = await apiClient.post('/auth/login', formData, {
    headers: {
      'Content-Type': 'application/x-www-form-urlencoded',
    },
  })

  sessionStorage.setItem(AUTH_TOKEN_KEY, response.data.access_token)
  return response.data
}

export async function getCurrentUser() {
  const response = await apiClient.get('/auth/me')
  return response.data
}

export async function updateProfile(data) {
  const response = await apiClient.patch('/auth/me', data)
  return response.data
}

export async function uploadProfileImage(file) {
  const formData = new FormData()
  formData.append('file', file)

  const response = await apiClient.post('/auth/me/profile-image', formData)
  return response.data
}

export async function deleteProfileImage() {
  const response = await apiClient.delete('/auth/me/profile-image')
  return response.data
}

export async function changePassword(data) {
  const response = await apiClient.patch('/auth/me/password', data)
  return response.data
}
