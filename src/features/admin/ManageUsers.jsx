import { useEffect, useMemo, useRef, useState } from 'react'
import {
  LoaderCircle,
  Search,
  ShieldCheck,
  Trash2,
  UsersRound,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import useModalAccessibility from '../../hooks/useModalAccessibility.js'
import { deleteAdminUser, getAdminUsers } from './userService.js'

function getErrorMessage(error, fallback) {
  const detail = error.response?.data?.detail

  if (typeof detail === 'string') {
    return detail
  }

  return error.message || fallback
}

function formatRegistrationDate(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Date unavailable'
  }

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(date)
}

function ManageUsers() {
  const { user: currentUser } = useAuth()
  const [users, setUsers] = useState([])
  const [search, setSearch] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [loadError, setLoadError] = useState('')
  const [actionError, setActionError] = useState('')
  const [successMessage, setSuccessMessage] = useState('')
  const [reloadKey, setReloadKey] = useState(0)
  const [deletingUser, setDeletingUser] = useState(null)
  const [isDeleting, setIsDeleting] = useState(false)
  const deleteInFlight = useRef(false)
  const dialogRef = useRef(null)
  const pageHeadingRef = useRef(null)

  useEffect(() => {
    let isCurrent = true

    async function loadUsers() {
      setIsLoading(true)
      setLoadError('')

      try {
        const result = await getAdminUsers()
        if (!Array.isArray(result)) {
          throw new Error('The users response was not a list.')
        }
        if (isCurrent) {
          setUsers(result)
        }
      } catch (error) {
        if (isCurrent) {
          setLoadError(
            getErrorMessage(error, 'Registered users could not be loaded.'),
          )
        }
      } finally {
        if (isCurrent) {
          setIsLoading(false)
        }
      }
    }

    loadUsers()

    return () => {
      isCurrent = false
    }
  }, [reloadKey])

  const visibleUsers = useMemo(() => {
    const query = search.trim().toLowerCase()
    if (!query) {
      return users
    }

    return users.filter(
      (item) =>
        String(item.id).includes(query) ||
        item.full_name.toLowerCase().includes(query) ||
        item.email.toLowerCase().includes(query),
    )
  }, [search, users])

  function closeDeleteDialog() {
    if (deleteInFlight.current) {
      return
    }

    setDeletingUser(null)
    setActionError('')
  }

  useModalAccessibility({
    dialogRef,
    fallbackFocusRef: pageHeadingRef,
    isOpen: Boolean(deletingUser),
    onDismiss: closeDeleteDialog,
  })

  async function confirmDelete(event) {
    event.preventDefault()

    if (!deletingUser || deleteInFlight.current) {
      return
    }

    deleteInFlight.current = true
    setIsDeleting(true)
    setActionError('')
    setSuccessMessage('')

    try {
      await deleteAdminUser(deletingUser.id)
      setUsers((currentUsers) =>
        currentUsers.filter((item) => item.id !== deletingUser.id),
      )
      setSuccessMessage(
        `${deletingUser.full_name} (user #${deletingUser.id}) was deleted.`,
      )
      setDeletingUser(null)
    } catch (error) {
      setActionError(
        getErrorMessage(
          error,
          'The user could not be deleted. Please try again.',
        ),
      )
    } finally {
      deleteInFlight.current = false
      setIsDeleting(false)
    }
  }

  return (
    <section>
      <header className="mb-6">
        <p className="text-sm font-medium text-blue-700">Administration</p>
        <h2
          ref={pageHeadingRef}
          tabIndex={-1}
          className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 outline-none focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 focus-visible:outline-offset-2 sm:text-3xl"
        >
          Manage users
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Review registered accounts and safely remove eligible user accounts.
        </p>
      </header>

      {successMessage && (
        <div
          role="status"
          className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-800"
        >
          {successMessage}
        </div>
      )}
      {actionError && !deletingUser && (
        <div
          role="alert"
          className="mb-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800"
        >
          {actionError}
        </div>
      )}

      <div className="mb-5 flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-800">
            <UsersRound size={20} aria-hidden="true" />
          </span>
          <div>
            <p className="text-sm text-slate-500">Total registered users</p>
            <p className="text-2xl font-semibold text-slate-950">
              {isLoading ? '—' : users.length}
            </p>
          </div>
        </div>
        <label className="relative block w-full sm:max-w-sm">
          <span className="sr-only">Search users by ID, name, or email</span>
          <Search
            size={17}
            aria-hidden="true"
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />
          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search ID, name, or email"
            className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </label>
      </div>

      {isLoading ? (
        <div
          aria-live="polite"
          className="flex min-h-56 items-center justify-center rounded-2xl border border-slate-200 bg-white text-sm text-slate-500"
        >
          <span className="flex items-center gap-3">
            <LoaderCircle size={19} className="animate-spin text-blue-700" />
            Loading registered users...
          </span>
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-2xl border border-red-200 bg-white p-5"
        >
          <h3 className="text-sm font-semibold text-slate-900">
            Users could not be loaded
          </h3>
          <p className="mt-1 text-sm text-slate-600">{loadError}</p>
          <button
            type="button"
            onClick={() => setReloadKey((key) => key + 1)}
            className="mt-4 rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15"
          >
            Try again
          </button>
        </div>
      ) : visibleUsers.length === 0 ? (
        <div className="rounded-2xl border border-slate-200 bg-white px-5 py-14 text-center">
          <UsersRound
            size={25}
            aria-hidden="true"
            className="mx-auto text-slate-400"
          />
          <h3 className="mt-3 text-sm font-semibold text-slate-900">
            {users.length === 0 ? 'No registered users' : 'No users found'}
          </h3>
          <p className="mt-1 text-sm text-slate-500">
            {users.length === 0
              ? 'Newly registered accounts will appear here.'
              : 'Try a different ID, name, or email search.'}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="overflow-x-auto">
            <table className="min-w-[850px] w-full border-collapse text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th scope="col" className="px-5 py-3.5">User</th>
                  <th scope="col" className="px-5 py-3.5">Email</th>
                  <th scope="col" className="px-5 py-3.5">Role</th>
                  <th scope="col" className="px-5 py-3.5">Registered</th>
                  <th scope="col" className="px-5 py-3.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visibleUsers.map((item) => {
                  const isSelf = item.id === currentUser?.id
                  const isAdmin = item.role === 'admin'

                  return (
                    <tr key={item.id} className="align-middle">
                      <td className="px-5 py-4">
                        <div className="font-medium text-slate-900">
                          {item.full_name}
                        </div>
                        <div className="mt-1 text-xs text-slate-500">
                          ID #{item.id}
                        </div>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {item.email}
                      </td>
                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold ${
                            isAdmin
                              ? 'bg-violet-50 text-violet-700'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          {isAdmin && <ShieldCheck size={14} aria-hidden="true" />}
                          <span className="capitalize">{item.role}</span>
                        </span>
                      </td>
                      <td className="px-5 py-4 text-sm text-slate-600">
                        {formatRegistrationDate(item.created_at)}
                      </td>
                      <td className="px-5 py-4 text-right">
                        {isSelf ? (
                          <span className="text-xs font-medium text-slate-400">
                            Your account
                          </span>
                        ) : isAdmin ? (
                          <span className="text-xs font-medium text-slate-400">
                            Protected admin
                          </span>
                        ) : (
                          <button
                            type="button"
                            onClick={() => {
                              setActionError('')
                              setDeletingUser(item)
                            }}
                            aria-label={`Delete ${item.full_name}, user ${item.id}`}
                            className="inline-flex items-center gap-2 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500/15"
                          >
                            <Trash2 size={15} aria-hidden="true" />
                            Delete
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
          <p className="border-t border-slate-100 px-5 py-3 text-xs text-slate-500">
            Showing {visibleUsers.length} of {users.length} registered users.
          </p>
        </div>
      )}

      {deletingUser && (
        <div className="fixed inset-0 z-[70] flex items-end justify-center bg-slate-950/50 p-0 sm:items-center sm:p-5">
          <section
            ref={dialogRef}
            role="dialog"
            aria-modal="true"
            aria-labelledby="delete-user-title"
            tabIndex={-1}
            className="w-full max-w-lg rounded-t-2xl bg-white shadow-2xl sm:rounded-2xl"
          >
            <header className="border-b border-slate-100 px-5 py-4 sm:px-6">
              <p className="text-xs font-bold uppercase tracking-[0.16em] text-red-700">
                Confirm user deletion
              </p>
              <h3
                id="delete-user-title"
                data-dialog-initial-focus
                tabIndex={-1}
                className="mt-2 text-lg font-semibold text-slate-950 outline-none"
              >
                Delete {deletingUser.full_name}?
              </h3>
            </header>
            <form onSubmit={confirmDelete} className="space-y-4 p-5 sm:p-6">
              <p className="text-sm leading-6 text-slate-600">
                This permanently deletes user #{deletingUser.id} (
                {deletingUser.email}). Admin accounts are protected, and this
                action is blocked if the user has any booking records. No
                bookings will be deleted.
              </p>
              {actionError && (
                <p
                  role="alert"
                  className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-800"
                >
                  {actionError}
                </p>
              )}
              <footer className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={closeDeleteDialog}
                  disabled={isDeleting}
                  className="rounded-xl border border-slate-200 px-4 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isDeleting}
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-700 px-4 py-3 text-sm font-semibold text-white transition hover:bg-red-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-red-500/20 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {isDeleting ? (
                    <>
                      <LoaderCircle size={17} className="animate-spin" />
                      Deleting...
                    </>
                  ) : (
                    'Confirm deletion'
                  )}
                </button>
              </footer>
            </form>
          </section>
        </div>
      )}
    </section>
  )
}

export default ManageUsers
