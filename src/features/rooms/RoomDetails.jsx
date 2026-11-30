import { useEffect, useState } from 'react'
import {
  ArrowLeft,
  CalendarClock,
  CalendarPlus,
  ImageOff,
  LoaderCircle,
  MapPin,
  RotateCw,
  UsersRound,
} from 'lucide-react'
import { Link, useParams } from 'react-router-dom'
import {
  getRoomBookedTimes,
  getRoomById,
  getRoomGallery,
} from './roomService.js'

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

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

function formatRoomType(roomType) {
  return roomType.charAt(0).toUpperCase() + roomType.slice(1)
}

function RoomDetails() {
  const { roomId } = useParams()
  const numericRoomId = Number(roomId)
  const isValidRoomId = Number.isInteger(numericRoomId) && numericRoomId > 0
  const [room, setRoom] = useState(null)
  const [roomLoading, setRoomLoading] = useState(true)
  const [roomError, setRoomError] = useState('')
  const [roomRetryKey, setRoomRetryKey] = useState(0)
  const [bookedTimes, setBookedTimes] = useState([])
  const [bookedTimesLoading, setBookedTimesLoading] = useState(true)
  const [bookedTimesError, setBookedTimesError] = useState('')
  const [bookedTimesRetryKey, setBookedTimesRetryKey] = useState(0)
  const [galleryImages, setGalleryImages] = useState([])
  const [galleryLoading, setGalleryLoading] = useState(true)
  const [galleryError, setGalleryError] = useState('')
  const [galleryRetryKey, setGalleryRetryKey] = useState(0)
  const [selectedImage, setSelectedImage] = useState('')
  const [failedImages, setFailedImages] = useState({})

  useEffect(() => {
    let isCurrent = true

    async function loadRoom() {
      setRoomError('')
      setRoomLoading(true)

      if (!isValidRoomId) {
        setRoomError('The room identifier is not valid.')
        setRoomLoading(false)
        return
      }

      try {
        const result = await getRoomById(numericRoomId)
        if (isCurrent) {
          setRoom(result)
          setSelectedImage('')
          setFailedImages({})
        }
      } catch (error) {
        if (isCurrent) {
          setRoomError(getErrorMessage(error, 'Room details could not be loaded.'))
        }
      } finally {
        if (isCurrent) {
          setRoomLoading(false)
        }
      }
    }

    loadRoom()

    return () => {
      isCurrent = false
    }
  }, [isValidRoomId, numericRoomId, roomRetryKey])

  useEffect(() => {
    let isCurrent = true

    async function loadBookedTimes() {
      setBookedTimesError('')
      setBookedTimesLoading(true)

      if (!isValidRoomId) {
        setBookedTimesError('The room identifier is not valid.')
        setBookedTimesLoading(false)
        return
      }

      try {
        const result = await getRoomBookedTimes(numericRoomId)
        if (!result || !Array.isArray(result.booked_times)) {
          throw new Error('The booked-times response is missing its list.')
        }
        if (isCurrent) {
          setBookedTimes(result.booked_times)
        }
      } catch (error) {
        if (isCurrent) {
          setBookedTimesError(
            getErrorMessage(error, 'Booked times could not be loaded.'),
          )
        }
      } finally {
        if (isCurrent) {
          setBookedTimesLoading(false)
        }
      }
    }

    loadBookedTimes()

    return () => {
      isCurrent = false
    }
  }, [bookedTimesRetryKey, isValidRoomId, numericRoomId])

  useEffect(() => {
    let isCurrent = true

    async function loadGallery() {
      setGalleryError('')
      setGalleryLoading(true)

      if (!isValidRoomId) {
        setGalleryError('The room identifier is not valid.')
        setGalleryLoading(false)
        return
      }

      try {
        const result = await getRoomGallery(numericRoomId)
        if (!result || !Array.isArray(result.images)) {
          throw new Error('The gallery response is missing its image list.')
        }
        if (
          result.images.some(
            (image) => !image || typeof image.image_url !== 'string',
          )
        ) {
          throw new Error('The gallery response contains an invalid image.')
        }
        if (isCurrent) {
          setGalleryImages(result.images)
        }
      } catch (error) {
        if (isCurrent) {
          setGalleryError(
            getErrorMessage(error, 'Room gallery could not be loaded.'),
          )
        }
      } finally {
        if (isCurrent) {
          setGalleryLoading(false)
        }
      }
    }

    loadGallery()

    return () => {
      isCurrent = false
    }
  }, [galleryRetryKey, isValidRoomId, numericRoomId])

  if (roomLoading || (room && room.id !== numericRoomId)) {
    return (
      <div
        aria-live="polite"
        className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500"
      >
        <span className="flex items-center gap-3">
          <LoaderCircle size={19} className="animate-spin text-blue-700" />
          Loading room details...
        </span>
      </div>
    )
  }

  if (roomError || !room) {
    return (
      <section className="rounded-2xl border border-red-200 bg-white px-6 py-10 text-center">
        <h2 className="text-lg font-semibold text-slate-900">
          Room details unavailable
        </h2>
        <p className="mt-2 text-sm text-slate-500">
          {roomError || 'The requested room was not found.'}
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => setRoomRetryKey((key) => key + 1)}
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

  const roomTypeLabel = formatRoomType(room.room_type)
  const displayImages = [
    ...(room.cover_image_url
      ? [
          {
            key: 'cover',
            url: room.cover_image_url,
            alt: `${room.name} cover`,
          },
        ]
      : []),
    ...galleryImages.map((image, index) => ({
      key: image.id ?? `gallery-${index}`,
      url: image.image_url,
      alt: `${room.name} gallery image ${index + 1}`,
    })),
  ]
  const availableImages = displayImages.filter(
    (image) => !failedImages[image.url],
  )
  const mainImage = availableImages.some((image) => image.url === selectedImage)
    ? selectedImage
    : availableImages[0]?.url

  return (
    <section>
      <Link
        to="/user/rooms"
        className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-slate-600 transition hover:text-blue-800 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
      >
        <ArrowLeft size={17} />
        Back to rooms
      </Link>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1.35fr)_minmax(320px,0.8fr)]">
        <div className="space-y-6">
          <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
            <div className="relative aspect-[16/9] bg-slate-100">
              {mainImage ? (
                <img
                  src={mainImage}
                  alt={room.name}
                  onError={() =>
                    setFailedImages((images) => ({
                      ...images,
                      [mainImage]: true,
                    }))
                  }
                  className="h-full w-full object-cover"
                />
              ) : (
                <div className="flex h-full flex-col items-center justify-center gap-2 text-slate-400">
                  <ImageOff size={32} strokeWidth={1.6} />
                  <span className="text-sm font-medium">
                    No room image available
                  </span>
                </div>
              )}
              <span
                className={`absolute left-4 top-4 rounded-full px-3 py-1.5 text-xs font-semibold ${
                  room.is_available
                    ? 'bg-white/95 text-emerald-700'
                    : 'bg-slate-900/80 text-white'
                }`}
              >
                {room.is_available ? 'Available' : 'Unavailable'}
              </span>
            </div>

            {galleryLoading ? (
              <div
                aria-live="polite"
                className="flex items-center gap-2 border-t border-slate-100 px-5 py-4 text-xs text-slate-500"
              >
                <LoaderCircle
                  size={15}
                  className="animate-spin text-blue-700"
                />
                Loading image gallery...
              </div>
            ) : galleryError ? (
              <div
                role="alert"
                className="flex flex-col gap-2 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <p className="text-xs text-slate-500">{galleryError}</p>
                <button
                  type="button"
                  onClick={() => setGalleryRetryKey((key) => key + 1)}
                  className="inline-flex w-fit items-center gap-1.5 text-xs font-semibold text-blue-800 hover:text-blue-950"
                >
                  <RotateCw size={13} />
                  Retry gallery
                </button>
              </div>
            ) : availableImages.length > 0 ? (
              <div className="border-t border-slate-100 p-4">
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Room images
                </h2>
                <div className="flex gap-3 overflow-x-auto pb-1">
                  {availableImages.map((image) => (
                    <button
                      key={image.key}
                      type="button"
                      onClick={() => setSelectedImage(image.url)}
                      aria-label={`View ${image.alt}`}
                      aria-pressed={mainImage === image.url}
                      className={`h-16 w-24 shrink-0 overflow-hidden rounded-lg border-2 outline-none transition focus-visible:ring-2 focus-visible:ring-blue-500 ${
                        mainImage === image.url
                          ? 'border-blue-600'
                          : 'border-transparent'
                      }`}
                    >
                      <img
                        src={image.url}
                        alt={image.alt}
                        loading="lazy"
                        onError={() =>
                          setFailedImages((images) => ({
                            ...images,
                            [image.url]: true,
                          }))
                        }
                        className="h-full w-full object-cover"
                      />
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <p className="border-t border-slate-100 px-5 py-4 text-xs text-slate-500">
                {displayImages.length > 0
                  ? 'Room images could not be loaded.'
                  : 'No additional gallery images are available.'}
              </p>
            )}
          </section>

          <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-center gap-2">
              <CalendarClock size={19} className="text-blue-800" />
              <h2 className="text-base font-semibold text-slate-900">
                Booked times
              </h2>
            </div>
            <p className="mt-1 text-sm text-slate-500">
              Times currently listed for this room.
            </p>

            {bookedTimesLoading ? (
              <div
                aria-live="polite"
                className="mt-5 flex items-center gap-2 text-sm text-slate-500"
              >
                <LoaderCircle
                  size={16}
                  className="animate-spin text-blue-700"
                />
                Loading booked times...
              </div>
            ) : bookedTimesError ? (
              <div role="alert" className="mt-4 rounded-xl bg-red-50 p-4">
                <p className="text-sm text-red-700">{bookedTimesError}</p>
                <button
                  type="button"
                  onClick={() =>
                    setBookedTimesRetryKey((key) => key + 1)
                  }
                  className="mt-3 inline-flex items-center gap-1.5 text-sm font-semibold text-red-800 hover:text-red-950"
                >
                  <RotateCw size={14} />
                  Retry booked times
                </button>
              </div>
            ) : bookedTimes.length > 0 ? (
              <ul className="mt-4 divide-y divide-slate-100">
                {bookedTimes.map((time) => (
                  <li
                    key={time.booking_id}
                    className="flex flex-col gap-1 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between"
                  >
                    <p className="text-sm font-medium text-slate-700">
                      {dateTimeFormatter.format(new Date(time.start_time))}
                      <span className="px-1.5 font-normal text-slate-400">
                        to
                      </span>
                      {dateTimeFormatter.format(new Date(time.end_time))}
                    </p>
                    <span className="text-xs capitalize text-slate-500">
                      {time.status}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-4 rounded-xl bg-slate-50 px-4 py-3 text-sm text-slate-500">
                No booked times are currently listed for this room.
              </p>
            )}
          </section>
        </div>

        <aside className="h-fit rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-blue-700">
            {roomTypeLabel}
          </p>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950">
            {room.name}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Room {room.room_number}
          </p>
          <p className="mt-5 text-sm leading-6 text-slate-600">
            {room.description || 'No description available.'}
          </p>

          <div className="mt-6 space-y-4 border-t border-slate-100 pt-5">
            <div className="flex items-start gap-3">
              <UsersRound
                size={18}
                className="mt-0.5 shrink-0 text-blue-800"
              />
              <div>
                <p className="text-xs font-medium text-slate-500">Capacity</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-800">
                  {room.capacity} people
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-blue-800" />
              <div>
                <p className="text-xs font-medium text-slate-500">Location</p>
                <p className="mt-0.5 text-sm font-semibold text-slate-800">
                  {room.location}
                </p>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <span
                className={`mt-0.5 h-2.5 w-2.5 shrink-0 rounded-full ${
                  room.is_available ? 'bg-emerald-500' : 'bg-slate-400'
                }`}
              />
              <div>
                <p className="text-xs font-medium text-slate-500">
                  Availability
                </p>
                <p className="mt-0.5 text-sm font-semibold text-slate-800">
                  {room.is_available ? 'Available' : 'Unavailable'}
                </p>
              </div>
            </div>
          </div>
          {room.is_available ? (
            <Link
              to={`/user/rooms/${room.id}/book`}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
            >
              <CalendarPlus size={18} />
              Book This Room
            </Link>
          ) : (
            <p className="mt-6 rounded-xl bg-slate-100 px-4 py-3 text-center text-sm font-medium text-slate-600">
              This room is currently unavailable for booking.
            </p>
          )}
        </aside>
      </div>
    </section>
  )
}

export default RoomDetails
