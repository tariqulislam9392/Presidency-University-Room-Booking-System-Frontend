import { useEffect, useMemo, useState } from 'react'
import {
  Ban,
  Building2,
  CalendarCheck2,
  CircleCheck,
  CircleX,
  Clock3,
  LoaderCircle,
  RotateCw,
} from 'lucide-react'
import { getAdminBookings } from '../bookings/bookingService.js'
import { getRooms } from '../rooms/roomService.js'

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const statusStyles = {
  pending: 'bg-amber-50 text-amber-800',
  approved: 'bg-emerald-50 text-emerald-800',
  rejected: 'bg-rose-50 text-rose-800',
  cancelled: 'bg-slate-100 text-slate-700',
}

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

  return error.message || 'The dashboard data could not be loaded.'
}

function formatDateTime(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : dateTimeFormatter.format(date)
}

function MetricCard({ label, value, icon: Icon, tone, detail }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-800',
    amber: 'bg-amber-50 text-amber-800',
    green: 'bg-emerald-50 text-emerald-800',
    rose: 'bg-rose-50 text-rose-800',
    slate: 'bg-slate-100 text-slate-700',
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            {value}
          </p>
          {detail && (
            <p className="mt-2 text-xs leading-5 text-slate-500">{detail}</p>
          )}
        </div>
        <span
          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${tones[tone]}`}
        >
          <Icon size={21} />
        </span>
      </div>
    </article>
  )
}

function BookingStatus({ status }) {
  const normalizedStatus = status?.toLowerCase() ?? ''
  const label = normalizedStatus
    ? normalizedStatus.charAt(0).toUpperCase() + normalizedStatus.slice(1)
    : 'Unknown'
  const className =
    statusStyles[normalizedStatus] ?? 'bg-slate-100 text-slate-700'

  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-2.5 py-1 text-xs font-semibold ${className}`}
    >
      {label}
    </span>
  )
}

function RecentBookings({ bookings }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-1 border-b border-slate-100 px-5 py-5 sm:px-6">
        <h3 className="text-base font-semibold text-slate-900">
          Recent bookings
        </h3>
        <p className="text-sm text-slate-500">
          Latest booking requests across the university
        </p>
      </div>

      {bookings.length === 0 ? (
        <div className="px-5 py-12 text-center sm:px-6">
          <CalendarCheck2
            size={27}
            className="mx-auto text-slate-400"
            aria-hidden="true"
          />
          <h4 className="mt-3 text-sm font-semibold text-slate-800">
            No bookings yet
          </h4>
          <p className="mt-1 text-sm text-slate-500">
            Booking activity will appear here when requests are submitted.
          </p>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full min-w-[790px] text-left">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50/80 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th scope="col" className="px-5 py-3.5 sm:px-6">
                  Booking
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Room
                </th>
                <th scope="col" className="px-4 py-3.5">
                  User
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Time
                </th>
                <th scope="col" className="px-4 py-3.5">
                  Purpose
                </th>
                <th scope="col" className="px-5 py-3.5 sm:px-6">
                  Status
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookings.map((booking) => (
                <tr key={booking.id} className="align-top">
                  <td className="whitespace-nowrap px-5 py-4 text-sm font-semibold text-slate-800 sm:px-6">
                    #{booking.id}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">
                    {booking.room_id}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">
                    {booking.user_id}
                  </td>
                  <td className="whitespace-nowrap px-4 py-4 text-xs leading-5 text-slate-600">
                    <span className="block">
                      {formatDateTime(booking.start_time)}
                    </span>
                    <span className="block text-slate-400">
                      to {formatDateTime(booking.end_time)}
                    </span>
                  </td>
                  <td
                    className="max-w-56 truncate px-4 py-4 text-sm text-slate-600"
                    title={booking.purpose}
                  >
                    {booking.purpose}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 sm:px-6">
                    <BookingStatus status={booking.status} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  )
}

function AdminDashboardHome() {
  const [bookings, setBookings] = useState([])
  const [rooms, setRooms] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isCurrent = true

    async function loadDashboardData() {
      setIsLoading(true)
      setErrorMessage('')

      try {
        const [bookingResult, roomResult] = await Promise.all([
          getAdminBookings(),
          getRooms(),
        ])

        if (!Array.isArray(bookingResult)) {
          throw new Error('The admin bookings response was not a list.')
        }
        if (!Array.isArray(roomResult)) {
          throw new Error('The rooms response was not a list.')
        }

        if (isCurrent) {
          setBookings(bookingResult)
          setRooms(roomResult)
        }
      } catch (error) {
        if (isCurrent) {
          setErrorMessage(getErrorMessage(error))
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false)
        }
      }
    }

    loadDashboardData()

    return () => {
      isCurrent = false
    }
  }, [reloadKey])

  const bookingCounts = useMemo(() => {
    const countStatus = (status) =>
      bookings.filter(
        (booking) => booking.status?.toLowerCase() === status,
      ).length

    return {
      total: bookings.length,
      pending: countStatus('pending'),
      approved: countStatus('approved'),
      rejected: countStatus('rejected'),
      cancelled: countStatus('cancelled'),
    }
  }, [bookings])

  const recentBookings = useMemo(
    () =>
      [...bookings]
        .sort(
          (first, second) =>
            new Date(second.created_at).getTime() -
            new Date(first.created_at).getTime(),
        )
        .slice(0, 8),
    [bookings],
  )

  return (
    <section>
      <header className="mb-7">
        <p className="text-sm font-medium text-blue-700">
          Presidency University Room Booking
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          Admin dashboard
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          A current overview of rooms and booking activity.
        </p>
      </header>

      {isLoading ? (
        <div
          aria-live="polite"
          className="flex min-h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500"
        >
          <span className="flex items-center gap-3">
            <LoaderCircle size={19} className="animate-spin text-blue-700" />
            Loading admin dashboard...
          </span>
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-200 bg-white p-5 sm:flex-row sm:items-center"
        >
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Dashboard data could not be loaded
            </h3>
            <p className="mt-1 text-sm text-slate-600">{errorMessage}</p>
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
      ) : (
        <>
          <section
            aria-label="University room and booking statistics"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            <MetricCard
              label="Available rooms"
              value={rooms.length}
              icon={Building2}
              tone="blue"
              detail="Rooms currently returned by the public listing"
            />
            <MetricCard
              label="Total bookings"
              value={bookingCounts.total}
              icon={CalendarCheck2}
              tone="blue"
            />
            <MetricCard
              label="Pending bookings"
              value={bookingCounts.pending}
              icon={Clock3}
              tone="amber"
            />
            <MetricCard
              label="Approved bookings"
              value={bookingCounts.approved}
              icon={CircleCheck}
              tone="green"
            />
            <MetricCard
              label="Rejected bookings"
              value={bookingCounts.rejected}
              icon={CircleX}
              tone="rose"
            />
            <MetricCard
              label="Cancelled bookings"
              value={bookingCounts.cancelled}
              icon={Ban}
              tone="slate"
            />
          </section>

          <div className="mt-6">
            <RecentBookings bookings={recentBookings} />
          </div>
        </>
      )}
    </section>
  )
}

export default AdminDashboardHome
