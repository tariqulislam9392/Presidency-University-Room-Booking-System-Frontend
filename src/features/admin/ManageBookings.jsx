import { useEffect, useMemo, useRef, useState } from 'react'
import {
  CalendarCheck2,
  CheckCircle2,
  Clock3,
  LoaderCircle,
  RotateCw,
  X,
} from 'lucide-react'
import {
  getAdminBookings,
  updateBookingStatus,
} from '../bookings/bookingService.js'
import AdminBookingCard from './AdminBookingCard.jsx'
import useModalAccessibility from '../../hooks/useModalAccessibility.js'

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

  return error.message || fallback
}

function getUpdateErrorMessage(error, status) {
  const message = getErrorMessage(error, 'The booking status could not be updated.')

  if (status === 'approved' && error.response?.status === 409) {
    return `Approval failed: ${message}`
  }

  return `Could not ${status} this booking: ${message}`
}

function ManageBookings() {
  const [bookings, setBookings] = useState([])
  const [statusFilter, setStatusFilter] = useState('pending')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [decision, setDecision] = useState(null)
  const [adminNote, setAdminNote] = useState('')
  const [updateError, setUpdateError] = useState('')
  const [updatingId, setUpdatingId] = useState(null)
  const updateInFlight = useRef(false)
  const decisionDialogRef = useRef(null)
  const pageHeadingRef = useRef(null)

  useEffect(() => {
    let isCurrent = true

    async function loadBookings() {
      setIsLoading(true)
      setLoadError('')

      try {
        const result = await getAdminBookings()
        if (!Array.isArray(result)) {
          throw new Error('The admin bookings response was not a list.')
        }
        if (isCurrent) {
          setBookings(result)
        }
      } catch (error) {
        if (isCurrent) {
          setLoadError(
            getErrorMessage(error, 'Bookings could not be loaded.'),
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

  const filteredBookings = useMemo(() => {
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

  const statusCounts = useMemo(
    () =>
      Object.fromEntries(
        statusOptions.map(({ value }) => [
          value,
          value === 'all'
            ? bookings.length
            : bookings.filter(
                (booking) => booking.status?.toLowerCase() === value,
              ).length,
        ]),
      ),
    [bookings],
  )

  function openDecision(booking, status) {
    if (booking.status?.toLowerCase() !== 'pending') {
      return
    }

    setDecision({ booking, status })
    setAdminNote(booking.admin_note ?? '')
    setUpdateError('')
  }

  function closeDecision() {
    if (updateInFlight.current) {
      return
    }

    setDecision(null)
    setAdminNote('')
    setUpdateError('')
  }

  useModalAccessibility({
    dialogRef: decisionDialogRef,
    fallbackFocusRef: pageHeadingRef,
    isOpen: Boolean(decision),
    onDismiss: closeDecision,
  })

  async function confirmDecision(event) {
    event.preventDefault()

    if (!decision || updateInFlight.current) {
      return
    }

    const normalizedNote = adminNote.trim()
    if (normalizedNote.length > 500) {
      setUpdateError('Admin note cannot exceed 500 characters.')
      return
    }

    updateInFlight.current = true
    setUpdatingId(decision.booking.id)
    setUpdateError('')
    setSuccessMessage('')

    try {
      const updatedBooking = await updateBookingStatus(
        decision.booking.id,
        {
          status: decision.status,
          admin_note: normalizedNote || null,
        },
      )
      setBookings((currentBookings) =>
        currentBookings.map((booking) =>
          booking.id === updatedBooking.id ? updatedBooking : booking,
        ),
      )
      const statusLabel =
        updatedBooking.status.charAt(0).toUpperCase() +
        updatedBooking.status.slice(1)
      setSuccessMessage(
        `Booking #${updatedBooking.id} was ${statusLabel.toLowerCase()}.`,
      )
      setDecision(null)
      setAdminNote('')
      setReloadKey((key) => key + 1)
    } catch (error) {
      setUpdateError(getUpdateErrorMessage(error, decision.status))
    } finally {
      updateInFlight.current = false
      setUpdatingId(null)
    }
  }

  return (
    <section>
      <header className="mb-6">
        <p className="text-sm font-medium text-blue-700">Administration</p>
        <h2
          ref={pageHeadingRef}
          tabIndex={-1}
          className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 focus-visible:outline-offset-2 sm:text-3xl"
        >
          Manage bookings
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Review requests and approve or reject pending bookings. Approval
          availability is checked by the backend.
        </p>
      </header>

      {successMessage && (
        <div
          role="status"
          className="mb-5 flex items-start gap-2.5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          <CheckCircle2 size={17} className="mt-0.5 shrink-0" />
          <span>{successMessage}</span>
        </div>
      )}

      <section
        aria-label="Booking status filters"
        className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-sm font-semibold text-slate-800">
              Booking requests
            </h3>
            <p className="mt-1 text-xs text-slate-500">
              {isLoading && bookings.length === 0
                ? 'Loading pending requests...'
                : `${statusCounts.pending} pending ${
                    statusCounts.pending === 1 ? 'booking' : 'bookings'
                  }`}
            </p>
          </div>
          <label className="flex items-center gap-3 text-sm font-medium text-slate-600">
            <span>Filter by status</span>
            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="min-w-40 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            >
              {statusOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label} ({statusCounts[option.value] ?? 0})
                </option>
              ))}
            </select>
          </label>
        </div>
      </section>

      {loadError && (
        <div
          role="alert"
          className="mb-5 flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-200 bg-white p-5 sm:flex-row sm:items-center"
        >
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Could not load bookings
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
      )}

      {isLoading ? (
        <div
          aria-live="polite"
          className="flex min-h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500"
        >
          <span className="flex items-center gap-3">
            <LoaderCircle size={19} className="animate-spin text-blue-700" />
            Loading bookings...
          </span>
        </div>
      ) : !loadError && filteredBookings.length > 0 ? (
        <div className="grid items-start gap-4 xl:grid-cols-2">
          {filteredBookings.map((booking) => (
            <AdminBookingCard
              key={booking.id}
              booking={booking}
              onDecision={openDecision}
              isUpdating={updatingId === booking.id ? decision?.status : false}
            />
          ))}
        </div>
      ) : !loadError ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center shadow-sm">
          <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-800">
            {bookings.length === 0 ? (
              <CalendarCheck2 size={23} />
            ) : (
              <Clock3 size={23} />
            )}
          </span>
          <h3 className="mt-4 text-base font-semibold text-slate-900">
            {bookings.length === 0
              ? 'No bookings yet'
              : `No ${statusFilter} bookings`}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            {bookings.length === 0
              ? 'Booking activity will appear here when users submit requests.'
              : 'Choose another status filter to see more bookings.'}
          </p>
        </div>
      ) : null}

      {decision && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-5">
          <section
            ref={decisionDialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="booking-decision-title"
            tabIndex={-1}
            className="w-full max-w-lg rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
          >
            <header className="flex items-start justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
                  Confirm decision
                </p>
                <h3
                  id="booking-decision-title"
                  data-dialog-initial-focus
                  tabIndex={-1}
                  className="mt-1 text-lg font-semibold text-slate-950"
                >
                  {decision.status === 'approved' ? 'Approve' : 'Reject'} booking
                  #{decision.booking.id}
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close confirmation"
                onClick={closeDecision}
                disabled={updatingId !== null}
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-500 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <X size={18} />
              </button>
            </header>

            <form onSubmit={confirmDecision} className="space-y-4 p-5 sm:p-6">
              <p className="text-sm leading-6 text-slate-600">
                Confirm that you want to {decision.status} this pending booking.
                The backend only allows pending bookings to be updated.
              </p>

              {updateError && (
                <div
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
                >
                  {updateError}
                </div>
              )}

              <div>
                <div className="mb-2 flex items-center justify-between gap-3">
                  <label
                    htmlFor="admin-booking-note"
                    className="block text-sm font-medium text-slate-700"
                  >
                    Admin note <span className="font-normal text-slate-400">(optional)</span>
                  </label>
                  <span className="text-xs text-slate-400">
                    {adminNote.length}/500
                  </span>
                </div>
                <textarea
                  id="admin-booking-note"
                  name="admin_note"
                  rows={4}
                  maxLength={500}
                  value={adminNote}
                  onChange={(event) => {
                    setAdminNote(event.target.value)
                    setUpdateError('')
                  }}
                  placeholder="Add a note for the booking record"
                  className="w-full resize-y rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm leading-5 text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
                />
              </div>

              <footer className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeDecision}
                  disabled={updatingId !== null}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={updatingId !== null}
                  className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold text-white transition focus-visible:outline-none focus-visible:ring-4 disabled:cursor-not-allowed disabled:opacity-60 ${
                    decision.status === 'approved'
                      ? 'bg-emerald-700 hover:bg-emerald-800 focus-visible:ring-emerald-500/20'
                      : 'bg-rose-700 hover:bg-rose-800 focus-visible:ring-rose-500/20'
                  }`}
                >
                  {updatingId !== null ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Updating...
                    </>
                  ) : decision.status === 'approved' ? (
                    'Confirm approval'
                  ) : (
                    'Confirm rejection'
                  )}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </section>
  )
}

export default ManageBookings
