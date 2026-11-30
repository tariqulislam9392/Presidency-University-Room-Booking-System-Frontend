import apiClient from '../../lib/apiClient.js'

export async function getRooms(filters = {}) {
  const params = {}

  if (filters.room_type) {
    params.room_type = filters.room_type
  }

  if (filters.min_capacity !== '' && filters.min_capacity != null) {
    const minCapacity = Number(filters.min_capacity)

    if (!Number.isInteger(minCapacity) || minCapacity < 1) {
      throw new Error('Minimum capacity must be a positive whole number.')
    }

    params.min_capacity = minCapacity
  }

  const response = await apiClient.get('/rooms/', { params })
  return response.data
}

export async function getAdminRooms() {
  const response = await apiClient.get('/rooms/admin/all')
  return response.data
}

export async function getRoomById(roomId) {
  const response = await apiClient.get(`/rooms/${roomId}`)
  return response.data
}

export async function getRoomBookedTimes(roomId) {
  const response = await apiClient.get(`/rooms/${roomId}/booked-times`)
  return response.data
}

export async function getRoomGallery(roomId) {
  const response = await apiClient.get(`/rooms/${roomId}/gallery`)
  return response.data
}

export async function createRoom(data) {
  const response = await apiClient.post('/rooms/', data)
  return response.data
}

export async function updateRoom(roomId, data) {
  const response = await apiClient.patch(`/rooms/${roomId}`, data)
  return response.data
}

function createImageFormData(file) {
  const formData = new FormData()
  formData.append('file', file)
  return formData
}

export async function uploadRoomCoverImage(roomId, file) {
  const response = await apiClient.post(
    `/rooms/${roomId}/cover-image`,
    createImageFormData(file),
  )
  return response.data
}

export async function uploadRoomGalleryImage(roomId, file) {
  const response = await apiClient.post(
    `/rooms/${roomId}/gallery`,
    createImageFormData(file),
  )
  return response.data
}

export async function deleteRoomGalleryImage(roomId, imageId) {
  const response = await apiClient.delete(
    `/rooms/${roomId}/gallery/${imageId}`,
  )
  return response.data
}
