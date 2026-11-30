import { useEffect, useState } from 'react'
import {
  AlertCircle,
  LoaderCircle,
  RotateCw,
  SearchX,
} from 'lucide-react'
import RoomCard from './RoomCard.jsx'
import RoomFilters from './RoomFilters.jsx'
import { getRooms } from './roomService.js'

const EMPTY_FILTERS = { room_type: '', min_capacity: '' }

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

  return error.message || 'Rooms could not be loaded. Please try again.'
}

function RoomList() {
  const [filters, setFilters] = useState({ ...EMPTY_FILTERS })
  const [appliedFilters, setAppliedFilters] = useState({ ...EMPTY_FILTERS })
  const [rooms, setRooms] = useState([])
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [retryKey, setRetryKey] = useState(0)

  useEffect(() => {
    let isCurrent = true

    async function loadRooms() {
      setIsLoading(true)
      setErrorMessage('')

      try {
        const result = await getRooms(appliedFilters)
        if (!Array.isArray(result)) {
          throw new Error('The rooms response was not a list.')
        }
        if (isCurrent) {
          setRooms(result)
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

    loadRooms()

    return () => {
      isCurrent = false
    }
  }, [appliedFilters, retryKey])

  function applyFilters(event) {
    event.preventDefault()
    setAppliedFilters({ ...filters })
  }

  function resetFilters() {
    const clearedFilters = { ...EMPTY_FILTERS }
    setFilters(clearedFilters)
    setAppliedFilters(clearedFilters)
  }

  return (
    <section>
      <div className="mb-6">
        <p className="text-sm font-medium text-blue-700">
          Find the right campus space
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          Browse rooms
        </h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Explore university rooms by type and seating capacity.
        </p>
      </div>

      <RoomFilters
        filters={filters}
        onChange={setFilters}
        onApply={applyFilters}
        onReset={resetFilters}
      />

      {isLoading ? (
        <div
          aria-live="polite"
          className="flex min-h-64 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500"
        >
          <span className="flex items-center gap-3">
            <LoaderCircle size={19} className="animate-spin text-blue-700" />
            Loading rooms...
          </span>
        </div>
      ) : errorMessage ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-white px-6 py-10 text-center"
        >
          <AlertCircle size={26} className="mx-auto text-red-500" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">
            Could not load rooms
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            {errorMessage}
          </p>
          <button
            type="button"
            onClick={() => setRetryKey((key) => key + 1)}
            className="mt-5 inline-flex items-center gap-2 rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
          >
            <RotateCw size={16} />
            Try again
          </button>
        </div>
      ) : rooms.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
          <SearchX size={29} className="mx-auto text-slate-400" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">
            No rooms found
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            Try changing your room type or minimum capacity filters.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 text-sm font-semibold text-blue-800 hover:text-blue-950 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Clear filters
          </button>
        </div>
      ) : (
        <>
          <p className="mb-4 text-sm text-slate-500">
            {rooms.length} {rooms.length === 1 ? 'room' : 'rooms'} found
          </p>
          <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
            {rooms.map((room) => (
              <RoomCard key={room.id} room={room} />
            ))}
          </div>
        </>
      )}
    </section>
  )
}

export default RoomList
