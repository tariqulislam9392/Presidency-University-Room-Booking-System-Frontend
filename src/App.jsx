import {
  BrowserRouter,
  Navigate,
  Outlet,
  Route,
  Routes,
} from 'react-router-dom'
import { useAuth } from './context/AuthContext.jsx'
import Login from './features/auth/Login.jsx'
import Register from './features/auth/Register.jsx'
import DashboardHome from './features/dashboard/DashboardHome.jsx'
import UserDashboardLayout from './features/dashboard/UserDashboardLayout.jsx'
import UserGuide from './features/dashboard/UserGuide.jsx'
import AdminDashboardHome from './features/admin/AdminDashboardHome.jsx'
import AdminDashboardLayout from './features/admin/AdminDashboardLayout.jsx'
import ManageBookings from './features/admin/ManageBookings.jsx'
import ManageRooms from './features/admin/ManageRooms.jsx'
import ManageUsers from './features/admin/ManageUsers.jsx'
import BookingPage from './features/bookings/BookingPage.jsx'
import MyBookings from './features/bookings/MyBookings.jsx'
import ProfilePage from './features/profile/ProfilePage.jsx'
import RoomDetails from './features/rooms/RoomDetails.jsx'
import RoomList from './features/rooms/RoomList.jsx'

function AuthLoading() {
  return (
    <main
      aria-live="polite"
      className="flex min-h-screen items-center justify-center bg-slate-50 text-slate-600"
    >
      <div className="flex items-center gap-3 text-sm">
        <span className="h-5 w-5 animate-spin rounded-full border-2 border-blue-200 border-t-blue-800" />
        Checking your session...
      </div>
    </main>
  )
}

function getRolePath(user) {
  if (user?.role === 'admin') {
    return '/admin'
  }

  return user?.role === 'user' ? '/user/dashboard' : '/login'
}

function HomeRedirect() {
  const { user, loading } = useAuth()

  if (loading) {
    return <AuthLoading />
  }

  return <Navigate to={user ? getRolePath(user) : '/login'} replace />
}

function GuestRoute({ children }) {
  const { user, loading } = useAuth()

  if (loading) {
    return <AuthLoading />
  }

  if (user && getRolePath(user) !== '/login') {
    return <Navigate to={getRolePath(user)} replace />
  }

  return children
}

function UserRoute() {
  const { user, loading } = useAuth()

  if (loading) {
    return <AuthLoading />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (user.role === 'admin') {
    return <Navigate to="/admin" replace />
  }

  if (user.role !== 'user') {
    return <Navigate to="/login" replace />
  }

  return (
    <Outlet />
  )
}

function AdminRoute() {
  const { user, loading, isAdmin } = useAuth()

  if (loading) {
    return <AuthLoading />
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  if (!isAdmin) {
    return (
      <Navigate
        to={user.role === 'user' ? '/user/dashboard' : '/login'}
        replace
      />
    )
  }

  return (
    <Outlet />
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeRedirect />} />
        <Route
          path="/login"
          element={
            <GuestRoute>
              <Login />
            </GuestRoute>
          }
        />
        <Route
          path="/register"
          element={
            <GuestRoute>
              <Register />
            </GuestRoute>
          }
        />
        <Route path="/admin" element={<AdminRoute />}>
          <Route element={<AdminDashboardLayout />}>
            <Route index element={<AdminDashboardHome />} />
            <Route
              path="rooms"
              element={
                <ManageRooms />
              }
            />
            <Route
              path="bookings"
              element={
                <ManageBookings />
              }
            />
            <Route path="users" element={<ManageUsers />} />
            <Route path="profile" element={<ProfilePage />} />
            <Route path="*" element={<Navigate to="/admin" replace />} />
          </Route>
        </Route>
        <Route path="/user" element={<UserRoute />}>
          <Route element={<UserDashboardLayout />}>
            <Route index element={<Navigate to="dashboard" replace />} />
            <Route path="dashboard" element={<DashboardHome />} />
            <Route path="guide" element={<UserGuide />} />
            <Route
              path="rooms"
              element={<RoomList />}
            />
            <Route
              path="rooms/:roomId"
              element={<RoomDetails />}
            />
            <Route
              path="rooms/:roomId/book"
              element={<BookingPage />}
            />
            <Route
              path="bookings"
              element={<MyBookings />}
            />
            <Route
              path="profile"
              element={<ProfilePage />}
            />
          </Route>
        </Route>
        <Route
          path="/rooms/*"
          element={<Navigate to="/user/rooms" replace />}
        />
        <Route path="*" element={<HomeRedirect />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App