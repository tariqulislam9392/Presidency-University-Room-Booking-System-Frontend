import apiClient from '../../lib/apiClient.js'

export async function createBooking(data) {
  const response = await apiClient.post('/bookings/', data)
  return response.data
}

export async function getMyBookings() {
  const response = await apiClient.get('/bookings/my')
  return response.data
}

export async function getAdminBookings() {
  const response = await apiClient.get('/bookings/admin')
  return response.data
}

export async function updateBookingStatus(bookingId, data) {
  const response = await apiClient.patch(
    `/bookings/${bookingId}/status`,
    data,
  )
  return response.data
}

export async function cancelBooking(bookingId) {
  const response = await apiClient.patch(`/bookings/${bookingId}/cancel`)
  return response.data
}
