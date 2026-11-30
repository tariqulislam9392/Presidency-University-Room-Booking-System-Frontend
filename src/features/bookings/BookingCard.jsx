import {
  Ban,
  CalendarDays,
  CircleCheck,
  CircleX,
  Clock3,
  DoorOpen,
  FileText,
  LoaderCircle,
  StickyNote,
} from 'lucide-react'

const dateTimeFormatter = new Intl.DateTimeFormat('en-GB', {
  day: 'numeric',
  month: 'short',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
})

const statusPresentation = {
  pending: {
    label: 'Pending',
    className: 'bg-amber-50 text-amber-800 ring-amber-600/15',
    icon: Clock3,
  },
  approved: {
    label: 'Approved',
    className: 'bg-emerald-50 text-emerald-800 ring-emerald-600/15',
    icon: CircleCheck,
  },
  rejected: {
    label: 'Rejected',
    className: 'bg-rose-50 text-rose-800 ring-rose-600/15',
    icon: CircleX,
  },
  cancelled: {
    label: 'Cancelled',
    className: 'bg-slate-100 text-slate-700 ring-slate-500/15',
    icon: Ban,
  },
}

function formatDateTime(value) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? 'Date unavailable'
    : dateTimeFormatter.format(date)
}

function BookingCard({
  booking,
  onCancel,
  isCancelling,
  cancelDisabled,
}) {
  const normalizedStatus = booking.status?.toLowerCase() ?? ''
  const presentation = statusPresentation[normalizedStatus] ?? {
    label: booking.status || 'Unknown',
    className: 'bg-slate-100 text-slate-700 ring-slate-500/15',
    icon: Clock3,
  }
  const StatusIcon = presentation.icon

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="flex min-w-0 items-center gap-3">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-800">
            <DoorOpen size={20} />
          </span>
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-slate-900">
              Room {booking.room_id}
            </h2>
            <p className="mt-0.5 text-xs text-slate-500">
              Booking ID: {booking.id}
            </p>
          </div>
        </div>
        <span
          className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-semibold ring-1 ring-inset ${presentation.className}`}
        >
          <StatusIcon size={14} aria-hidden="true" />
          {presentation.label}
        </span>
      </div>

      <dl className="mt-5 grid gap-x-6 gap-y-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
        <div>
          <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <CalendarDays size={15} />
            Start time
          </dt>
          <dd className="mt-1.5 text-sm font-medium leading-5 text-slate-800">
            {formatDateTime(booking.start_time)}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <CalendarDays size={15} />
            End time
          </dt>
          <dd className="mt-1.5 text-sm font-medium leading-5 text-slate-800">
            {formatDateTime(booking.end_time)}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <FileText size={15} />
            Purpose
          </dt>
          <dd className="mt-1.5 break-words text-sm leading-5 text-slate-800">
            {booking.purpose}
          </dd>
        </div>
        <div>
          <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Clock3 size={15} />
            Created
          </dt>
          <dd className="mt-1.5 text-sm leading-5 text-slate-800">
            {formatDateTime(booking.created_at)}
          </dd>
        </div>
        {booking.admin_note && (
          <div className="sm:col-span-2">
            <dt className="flex items-center gap-2 text-xs font-medium text-slate-500">
              <StickyNote size={15} />
              Admin note
            </dt>
            <dd className="mt-1.5 whitespace-pre-wrap break-words rounded-xl bg-slate-50 px-3.5 py-3 text-sm leading-5 text-slate-700">
              {booking.admin_note}
            </dd>
          </div>
        )}
      </dl>

      {['pending', 'approved'].includes(normalizedStatus) && (
        <div className="mt-5 flex justify-end border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={() => onCancel(booking)}
            disabled={cancelDisabled}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:border-rose-300 hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/15 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isCancelling ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Cancelling...
              </>
            ) : (
              'Cancel booking'
            )}
          </button>
        </div>
      )}
    </article>
  )
}

export default BookingCard
