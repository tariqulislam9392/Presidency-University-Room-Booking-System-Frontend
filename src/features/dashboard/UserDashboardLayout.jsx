import { lazy, Suspense, useState } from 'react'
import {
  Building2,
  BookOpen,
  CalendarDays,
  DoorOpen,
  LayoutDashboard,
  LogOut,
  Menu,
  UserRound,
  X,
} from 'lucide-react'
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'

const ChatbotWidget = lazy(() => import('../chatbot/ChatbotWidget.jsx'))

const navigationItems = [
  {
    label: 'Dashboard',
    to: '/user/dashboard',
    icon: LayoutDashboard,
    end: true,
  },
  { label: 'Browse Rooms', to: '/user/rooms', icon: DoorOpen },
  { label: 'My Bookings', to: '/user/bookings', icon: CalendarDays },
  { label: 'User Guide', to: '/user/guide', icon: BookOpen },
  { label: 'My Profile', to: '/user/profile', icon: UserRound },
]

function UserAvatar({ user, className = 'h-10 w-10' }) {
  const [imageFailed, setImageFailed] = useState(false)
  const initials = user.full_name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  if (user.profile_image_url && !imageFailed) {
    return (
      <img
        src={user.profile_image_url}
        alt={`${user.full_name} profile`}
        onError={() => setImageFailed(true)}
        className={`${className} shrink-0 rounded-full object-cover`}
      />
    )
  }

  return (
    <span
      aria-hidden="true"
      className={`${className} inline-flex shrink-0 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-blue-900`}
    >
      {initials}
    </span>
  )
}

function UserDashboardLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false)
  const currentPage =
    navigationItems.find((item) => item.to === location.pathname)?.label ??
    (location.pathname.startsWith('/user/rooms/')
      ? location.pathname.endsWith('/book')
        ? 'Book a room'
        : 'Room details'
      : 'Dashboard')

  function handleLogout() {
    logout()
    navigate('/login', { replace: true })
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      {isMobileNavOpen && (
        <button
          type="button"
          aria-label="Close navigation menu"
          onClick={() => setIsMobileNavOpen(false)}
          className="fixed inset-0 z-40 bg-slate-950/50 lg:hidden"
        />
      )}

      <aside
        aria-label="Main navigation"
        className={`fixed inset-y-0 left-0 z-50 w-68 flex-col bg-[#0b1d35] text-white transition-transform duration-300 lg:translate-x-0 ${
          isMobileNavOpen
            ? 'flex translate-x-0'
            : 'hidden -translate-x-full'
        } lg:flex`}
      >
        <Link
          to="/user/dashboard"
          onClick={() => setIsMobileNavOpen(false)}
          className="flex h-19 items-center gap-3 border-b border-white/10 px-6 outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-blue-300"
        >
          <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/15 bg-white/10 text-blue-100">
            <Building2 size={21} />
          </span>
          <span>
            <span className="block text-xs font-bold tracking-wide">
              PRESIDENCY UNIVERSITY
            </span>
            <span className="mt-1 block text-xs text-blue-100/65">
              Room Booking System
            </span>
          </span>
        </Link>

        <nav className="flex-1 px-4 py-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.18em] text-slate-400">
            Workspace
          </p>
          <div className="space-y-1">
            {navigationItems.map(({ label, to, icon: Icon, end }) => (
              <NavLink
                key={to}
                to={to}
                end={end}
                onClick={() => setIsMobileNavOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-700 text-white shadow-sm shadow-blue-950/30'
                      : 'text-slate-300 hover:bg-white/8 hover:text-white'
                  }`
                }
              >
                <Icon size={18} strokeWidth={1.9} />
                {label}
              </NavLink>
            ))}
          </div>
        </nav>

        <div className="border-t border-white/10 p-4">
          <div className="mb-4 flex min-w-0 items-center gap-3 rounded-xl bg-white/5 px-3 py-3">
            <UserAvatar
              key={`${user.profile_image_url ?? ''}:${user.full_name}`}
              user={user}
              className="h-10 w-10"
            />
            <div className="min-w-0">
              <p className="truncate text-sm font-medium text-white">
                {user.full_name}
              </p>
              <p className="mt-0.5 truncate text-xs capitalize text-slate-400">
                {user.role}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={handleLogout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-300 transition hover:bg-white/8 hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            <LogOut size={18} />
            Logout
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-68">
        <header className="sticky top-0 z-30 flex h-19 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label={isMobileNavOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={isMobileNavOpen}
              onClick={() => setIsMobileNavOpen((open) => !open)}
              className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-200 text-slate-600 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15 lg:hidden"
            >
              {isMobileNavOpen ? <X size={19} /> : <Menu size={19} />}
            </button>
            <div className="min-w-0">
              <p className="hidden text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-400 sm:block">
                Student portal
              </p>
              <h1 className="truncate text-sm font-semibold text-slate-900 sm:mt-1 sm:text-base">
                {currentPage}
              </h1>
            </div>
          </div>

          <Link
            to="/user/profile"
            className="flex min-w-0 items-center gap-3 rounded-xl py-1 pl-2 pr-1 outline-none transition hover:bg-slate-50 focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            <div className="hidden min-w-0 text-right sm:block">
              <p className="max-w-40 truncate text-sm font-medium text-slate-800">
                {user.full_name}
              </p>
              <p className="max-w-40 truncate text-xs text-slate-500">
                {user.email}
              </p>
            </div>
            <UserAvatar
              key={`${user.profile_image_url ?? ''}:${user.full_name}`}
              user={user}
              className="h-10 w-10"
            />
          </Link>
        </header>

        <main className="mx-auto w-full max-w-360 p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
      <Suspense fallback={null}>
        <ChatbotWidget />
      </Suspense>
    </div>
  )
}

export default UserDashboardLayout
