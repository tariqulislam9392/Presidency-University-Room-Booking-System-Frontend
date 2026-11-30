import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CalendarDays,
  CalendarPlus,
  LoaderCircle,
  RotateCw,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { cancelBooking, getMyBookings } from './bookingService.js'
import BookingCard from './BookingCard.jsx'

const statusOptions = [
  { value: 'all', label: 'All statuses' },
  { value: 'pending', label: 'Pending' },
  { value: 'approved', label: 'Approved' },
  { value: 'rejected', label: 'Rejected' },
  { value: 'cancelled', label: 'Cancelled' },
]

function getErrorMessage(error, fallback) {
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

  return fallback
}

function MyBookings() {
  const [bookings, setBookings] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [cancelError, setCancelError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [statusFilter, setStatusFilter] = useState('all')
  const [reloadKey, setReloadKey] = useState(0)
  const [cancellingId, setCancellingId] = useState(null)
  const cancelInFlight = useRef(false)

  useEffect(() => {
    let isCurrent = true

    async function loadBookings() {
      setIsLoading(true)
      setLoadError('')

      try {
        const result = await getMyBookings()
        if (!Array.isArray(result)) {
          throw new Error('The bookings response was not a list.')
        }
        if (isCurrent) {
          setBookings(result)
        }
      } catch (error) {
        if (isCurrent) {
          setLoadError(
            getErrorMessage(error, 'Your bookings could not be loaded.'),
          )
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false)
        }
      }
    }

    loadBookings()

    return () => {
      isCurrent = false
    }
  }, [reloadKey])

  const visibleBookings = useMemo(() => {
    const matchingBookings =
      statusFilter === 'all'
        ? bookings
        : bookings.filter(
            (booking) => booking.status?.toLowerCase() === statusFilter,
          )

    return [...matchingBookings].sort(
      (first, second) =>
        new Date(second.created_at).getTime() -
        new Date(first.created_at).getTime(),
    )
  }, [bookings, statusFilter])

  async function handleCancel(booking) {
    if (cancelInFlight.current) {
      return
    }

    const confirmed = window.confirm(
      `Cancel booking #${booking.id}? This will mark the booking as cancelled.`,
    )

    if (!confirmed) {
      return
    }

    setCancelError('')
    setSuccessMessage('')
    setCancellingId(booking.id)
    cancelInFlight.current = true

    try {
      await cancelBooking(booking.id)
      setSuccessMessage(`Booking #${booking.id} was cancelled.`)
      setReloadKey((key) => key + 1)
    } catch (error) {
      setCancelError(
        getErrorMessage(error, 'The booking could not be cancelled.'),
      )
    } finally {
      cancelInFlight.current = false
      setCancellingId(null)
    }
  }

  return (
    <section>
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-700">
            Presidency University Room Booking
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            My bookings
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Review your room requests, their status, and any notes from the
            administration. Pending and approved bookings can be cancelled.
          </p>
        </div>
        <Link
          to="/user/rooms"
          className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
        >
          <CalendarPlus size={17} />
          Browse rooms
        </Link>
      </header>

      {successMessage && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {successMessage}
        </div>
      )}

      {cancelError && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {cancelError}
        </div>
      )}

      <div className="mb-4 flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-sm font-semibold text-slate-800">
            Your booking requests
          </p>
          <p className="mt-1 text-xs text-slate-500">
            {bookings.length} {bookings.length === 1 ? 'booking' : 'bookings'}
          </p>
        </div>
        <label className="flex items-center gap-3 text-sm font-medium text-slate-600">
          <span>Filter by status</span>
          <select
            value={statusFilter}
            onChange={(event) => setStatusFilter(event.target.value)}
            className="min-w-36 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          >
            {statusOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {option.label}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isLoading ? (
        <div
          aria-live="polite"
          className="flex min-h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500"
        >
          <span className="flex items-center gap-3">
            <LoaderCircle size={19} className="animate-spin text-blue-700" />
            Loading your bookings...
          </span>
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-200 bg-white p-5 sm:flex-row sm:items-center"
        >
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Could not load your bookings
            </h3>
            <p className="mt-1 text-sm text-slate-600">{loadError}</p>
          </div>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15"
          >
            <RotateCw size={16} />
            Try again
          </button>
        </div>
      ) : visibleBookings.length > 0 ? (
        <div className="grid gap-4 xl:grid-cols-2">
          {visibleBookings.map((booking) => (
            <BookingCard
              key={booking.id}
              booking={booking}
              onCancel={handleCancel}
              isCancelling={cancellingId === booking.id}
              cancelDisabled={cancellingId !== null}
            />
          ))}
        </div>
      ) : bookings.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-800">
            <CalendarDays size={23} />
          </span>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            No bookings yet
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            Your room booking requests will appear here after you submit one.
          </p>
          <Link
            to="/user/rooms"
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
          >
            <CalendarPlus size={17} />
            Browse rooms
          </Link>
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm">
          <h3 className="text-base font-semibold text-slate-900">
            No {statusFilter} bookings
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Choose another status filter to see more of your bookings.
          </p>
        </div>
      )}
    </section>
  )
}

export default MyBookings
