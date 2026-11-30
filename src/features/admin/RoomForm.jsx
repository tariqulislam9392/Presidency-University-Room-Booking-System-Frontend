import { useRef, useState } from 'react'
import { LoaderCircle, X } from 'lucide-react'
import { createRoom, updateRoom } from '../rooms/roomService.js'
import useModalAccessibility from '../../hooks/useModalAccessibility.js'

const roomTypes = ['classroom', 'lab', 'seminar']

function getErrorMessage(error) {
  const detail = error.response?.data?.detail

  if (typeof detail === 'string') {
    return detail
  }

  if (Array.isArray(detail)) {
    const messages = detail.map((item) => item.msg).filter(Boolean)
    if (messages.length > 0) {
      return messages.join(' ')
    }
  }

  return error.message || 'The room could not be saved. Please try again.'
}

function RoomForm({ room, onCancel, onSuccess, fallbackFocusRef }) {
  const isEditing = Boolean(room)
  const submitInFlight = useRef(false)
  const dialogRef = useRef(null)
  const [name, setName] = useState(room?.name ?? '')
  const [roomNumber, setRoomNumber] = useState(room?.room_number ?? '')
  const [roomType, setRoomType] = useState(room?.room_type ?? '')
  const [capacity, setCapacity] = useState(
    room ? String(room.capacity) : '',
  )
  const [location, setLocation] = useState(room?.location ?? '')
  const [description, setDescription] = useState(room?.description ?? '')
  const [isAvailable, setIsAvailable] = useState(
    room?.is_available ?? true,
  )
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useModalAccessibility({
    dialogRef,
    fallbackFocusRef,
    isOpen: true,
    onDismiss: () => {
      if (!submitInFlight.current) {
        onCancel()
      }
    },
  })

  async function handleSubmit(event) {
    event.preventDefault()

    if (submitInFlight.current) {
      return
    }

    const normalizedName = name.trim()
    const normalizedRoomNumber = roomNumber.trim()
    const normalizedLocation = location.trim()
    const normalizedDescription = description.trim()
    const numericCapacity = Number(capacity)

    if (normalizedName.length < 2 || normalizedName.length > 100) {
      setErrorMessage('Name must be between 2 and 100 characters.')
      return
    }

    if (normalizedRoomNumber.length < 1 || normalizedRoomNumber.length > 30) {
      setErrorMessage('Room number must be between 1 and 30 characters.')
      return
    }

    if (!roomTypes.includes(roomType)) {
      setErrorMessage('Choose a valid room type.')
      return
    }

    if (
      !Number.isInteger(numericCapacity) ||
      numericCapacity < 1 ||
      numericCapacity > 1000
    ) {
      setErrorMessage('Capacity must be a whole number between 1 and 1000.')
      return
    }

    if (normalizedLocation.length < 2 || normalizedLocation.length > 150) {
      setErrorMessage('Location must be between 2 and 150 characters.')
      return
    }

    if (normalizedDescription.length > 500) {
      setErrorMessage('Description cannot exceed 500 characters.')
      return
    }

    const roomData = {
      name: normalizedName,
      room_number: normalizedRoomNumber,
      room_type: roomType,
      capacity: numericCapacity,
      location: normalizedLocation,
      description: normalizedDescription || null,
    }

    if (isEditing) {
      roomData.is_available = isAvailable
    }

    submitInFlight.current = true
    setIsSubmitting(true)
    setErrorMessage('')

    try {
      if (isEditing) {
        await updateRoom(room.id, roomData)
      } else {
        await createRoom(roomData)
      }
      await onSuccess(isEditing)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      submitInFlight.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-5">
      <section
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="room-form-title"
        tabIndex={-1}
        className="max-h-[95vh] w-full max-w-2xl overflow-y-auto rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
      >
        <header className="sticky top-0 z-10 flex items-start justify-between gap-4 border-b border-slate-100 bg-white px-5 py-4 sm:px-6">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
              Room management
            </p>
            <h2
              id="room-form-title"
              data-dialog-initial-focus
              tabIndex={-1}
              className="mt-1 text-xl font-semibold text-slate-950"
            >
              {isEditing ? 'Edit room' : 'Create room'}
            </h2>
          </div>
          <button
            type="button"
            aria-label="Close room form"
            onClick={onCancel}
            disabled={isSubmitting}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <X size={18} />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="space-y-5 px-5 py-5 sm:px-6">
          {errorMessage && (
            <div
              role="alert"
              className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
            >
              {errorMessage}
            </div>
          )}

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="room-name"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Name
              </label>
              <input
                id="room-name"
                name="name"
                type="text"
                required
                minLength={2}
                maxLength={100}
                value={name}
                onChange={(event) => {
                  setName(event.target.value)
                  setErrorMessage('')
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
            <div>
              <label
                htmlFor="room-number"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Room number
              </label>
              <input
                id="room-number"
                name="room_number"
                type="text"
                required
                minLength={1}
                maxLength={30}
                value={roomNumber}
                onChange={(event) => {
                  setRoomNumber(event.target.value)
                  setErrorMessage('')
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
            <div>
              <label
                htmlFor="room-type"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Room type
              </label>
              <select
                id="room-type"
                name="room_type"
                required
                value={roomType}
                onChange={(event) => {
                  setRoomType(event.target.value)
                  setErrorMessage('')
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm capitalize outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              >
                <option value="" disabled>
                  Select a room type
                </option>
                {roomTypes.map((type) => (
                  <option key={type} value={type}>
                    {type}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="room-capacity"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Capacity
              </label>
              <input
                id="room-capacity"
                name="capacity"
                type="number"
                required
                min={1}
                max={1000}
                step={1}
                value={capacity}
                onChange={(event) => {
                  setCapacity(event.target.value)
                  setErrorMessage('')
                }}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="room-location"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Location
            </label>
            <input
              id="room-location"
              name="location"
              type="text"
              required
              minLength={2}
              maxLength={150}
              value={location}
              onChange={(event) => {
                setLocation(event.target.value)
                setErrorMessage('')
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between gap-3">
              <label
                htmlFor="room-description"
                className="block text-sm font-medium text-slate-700"
              >
                Description
              </label>
              <span className="text-xs text-slate-400">
                {description.length}/500
              </span>
            </div>
            <textarea
              id="room-description"
              name="description"
              rows={3}
              maxLength={500}
              value={description}
              onChange={(event) => {
                setDescription(event.target.value)
                setErrorMessage('')
              }}
              className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm leading-5 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
          </div>

          {isEditing ? (
            <label className="flex cursor-pointer items-start gap-3 rounded-xl border border-slate-200 p-4">
              <input
                name="is_available"
                type="checkbox"
                checked={isAvailable}
                onChange={(event) => setIsAvailable(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-slate-300 text-blue-800 focus:ring-blue-500"
              />
              <span>
                <span className="block text-sm font-semibold text-slate-800">
                  Room is available
                </span>
                <span className="mt-1 block text-xs leading-5 text-slate-500">
                  Unavailable rooms cannot be requested by users.
                </span>
              </span>
            </label>
          ) : (
            <p className="rounded-xl bg-blue-50 px-4 py-3 text-sm leading-5 text-blue-900">
              New rooms are created using the backend default availability.
              You can change availability when editing the room.
            </p>
          )}

          <footer className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={onCancel}
              disabled={isSubmitting}
              className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15 disabled:cursor-not-allowed disabled:opacity-60"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {isSubmitting && (
                <LoaderCircle size={17} className="animate-spin" />
              )}
              {isSubmitting
                ? 'Saving...'
                : isEditing
                  ? 'Save room'
                  : 'Create room'}
            </button>
          </footer>
        </form>
      </section>
    </div>
  )
}

export default RoomForm
