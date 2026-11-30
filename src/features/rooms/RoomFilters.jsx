import { Filter, RotateCcw, Search } from 'lucide-react'

function RoomFilters({ filters, onChange, onApply, onReset }) {
  return (
    <form
      onSubmit={onApply}
      className="mb-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
    >
      <div className="mb-4 flex items-center gap-2 text-sm font-semibold text-slate-800">
        <Filter size={17} className="text-blue-700" />
        Filter rooms
      </div>

      <div className="grid gap-4 sm:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_auto] sm:items-end">
        <div>
          <label
            htmlFor="room-type-filter"
            className="mb-2 block text-xs font-semibold text-slate-600"
          >
            Room type
          </label>
          <select
            id="room-type-filter"
            name="room_type"
            value={filters.room_type}
            onChange={(event) =>
              onChange({ ...filters, room_type: event.target.value })
            }
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          >
            <option value="">All room types</option>
            <option value="classroom">Classroom</option>
            <option value="lab">Lab</option>
            <option value="seminar">Seminar</option>
          </select>
        </div>

        <div>
          <label
            htmlFor="min-capacity-filter"
            className="mb-2 block text-xs font-semibold text-slate-600"
          >
            Minimum capacity
          </label>
          <input
            id="min-capacity-filter"
            name="min_capacity"
            type="number"
            min="1"
            step="1"
            inputMode="numeric"
            value={filters.min_capacity}
            onChange={(event) =>
              onChange({ ...filters, min_capacity: event.target.value })
            }
            placeholder="Any capacity"
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 sm:flex-none"
          >
            <Search size={16} />
            Apply
          </button>
          <button
            type="button"
            onClick={onReset}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-3.5 py-3 text-sm font-medium text-slate-600 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15"
          >
            <RotateCcw size={15} />
            <span className="sr-only sm:not-sr-only">Reset</span>
          </button>
        </div>
      </div>
    </form>
  )
}

export default RoomFilters
