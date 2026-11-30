import { useRef, useState } from 'react'
import {
  AlertCircle,
  BadgeCheck,
  CalendarDays,
  Camera,
  CheckCircle2,
  CircleUserRound,
  KeyRound,
  LoaderCircle,
  Mail,
  ShieldCheck,
  Trash2,
  Upload,
  UserRound,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'
import {
  changePassword,
  deleteProfileImage,
  updateProfile,
  uploadProfileImage,
} from '../auth/authService.js'

const allowedImageTypes = ['image/jpeg', 'image/png', 'image/webp']
const maxImageSize = 5 * 1024 * 1024

const passwordRequirements = [
  { label: '8 to 128 characters', test: (value) => value.length >= 8 && value.length <= 128 },
  { label: 'One uppercase letter', test: (value) => /[A-Z]/.test(value) },
  { label: 'One lowercase letter', test: (value) => /[a-z]/.test(value) },
  { label: 'One number', test: (value) => /[0-9]/.test(value) },
  {
    label: 'One special character',
    test: (value) => /[^A-Za-z0-9]/.test(value),
  },
]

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

function getInitials(fullName) {
  return fullName
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()
}

function formatCreatedAt(value) {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) {
    return 'Unavailable'
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(date)
}

function FormMessage({ message, type = 'success' }) {
  if (!message) {
    return null
  }

  const isError = type === 'error'
  const Icon = isError ? AlertCircle : CheckCircle2

  return (
    <div
      role={isError ? 'alert' : 'status'}
      className={`flex items-start gap-2.5 rounded-xl border px-3.5 py-3 text-sm leading-5 ${
        isError
          ? 'border-red-200 bg-red-50 text-red-700'
          : 'border-emerald-200 bg-emerald-50 text-emerald-800'
      }`}
    >
      <Icon size={17} className="mt-0.5 shrink-0" />
      <span>{message}</span>
    </div>
  )
}

function ProfileImageCard({ user, updateUser }) {
  const fileInputRef = useRef(null)
  const uploadInFlight = useRef(false)
  const deleteInFlight = useRef(false)
  const [selectedFile, setSelectedFile] = useState(null)
  const [isUploading, setIsUploading] = useState(false)
  const [isDeleting, setIsDeleting] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')
  const [failedImageUrl, setFailedImageUrl] = useState('')
  const busy = isUploading || isDeleting

  function showMessage(text, type = 'success') {
    setMessage(text)
    setMessageType(type)
  }

  function handleFileChange(event) {
    const file = event.target.files?.[0]
    if (!file) {
      return
    }

    setMessage('')

    if (!allowedImageTypes.includes(file.type)) {
      setSelectedFile(null)
      showMessage('Choose a JPEG, PNG, or WebP image.', 'error')
      event.target.value = ''
      return
    }

    if (file.size === 0) {
      setSelectedFile(null)
      showMessage('The selected image is empty.', 'error')
      event.target.value = ''
      return
    }

    if (file.size > maxImageSize) {
      setSelectedFile(null)
      showMessage('Image size cannot exceed 5 MB.', 'error')
      event.target.value = ''
      return
    }

    setSelectedFile(file)
  }

  async function handleUpload() {
    if (!selectedFile || uploadInFlight.current || deleteInFlight.current) {
      return
    }

    uploadInFlight.current = true
    setIsUploading(true)
    setMessage('')

    try {
      const updatedUser = await uploadProfileImage(selectedFile)
      updateUser(updatedUser)
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      showMessage('Your profile image has been updated.')
    } catch (error) {
      showMessage(
        getErrorMessage(error, 'Your profile image could not be uploaded.'),
        'error',
      )
    } finally {
      uploadInFlight.current = false
      setIsUploading(false)
    }
  }

  async function handleDelete() {
    if (!user.profile_image_url || deleteInFlight.current || uploadInFlight.current) {
      return
    }

    const confirmed = window.confirm(
      'Delete your current profile image? This cannot be undone.',
    )
    if (!confirmed) {
      return
    }

    deleteInFlight.current = true
    setIsDeleting(true)
    setMessage('')

    try {
      const updatedUser = await deleteProfileImage()
      updateUser(updatedUser)
      setSelectedFile(null)
      if (fileInputRef.current) {
        fileInputRef.current.value = ''
      }
      setFailedImageUrl('')
      showMessage('Your profile image has been removed.')
    } catch (error) {
      showMessage(
        getErrorMessage(error, 'Your profile image could not be removed.'),
        'error',
      )
    } finally {
      deleteInFlight.current = false
      setIsDeleting(false)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2">
        <Camera size={19} className="text-blue-800" />
        <h3 className="text-base font-semibold text-slate-900">
          Profile image
        </h3>
      </div>
      <p className="mt-1 text-sm leading-5 text-slate-500">
        Use a JPEG, PNG, or WebP image up to 5 MB.
      </p>

      <div className="mt-5 flex flex-col items-center gap-4 rounded-xl bg-slate-50 p-5 text-center sm:flex-row sm:text-left">
        {user.profile_image_url &&
        failedImageUrl !== user.profile_image_url ? (
          <img
            key={user.profile_image_url}
            src={user.profile_image_url}
            alt={`${user.full_name} profile`}
            onError={() => setFailedImageUrl(user.profile_image_url)}
            className="h-24 w-24 shrink-0 rounded-full border-4 border-white object-cover shadow-sm"
          />
        ) : (
          <span
            aria-hidden="true"
            className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full border-4 border-white bg-blue-100 text-2xl font-semibold text-blue-900 shadow-sm"
          >
            {getInitials(user.full_name)}
          </span>
        )}
        <div className="min-w-0">
          <p className="font-semibold text-slate-900">{user.full_name}</p>
          <p className="mt-1 break-all text-sm text-slate-500">{user.email}</p>
          {selectedFile && (
            <p className="mt-2 break-all text-xs text-blue-800">
              Selected: {selectedFile.name}
            </p>
          )}
        </div>
      </div>

      <div className="mt-4">
        <FormMessage message={message} type={messageType} />
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        onChange={handleFileChange}
        className="sr-only"
        aria-label="Choose profile image"
      />
      <div className="mt-4 flex flex-col gap-2 sm:flex-row">
        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          disabled={busy}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15 disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Upload size={16} />
          Choose image
        </button>
        <button
          type="button"
          onClick={handleUpload}
          disabled={!selectedFile || busy}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isUploading ? (
            <>
              <LoaderCircle size={16} className="animate-spin" />
              Uploading...
            </>
          ) : (
            'Upload image'
          )}
        </button>
        {user.profile_image_url && (
          <button
            type="button"
            onClick={handleDelete}
            disabled={busy}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-rose-200 px-4 py-2.5 text-sm font-semibold text-rose-700 transition hover:bg-rose-50 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-rose-500/15 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isDeleting ? (
              <>
                <LoaderCircle size={16} className="animate-spin" />
                Removing...
              </>
            ) : (
              <>
                <Trash2 size={16} />
                Remove image
              </>
            )}
          </button>
        )}
      </div>
    </section>
  )
}

function ProfileInformationForm({ user, updateUser }) {
  const submitInFlight = useRef(false)
  const [fullName, setFullName] = useState(user.full_name)
  const [email, setEmail] = useState(user.email)
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitInFlight.current) {
      return
    }

    setMessage('')
    const normalizedName = fullName.trim()
    const normalizedEmail = email.trim()

    if (normalizedName.length < 2 || normalizedName.length > 100) {
      setMessage('Full name must be between 2 and 100 characters.')
      setMessageType('error')
      return
    }

    if (!normalizedEmail) {
      setMessage('Enter a valid email address.')
      setMessageType('error')
      return
    }

    const changes = {}
    if (normalizedName !== user.full_name) {
      changes.full_name = normalizedName
    }
    if (normalizedEmail !== user.email) {
      changes.email = normalizedEmail
    }

    if (Object.keys(changes).length === 0) {
      setMessage('Your profile information is already up to date.')
      setMessageType('success')
      return
    }

    submitInFlight.current = true
    setIsSaving(true)

    try {
      const updatedUser = await updateProfile(changes)
      updateUser(updatedUser)
      setFullName(updatedUser.full_name)
      setEmail(updatedUser.email)
      setMessage('Your profile information has been updated.')
      setMessageType('success')
    } catch (error) {
      setMessage(
        getErrorMessage(error, 'Your profile information could not be saved.'),
      )
      setMessageType('error')
    } finally {
      submitInFlight.current = false
      setIsSaving(false)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2">
        <UserRound size={19} className="text-blue-800" />
        <h3 className="text-base font-semibold text-slate-900">
          Personal information
        </h3>
      </div>
      <p className="mt-1 text-sm leading-5 text-slate-500">
        Update your name or university email address.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="profile-full-name"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Full name
          </label>
          <div className="relative">
            <CircleUserRound
              size={17}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="profile-full-name"
              name="full_name"
              type="text"
              autoComplete="name"
              minLength={2}
              maxLength={100}
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value)
                setMessage('')
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
          </div>
          <p className="mt-1.5 text-xs text-slate-500">
            Use 2 to 100 characters.
          </p>
        </div>

        <div>
          <label
            htmlFor="profile-email"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Email address
          </label>
          <div className="relative">
            <Mail
              size={17}
              aria-hidden="true"
              className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
            />
            <input
              id="profile-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setMessage('')
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 py-3 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
            />
          </div>
        </div>

        {message && <FormMessage message={message} type={messageType} />}

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isSaving ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Saving...
            </>
          ) : (
            'Save changes'
          )}
        </button>
      </form>
    </section>
  )
}

function PasswordForm() {
  const submitInFlight = useRef(false)
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [isSaving, setIsSaving] = useState(false)
  const [message, setMessage] = useState('')
  const [messageType, setMessageType] = useState('success')

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitInFlight.current) {
      return
    }

    setMessage('')

    if (currentPassword.length < 1 || currentPassword.length > 128) {
      setMessage('Current password must be between 1 and 128 characters.')
      setMessageType('error')
      return
    }

    if (currentPassword === newPassword) {
      setMessage('Your new password must be different from your current password.')
      setMessageType('error')
      return
    }

    const unmetRequirements = passwordRequirements
      .filter((requirement) => !requirement.test(newPassword))
      .map((requirement) => requirement.label)

    if (unmetRequirements.length > 0) {
      setMessage(
        `New password must meet these requirements: ${unmetRequirements.join(', ')}.`,
      )
      setMessageType('error')
      return
    }

    submitInFlight.current = true
    setIsSaving(true)

    try {
      const result = await changePassword({
        current_password: currentPassword,
        new_password: newPassword,
      })
      setCurrentPassword('')
      setNewPassword('')
      setMessage(result.message || 'Password changed successfully.')
      setMessageType('success')
    } catch (error) {
      setMessage(
        getErrorMessage(error, 'Your password could not be changed.'),
      )
      setMessageType('error')
    } finally {
      submitInFlight.current = false
      setIsSaving(false)
    }
  }

  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2">
        <KeyRound size={19} className="text-blue-800" />
        <h3 className="text-base font-semibold text-slate-900">
          Change password
        </h3>
      </div>
      <p className="mt-1 text-sm leading-5 text-slate-500">
        Choose a strong password that you do not use elsewhere.
      </p>

      <form onSubmit={handleSubmit} className="mt-5 space-y-4">
        <div>
          <label
            htmlFor="current-password"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Current password
          </label>
          <input
            id="current-password"
            name="current_password"
            type="password"
            autoComplete="current-password"
            required
            minLength={1}
            maxLength={128}
            value={currentPassword}
            onChange={(event) => {
              setCurrentPassword(event.target.value)
              setMessage('')
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />
        </div>
        <div>
          <label
            htmlFor="new-password"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            New password
          </label>
          <input
            id="new-password"
            name="new_password"
            type="password"
            autoComplete="new-password"
            required
            minLength={8}
            maxLength={128}
            value={newPassword}
            onChange={(event) => {
              setNewPassword(event.target.value)
              setMessage('')
            }}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-500/10"
          />
          <ul className="mt-3 grid gap-1.5 text-xs text-slate-500 sm:grid-cols-2">
            {passwordRequirements.map((requirement) => {
              const isMet = requirement.test(newPassword)
              return (
                <li
                  key={requirement.label}
                  className={isMet ? 'font-medium text-emerald-700' : ''}
                >
                  <span aria-hidden="true">{isMet ? '✓ ' : '• '}</span>
                  {requirement.label}
                </li>
              )
            })}
          </ul>
        </div>

        {message && <FormMessage message={message} type={messageType} />}

        <button
          type="submit"
          disabled={isSaving}
          className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/20 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
        >
          {isSaving ? (
            <>
              <LoaderCircle size={17} className="animate-spin" />
              Updating...
            </>
          ) : (
            'Update password'
          )}
        </button>
      </form>
    </section>
  )
}

function AccountInformation({ user }) {
  return (
    <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
      <div className="flex items-center gap-2">
        <ShieldCheck size={19} className="text-blue-800" />
        <h3 className="text-base font-semibold text-slate-900">
          Account information
        </h3>
      </div>

      <dl className="mt-5 divide-y divide-slate-100">
        <div className="flex items-center justify-between gap-4 py-3 first:pt-0">
          <dt className="text-sm text-slate-500">Account ID</dt>
          <dd className="text-sm font-medium text-slate-800">{user.id}</dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-sm text-slate-500">Role</dt>
          <dd className="inline-flex items-center gap-1.5 text-sm font-medium capitalize text-slate-800">
            <BadgeCheck size={16} className="text-blue-700" />
            {user.role}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3">
          <dt className="text-sm text-slate-500">Account status</dt>
          <dd
            className={`text-sm font-semibold ${
              user.is_active ? 'text-emerald-700' : 'text-slate-500'
            }`}
          >
            {user.is_active ? 'Active' : 'Inactive'}
          </dd>
        </div>
        <div className="flex items-center justify-between gap-4 py-3 last:pb-0">
          <dt className="inline-flex items-center gap-2 text-sm text-slate-500">
            <CalendarDays size={15} />
            Member since
          </dt>
          <dd className="text-right text-sm font-medium text-slate-800">
            {formatCreatedAt(user.created_at)}
          </dd>
        </div>
      </dl>
    </section>
  )
}

function ProfilePage() {
  const { user, updateUser } = useAuth()

  return (
    <section>
      <header className="mb-6">
        <p className="text-sm font-medium text-blue-700">
          Presidency University Room Booking
        </p>
        <h2 className="mt-2 text-2xl font-semibold tracking-tight text-slate-950 sm:text-3xl">
          My profile
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
          Manage your account details, profile image, and password.
        </p>
      </header>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,0.85fr)_minmax(0,1.15fr)]">
        <ProfileImageCard user={user} updateUser={updateUser} />
        <ProfileInformationForm user={user} updateUser={updateUser} />
      </div>

      <div className="mt-5 grid items-start gap-5 xl:grid-cols-2">
        <PasswordForm />
        <AccountInformation user={user} />
      </div>
    </section>
  )
}

export default ProfilePage
