import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Building2,
  LoaderCircle,
  MapPin,
  Pencil,
  Plus,
  RotateCw,
  Search,
  UsersRound,
} from 'lucide-react'
import { getAdminRooms, updateRoom } from '../rooms/roomService.js'
import RoomForm from './RoomForm.jsx'
import RoomImageManager from './RoomImageManager.jsx'

const emptyFilters = { room_type: '', min_capacity: '' }

function getErrorMessage(
  error,
  fallback = 'The request could not be completed. Please try again.',
) {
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

function formatRoomType(roomType) {
  return roomType.charAt(0).toUpperCase() + roomType.slice(1)
}

function ManageRooms() {
  const [rooms, setRooms] = useState([])
  const [filters, setFilters] = useState({ ...emptyFilters })
  const [appliedFilters, setAppliedFilters] = useState({ ...emptyFilters })
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [errorMessage, setErrorMessage] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [formRoom, setFormRoom] = useState(undefined)
  const [expandedRoomId, setExpandedRoomId] = useState(null)
  const [updatingRoomId, setUpdatingRoomId] = useState(null)
  const updateInFlight = useRef(false)
  const pageHeadingRef = useRef(null)

  useEffect(() => {
    let isCurrent = true

    async function loadRooms() {
      setIsLoading(true)
      setErrorMessage('')

      try {
        const result = await getAdminRooms()
        if (!Array.isArray(result)) {
          throw new Error('The rooms response was not a list.')
        }
        if (isCurrent) {
          setRooms(result)
        }
      } catch (error) {
        if (isCurrent) {
          setErrorMessage(
            getErrorMessage(error, 'Rooms could not be loaded. Please try again.'),
          )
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
  }, [reloadKey])

  const visibleRooms = useMemo(() => {
    const normalizedSearch = search.trim().toLowerCase()
    const minCapacity =
      appliedFilters.min_capacity === ''
        ? null
        : Number(appliedFilters.min_capacity)

    return rooms.filter(
      (room) =>
        (!appliedFilters.room_type ||
          room.room_type === appliedFilters.room_type) &&
        (minCapacity === null || room.capacity >= minCapacity) &&
        (!normalizedSearch ||
          room.name.toLowerCase().includes(normalizedSearch) ||
          room.room_number.toLowerCase().includes(normalizedSearch)),
    )
  }, [appliedFilters, rooms, search])

  function applyFilters(event) {
    event.preventDefault()
    setSuccessMessage('')

    if (filters.min_capacity !== '') {
      const minCapacity = Number(filters.min_capacity)
      if (!Number.isInteger(minCapacity) || minCapacity < 1) {
        setErrorMessage('Minimum capacity must be a positive whole number.')
        return
      }
    }

    setErrorMessage('')
    setAppliedFilters({ ...filters })
  }

  function clearFilters() {
    setFilters({ ...emptyFilters })
    setAppliedFilters({ ...emptyFilters })
    setSearch('')
    setErrorMessage('')
  }

  async function handleRoomFormSuccess(isEditing) {
    setFormRoom(undefined)
    setSuccessMessage(isEditing ? 'Room updated.' : 'Room created.')
    setReloadKey((key) => key + 1)
  }

  async function handleAvailabilityChange(room) {
    if (updateInFlight.current) {
      return
    }

    const nextAvailability = !room.is_available
    const action = nextAvailability ? 'available' : 'unavailable'
    const confirmed = window.confirm(
      `Mark ${room.name} as ${action}?`,
    )
    if (!confirmed) {
      return
    }

    updateInFlight.current = true
    setUpdatingRoomId(room.id)
    setErrorMessage('')
    setSuccessMessage('')

    try {
      await updateRoom(room.id, { is_available: nextAvailability })
      setSuccessMessage(`${room.name} is now ${action}.`)
      setReloadKey((key) => key + 1)
    } catch (error) {
      setErrorMessage(
        getErrorMessage(
          error,
          'Room availability could not be updated. Please try again.',
        ),
      )
    } finally {
      updateInFlight.current = false
      setUpdatingRoomId(null)
    }
  }

  return (
    <section>
      <header className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-sm font-medium text-blue-700">
            Administration
          </p>
          <h2
            ref={pageHeadingRef}
            tabIndex={-1}
            className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 focus-visible:outline-offset-2 sm:text-3xl"
          >
            Manage rooms
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
            Create rooms, update room details and availability, and manage room
            images.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setFormRoom(null)}
          className="inline-flex w-fit shrink-0 items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
        >
          <Plus size={18} />
          Create room
        </button>
      </header>

      <div
        role="note"
        className="mb-5 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm leading-5 text-amber-900"
      >
        This admin list includes available and unavailable rooms. Only available
        rooms appear in the public room listing.
      </div>

      {successMessage && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {successMessage}
        </div>
      )}

      {errorMessage && (
        <div
          role="alert"
          className="mb-5 flex flex-col gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 sm:flex-row sm:items-center sm:justify-between"
        >
          <span>{errorMessage}</span>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="inline-flex w-fit shrink-0 items-center gap-1.5 font-semibold text-red-800 hover:text-red-950"
          >
            <RotateCw size={14} />
            Retry
          </button>
        </div>
      )}

      <form
        onSubmit={applyFilters}
        className="mb-5 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <div className="grid gap-3 md:grid-cols-[minmax(0,1fr)_minmax(10rem,0.55fr)_minmax(10rem,0.55fr)_auto_auto] md:items-end">
          <div>
            <label
              htmlFor="room-search"
              className="mb-2 block text-xs font-semibold text-slate-600"
            >
              Search name or room number
            </label>
            <div className="relative">
              <Search
                size={16}
                className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
              />
              <input
                id="room-search"
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search rooms"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
              />
            </div>
          </div>
          <div>
            <label
              htmlFor="room-type-filter"
              className="mb-2 block text-xs font-semibold text-slate-600"
            >
              Room type
            </label>
            <select
              id="room-type-filter"
              value={filters.room_type}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  room_type: event.target.value,
                }))
              }
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            >
              <option value="">All types</option>
              <option value="classroom">Classroom</option>
              <option value="lab">Lab</option>
              <option value="seminar">Seminar</option>
            </select>
          </div>
          <div>
            <label
              htmlFor="room-capacity-filter"
              className="mb-2 block text-xs font-semibold text-slate-600"
            >
              Minimum capacity
            </label>
            <input
              id="room-capacity-filter"
              type="number"
              min={1}
              step={1}
              value={filters.min_capacity}
              onChange={(event) =>
                setFilters((current) => ({
                  ...current,
                  min_capacity: event.target.value,
                }))
              }
              placeholder="Any"
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20"
          >
            <Search size={16} />
            Filter
          </button>
          <button
            type="button"
            onClick={clearFilters}
            className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15"
          >
            Reset
          </button>
        </div>
        <p className="mt-3 text-xs text-slate-500">
          Filters and search are applied to all rooms in this admin list.
        </p>
      </form>

      {isLoading ? (
        <div
          aria-live="polite"
          className="flex min-h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500"
        >
          <span className="flex items-center gap-3">
            <LoaderCircle size={19} className="animate-spin text-blue-700" />
            Loading rooms...
          </span>
        </div>
      ) : !errorMessage && visibleRooms.length > 0 ? (
        <>
          <p className="mb-4 text-sm text-slate-500">
            {visibleRooms.length}{' '}
            {visibleRooms.length === 1 ? 'room' : 'rooms'} shown
          </p>
          <div className="grid items-start gap-5 sm:grid-cols-2 2xl:grid-cols-3">
            {visibleRooms.map((room) => (
              <article
                key={room.id}
                className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
              >
                <div className="relative flex aspect-[16/9] items-center justify-center overflow-hidden rounded-xl bg-slate-100">
                  {room.cover_image_url ? (
                    <img
                      src={room.cover_image_url}
                      alt={`${room.name} cover`}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <Building2 size={30} className="text-slate-400" />
                  )}
                  <span
                    className={`absolute left-3 top-3 rounded-full px-3 py-1 text-xs font-semibold ${
                      room.is_available
                        ? 'bg-white/95 text-emerald-700'
                        : 'bg-slate-900/80 text-white'
                    }`}
                  >
                    {room.is_available ? 'Available' : 'Unavailable'}
                  </span>
                </div>

                <div className="mt-4 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                      {formatRoomType(room.room_type)}
                    </p>
                    <h3 className="mt-1 truncate text-lg font-semibold text-slate-900">
                      {room.name}
                    </h3>
                    <p className="mt-1 text-sm text-slate-500">
                      Room {room.room_number} · ID {room.id}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setFormRoom(room)}
                    aria-label={`Edit ${room.name}`}
                    className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-slate-200 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800"
                  >
                    <Pencil size={16} />
                  </button>
                </div>

                <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs text-slate-500">
                  <span className="inline-flex items-center gap-1.5">
                    <UsersRound size={15} />
                    Capacity {room.capacity}
                  </span>
                  <span className="inline-flex min-w-0 items-center gap-1.5">
                    <MapPin size={15} className="shrink-0" />
                    <span className="truncate">{room.location}</span>
                  </span>
                </div>
                <p className="mt-3 min-h-10 text-sm leading-5 text-slate-500">
                  {room.description || 'No description available.'}
                </p>

                <div className="mt-4 flex flex-wrap gap-2 border-t border-slate-100 pt-4">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedRoomId((current) =>
                        current === room.id ? null : room.id,
                      )
                    }
                    className="rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    {expandedRoomId === room.id
                      ? 'Hide images'
                      : 'Manage images'}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleAvailabilityChange(room)}
                    disabled={updatingRoomId !== null}
                    aria-label={`${room.is_available ? 'Disable' : 'Enable'} ${room.name}`}
                    className={`rounded-lg border px-3 py-2 text-xs font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                      room.is_available
                        ? 'border-amber-200 text-amber-800 hover:bg-amber-50'
                        : 'border-emerald-200 text-emerald-800 hover:bg-emerald-50'
                    }`}
                  >
                    {updatingRoomId === room.id ? (
                      <span className="inline-flex items-center gap-1.5">
                        <LoaderCircle size={13} className="animate-spin" />
                        Updating...
                      </span>
                    ) : (
                      room.is_available ? 'Disable' : 'Enable'
                    )}
                  </button>
                </div>

                {expandedRoomId === room.id && (
                  <RoomImageManager
                    room={room}
                    onRoomRefresh={() => setReloadKey((key) => key + 1)}
                  />
                )}
              </article>
            ))}
          </div>
        </>
      ) : !errorMessage ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-6 py-12 text-center">
          <Building2 size={29} className="mx-auto text-slate-400" />
          <h3 className="mt-3 text-base font-semibold text-slate-900">
            {rooms.length === 0 ? 'No rooms yet' : 'No matching rooms'}
          </h3>
          <p className="mx-auto mt-1 max-w-md text-sm leading-6 text-slate-500">
            {rooms.length === 0
              ? 'Create a room to add it to the university room listing.'
              : 'Try a different search or adjust your filters.'}
          </p>
          <button
            type="button"
            onClick={clearFilters}
            className="mt-4 text-sm font-semibold text-blue-800 hover:text-blue-950"
          >
            Clear search and filters
          </button>
        </div>
      ) : null}

      {formRoom !== undefined && (
        <RoomForm
          key={formRoom?.id ?? 'new-room'}
          room={formRoom}
          onCancel={() => setFormRoom(undefined)}
          onSuccess={handleRoomFormSuccess}
          fallbackFocusRef={pageHeadingRef}
        />
      )}
    </section>
  )
}

export default ManageRooms
