import { useEffect, useState } from 'react'
import {
  ArrowRight,
  CalendarCheck2,
  CalendarDays,
  CircleCheck,
  Clock3,
  LoaderCircle,
  RotateCw,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import { getMyBookings } from '../bookings/bookingService.js'

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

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

  return 'Your bookings could not be loaded. Please try again.'
}

function MetricCard({ label, value, icon: Icon, tone }) {
  const tones = {
    blue: 'bg-blue-50 text-blue-800',
    amber: 'bg-amber-50 text-amber-700',
    green: 'bg-emerald-50 text-emerald-700',
  }

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <p className="text-sm font-medium text-slate-500">{label}</p>
          <p className="mt-3 text-3xl font-semibold tracking-tight text-slate-950">
            {value}
          </p>
        </div>
        <span
          className={`flex h-11 w-11 items-center justify-center rounded-xl ${tones[tone]}`}
        >
          <Icon size={21} />
        </span>
      </div>
    </article>
  )
}

function BookingStatus({ status }) {
  const normalizedStatus = status.toLowerCase()
  const style =
    normalizedStatus === 'approved'
      ? 'bg-emerald-50 text-emerald-700'
      : normalizedStatus === 'pending'
        ? 'bg-amber-50 text-amber-700'
        : 'bg-slate-100 text-slate-600'

  return (
    <span
      className={`inline-flex w-fit items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ${style}`}
    >
      {status}
    </span>
  )
}

function RecentBooking({ booking }) {
  return (
    <li className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-5">
      <div className="flex min-w-0 items-center gap-3">
        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
          <CalendarDays size={18} />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-slate-800">
            Room {booking.room_id}
          </p>
          <p className="mt-0.5 truncate text-sm text-slate-500">
            {booking.purpose}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pl-[52px] sm:justify-end sm:pl-0">
        <p className="text-xs leading-5 text-slate-500">
          {dateTimeFormatter.format(new Date(booking.start_time))}
          <span className="px-1.5 text-slate-300">to</span>
          {dateTimeFormatter.format(new Date(booking.end_time))}
        </p>
        <BookingStatus status={booking.status} />
      </div>
    </li>
  )
}

function DashboardHome() {
  const { user } = useAuth()
  const [bookings, setBookings] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [reloadKey, setReloadKey] = useState(0)

  useEffect(() => {
    let isCurrent = true

    async function loadBookings() {
      setIsLoading(true)
      setErrorMessage('')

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
          setErrorMessage(getErrorMessage(error))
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

  const pendingCount = bookings.filter(
    (booking) => booking.status.toLowerCase() === 'pending',
  ).length
  const approvedCount = bookings.filter(
    (booking) => booking.status.toLowerCase() === 'approved',
  ).length
  const recentBookings = [...bookings]
    .sort(
      (first, second) =>
        new Date(second.created_at).getTime() -
        new Date(first.created_at).getTime(),
    )
    .slice(0, 5)

  return (
    <>
      <section className="mb-7 flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-700">
            Presidency University Room Booking
          </p>
          <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
            Welcome, {user.full_name}
          </h2>
          <p className="mt-2 text-sm text-slate-500">
            Here is an overview of your room booking activity.
          </p>
        </div>
        <Link
          to="/user/rooms"
          className="inline-flex w-fit items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
        >
          Browse rooms
          <ArrowRight size={17} />
        </Link>
      </section>

      {isLoading ? (
        <div
          aria-live="polite"
          className="flex min-h-48 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500"
        >
          <span className="flex items-center gap-3">
            <LoaderCircle size={19} className="animate-spin text-blue-700" />
            Loading your bookings...
          </span>
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-red-200 bg-white p-5 sm:flex-row sm:items-center"
        >
          <div>
            <h3 className="text-sm font-semibold text-slate-900">
              Could not load your bookings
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
            aria-label="Booking overview"
            className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3"
          >
            <MetricCard
              label="Total bookings"
              value={bookings.length}
              icon={CalendarCheck2}
              tone="blue"
            />
            <MetricCard
              label="Pending bookings"
              value={pendingCount}
              icon={Clock3}
              tone="amber"
            />
            <MetricCard
              label="Approved bookings"
              value={approvedCount}
              icon={CircleCheck}
              tone="green"
            />
          </section>

          <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-center justify-between gap-4">
              <div>
                <h3 className="text-base font-semibold text-slate-900">
                  Recent bookings
                </h3>
                <p className="mt-1 text-sm text-slate-500">
                  Your latest booking requests
                </p>
              </div>
              <Link
                to="/user/bookings"
                className="hidden items-center gap-1.5 text-sm font-semibold text-blue-800 hover:text-blue-950 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 sm:inline-flex"
              >
                View all
                <ArrowRight size={15} />
              </Link>
            </div>

            {recentBookings.length > 0 ? (
              <ul className="divide-y divide-slate-100">
                {recentBookings.map((booking) => (
                  <RecentBooking key={booking.id} booking={booking} />
                ))}
              </ul>
            ) : (
              <div className="rounded-xl bg-slate-50 px-5 py-8 text-center">
                <CalendarDays
                  size={25}
                  className="mx-auto text-slate-400"
                  aria-hidden="true"
                />
                <p className="mt-3 text-sm font-medium text-slate-700">
                  No bookings yet
                </p>
                <p className="mt-1 text-sm text-slate-500">
                  Browse available rooms when you are ready to make a request.
                </p>
                <Link
                  to="/user/rooms"
                  className="mt-4 inline-flex items-center gap-1.5 text-sm font-semibold text-blue-800 hover:text-blue-950"
                >
                  Browse rooms
                  <ArrowRight size={15} />
                </Link>
              </div>
            )}
          </section>
        </>
      )}
    </>
  )
}

export default DashboardHome
