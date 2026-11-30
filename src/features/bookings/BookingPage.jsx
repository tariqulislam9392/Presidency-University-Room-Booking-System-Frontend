import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  Building2,
  CalendarCheck2,
  CircleCheck,
  LoaderCircle,
  MapPin,
  RotateCw,
  UsersRound,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import { getRoomById } from '../rooms/roomService.js'
import BookingForm from './BookingForm.jsx'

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

  return 'Room information could not be loaded. Please try again.'
}

function BookingPage() {
  const { roomId } = useParams()
  const numericRoomId = Number(roomId)
  const isValidRoomId = Number.isInteger(numericRoomId) && numericRoomId > 0
  const [room, setRoom] = useState(null)
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [retryKey, setRetryKey] = useState(0)
  const [booking, setBooking] = useState(null)
  const [imageFailed, setImageFailed] = useState(false)

  useEffect(() => {
    let isCurrent = true

    async function loadRoom() {
      setIsLoading(true)
      setErrorMessage('')

      if (!isValidRoomId) {
        setErrorMessage('The room identifier is not valid.')
        setIsLoading(false)
        return
      }

      try {
        const result = await getRoomById(numericRoomId)
        if (isCurrent) {
          setRoom(result)
          setImageFailed(false)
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

    loadRoom()

    return () => {
      isCurrent = false
    }
  }, [isValidRoomId, numericRoomId, retryKey])

  if (isLoading || (room && room.id !== numericRoomId)) {
    return (
      <div
        aria-live="polite"
        className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500"
      >
        <span className="flex items-center gap-3">
          <LoaderCircle size={19} className="animate-spin text-blue-700" />
          Loading selected room...
        </span>
      </div>
    )
  }

  if (errorMessage || !room) {
    return (
      <section className="rounded-2xl border border-red-200 bg-white px-6 py-10 text-center">
        <h1 className="text-lg font-semibold text-slate-900">
          Booking page unavailable
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          {errorMessage || 'The selected room could not be found.'}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setRetryKey((key) => key + 1)}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
          >
            <RotateCw size={16} />
            Try again
          </button>
          <Link
            to="/user/rooms"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft size={16} />
            Back to rooms
          </Link>
        </div>
      </section>
    )
  }

  if (booking) {
    return (
      <section className="mx-auto max-w-2xl rounded-2xl border border-emerald-200 bg-white p-6 shadow-sm sm:p-9">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-700">
          <CircleCheck size={29} />
        </span>
        <p className="mt-6 text-xs font-bold uppercase tracking-[0.16em] text-emerald-700">
          Request submitted
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
          Your booking request is in
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-600">
          Your request for {room.name} has been received.
        </p>

        <dl className="mt-6 grid gap-4 rounded-xl bg-slate-50 p-4 sm:grid-cols-2">
          <div>
            <dt className="text-xs font-medium text-slate-500">Booking ID</dt>
            <dd className="mt-1 text-sm font-semibold text-slate-800">
              {booking.id}
            </dd>
          </div>
          <div>
            <dt className="text-xs font-medium text-slate-500">Status</dt>
            <dd className="mt-1 text-sm font-semibold capitalize text-slate-800">
              {booking.status}
            </dd>
          </div>
          <div className="sm:col-span-2">
            <dt className="text-xs font-medium text-slate-500">Requested time</dt>
            <dd className="mt-1 text-sm leading-6 text-slate-800">
              {dateTimeFormatter.format(new Date(booking.start_time))}
              <span className="px-1.5 text-slate-400">to</span>
              {dateTimeFormatter.format(new Date(booking.end_time))}
            </dd>
          </div>
        </dl>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <Link
            to="/user/bookings"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
          >
            <CalendarCheck2 size={17} />
            My bookings
          </Link>
          <Link
            to={`/user/rooms/${room.id}`}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15"
          >
            <ArrowLeft size={16} />
            Back to room
          </Link>
        </div>
      </section>
    )
  }

  if (!room.is_available) {
    return (
      <section className="mx-auto max-w-2xl rounded-2xl border border-slate-200 bg-white px-6 py-10 text-center shadow-sm sm:px-8">
        <span className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <Building2 size={24} />
        </span>
        <h1 className="mt-4 text-xl font-semibold text-slate-900">
          Room currently unavailable
        </h1>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          {room.name} cannot accept booking requests at this time.
        </p>
        <Link
          to={`/user/rooms/${room.id}`}
          className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15"
        >
          <ArrowLeft size={16} />
          Back to room details
        </Link>
      </section>
    )
  }

  return (
    <section className="mx-auto max-w-5xl">
      <Link
        to={`/user/rooms/${room.id}`}
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-800 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <ArrowLeft size={17} />
        Back to room details
      </Link>

      <div className="mb-6">
        <p className="text-sm font-medium text-blue-700">
          Presidency University Room Booking
        </p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          Book {room.name}
        </h1>
        <p className="mt-2 text-sm text-slate-500">
          Submit a request for this room.
        </p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[minmax(0,0.8fr)_minmax(0,1.2fr)]">
        <aside className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="relative flex aspect-[16/10] items-center justify-center bg-slate-100">
            {room.cover_image_url && !imageFailed ? (
              <img
                src={room.cover_image_url}
                alt={`${room.name} room`}
                onError={() => setImageFailed(true)}
                className="h-full w-full object-cover"
              />
            ) : (
              <Building2 size={34} className="text-slate-400" />
            )}
          </div>
          <div className="p-5">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              {room.room_type}
            </p>
            <h2 className="mt-1 text-lg font-semibold text-slate-900">
              {room.name}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Room {room.room_number}
            </p>
            {room.description && (
              <p className="mt-4 text-sm leading-6 text-slate-600">
                {room.description}
              </p>
            )}

            <div className="mt-5 space-y-3 border-t border-slate-100 pt-4">
              <p className="flex items-start gap-2.5 text-sm text-slate-600">
                <UsersRound
                  size={17}
                  className="mt-0.5 shrink-0 text-blue-800"
                />
                Capacity {room.capacity}
              </p>
              <p className="flex items-start gap-2.5 text-sm text-slate-600">
                <MapPin size={17} className="mt-0.5 shrink-0 text-blue-800" />
                {room.location}
              </p>
            </div>
          </div>
        </aside>

        <BookingForm roomId={room.id} onSuccess={setBooking} />
      </div>
    </section>
  )
}

export default BookingPage
