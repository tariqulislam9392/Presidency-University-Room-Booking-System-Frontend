import { useRef, useState } from 'react'
import { CalendarPlus, LoaderCircle } from 'lucide-react'
import { createBooking } from './bookingService.js'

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

  return 'Your booking request could not be submitted. Please try again.'
}

function getLocalDateTime(value) {
  const localDate = new Date(value.getTime() - value.getTimezoneOffset() * 60000)
  return localDate.toISOString().slice(0, 16)
}

function BookingForm({ roomId, onSuccess }) {
  const [startTime, setStartTime] = useState('')
  const [endTime, setEndTime] = useState('')
  const [purpose, setPurpose] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const isSubmittingRef = useRef(false)
  const minimumDateTime = getLocalDateTime(new Date())
  const numericRoomId = Number(roomId)

  async function handleSubmit(event) {
    event.preventDefault()

    if (isSubmittingRef.current) {
      return
    }

    setErrorMessage('')

    const startMilliseconds = new Date(startTime).getTime()
    const endMilliseconds = new Date(endTime).getTime()
    const normalizedPurpose = purpose.trim()

    if (!Number.isInteger(numericRoomId) || numericRoomId < 1) {
      setErrorMessage('The selected room is not valid.')
      return
    }

    if (!startTime || !Number.isFinite(startMilliseconds)) {
      setErrorMessage('Choose a valid start date and time.')
      return
    }

    if (startMilliseconds <= Date.now()) {
      setErrorMessage('The start date and time must be in the future.')
      return
    }

    if (!endTime || !Number.isFinite(endMilliseconds)) {
      setErrorMessage('Choose a valid end date and time.')
      return
    }

    if (endMilliseconds <= startMilliseconds) {
      setErrorMessage('The end date and time must be after the start time.')
      return
    }

    if (normalizedPurpose.length < 5 || normalizedPurpose.length > 255) {
      setErrorMessage('Purpose must be between 5 and 255 characters.')
      return
    }

    const requestData = {
      room_id: numericRoomId,
      start_time: new Date(startMilliseconds).toISOString(),
      end_time: new Date(endMilliseconds).toISOString(),
      purpose: normalizedPurpose,
    }

    isSubmittingRef.current = true
    setIsSubmitting(true)

    try {
      const booking = await createBooking(requestData)
      onSuccess(booking)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      isSubmittingRef.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5">
        <h2 className="text-lg font-semibold text-slate-900">
          Booking details
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Choose a future time and tell us what the room will be used for.
        </p>
      </div>

      {errorMessage && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
        >
          {errorMessage}
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label
            htmlFor="booking-start-time"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Start date and time
          </label>
          <input
            id="booking-start-time"
            name="start_time"
            type="datetime-local"
            required
            min={minimumDateTime}
            value={startTime}
            onChange={(event) => {
              setStartTime(event.target.value)
              setErrorMessage('')
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div>
          <label
            htmlFor="booking-end-time"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            End date and time
          </label>
          <input
            id="booking-end-time"
            name="end_time"
            type="datetime-local"
            required
            min={startTime || minimumDateTime}
            value={endTime}
            onChange={(event) => {
              setEndTime(event.target.value)
              setErrorMessage('')
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
      </div>

      <div className="mt-4">
        <div className="mb-2 flex items-center justify-between gap-3">
          <label
            htmlFor="booking-purpose"
            className="block text-sm font-medium text-slate-700"
          >
            Purpose
          </label>
          <span className="text-xs text-slate-400">
            {purpose.trim().length}/255
          </span>
        </div>
        <textarea
          id="booking-purpose"
          name="purpose"
          required
          minLength={5}
          maxLength={255}
          rows={4}
          value={purpose}
          onChange={(event) => {
            setPurpose(event.target.value)
            setErrorMessage('')
          }}
          placeholder="Describe the purpose of your booking"
          className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm leading-5 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
        />
        <p className="mt-2 text-xs text-slate-500">
          Enter between 5 and 255 characters.
        </p>
      </div>

      <button
        type="submit"
        disabled={isSubmitting}
        className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-70"
      >
        {isSubmitting ? (
          <>
            <LoaderCircle size={18} className="animate-spin" />
            Sending request...
          </>
        ) : (
          <>
            <CalendarPlus size={18} />
            Submit booking request
          </>
        )}
      </button>
    </form>
  )
}

export default BookingForm
