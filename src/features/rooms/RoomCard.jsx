import { useState } from 'react'
import {
  ArrowUpRight,
  ImageOff,
  MapPin,
  UsersRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'

function formatRoomType(roomType) {
  return roomType.charAt(0).toUpperCase() + roomType.slice(1)
}

function RoomCard({ room }) {
  const [imageFailed, setImageFailed] = useState(false)

  return (
    <article className="group overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-0.5 hover:border-blue-200 hover:shadow-lg hover:shadow-slate-900/5">
      <Link
        to={`/user/rooms/${room.id}`}
        aria-label={`View details for ${room.name}, room ${room.room_number}`}
        className="relative block aspect-[16/10] overflow-hidden bg-slate-100 outline-none focus-visible:ring-4 focus-visible:ring-inset focus-visible:ring-blue-500"
      >
        {room.cover_image_url && !imageFailed ? (
          <img
            src={room.cover_image_url}
            alt={`${room.name} room`}
            loading="lazy"
            onError={() => setImageFailed(true)}
            className="h-full w-full object-cover transition duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full w-full flex-col items-center justify-center gap-2 text-slate-400">
            <ImageOff size={28} strokeWidth={1.6} />
            <span className="text-xs font-medium">No cover image</span>
          </div>
        )}
        <span
          className={`absolute left-3 top-3 rounded-full px-3 py-1.5 text-xs font-semibold shadow-sm ${
            room.is_available
              ? 'bg-white/95 text-emerald-700'
              : 'bg-slate-900/80 text-white'
          }`}
        >
          {room.is_available ? 'Available' : 'Unavailable'}
        </span>
      </Link>

      <div className="p-5">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
              {formatRoomType(room.room_type)}
            </p>
            <h2 className="mt-1.5 truncate text-lg font-semibold text-slate-900">
              {room.name}
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Room {room.room_number}
            </p>
          </div>
          <Link
            to={`/user/rooms/${room.id}`}
            aria-label={`View ${room.name} details`}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15"
          >
            <ArrowUpRight size={17} />
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap gap-x-4 gap-y-2 text-xs font-medium text-slate-500">
          <span className="inline-flex items-center gap-1.5">
            <UsersRound size={15} className="text-slate-400" />
            Capacity {room.capacity}
          </span>
          <span className="inline-flex min-w-0 items-center gap-1.5">
            <MapPin size={15} className="shrink-0 text-slate-400" />
            <span className="truncate">{room.location}</span>
          </span>
        </div>

        <p className="mt-4 min-h-10 text-sm leading-5 text-slate-500">
          {room.description || 'No description available.'}
        </p>
      </div>
    </article>
  )
}

export default RoomCard
