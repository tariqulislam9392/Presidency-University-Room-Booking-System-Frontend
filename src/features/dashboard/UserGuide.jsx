import {
  ArrowRight,
  BookOpen,
  Camera,
  CalendarDays,
  CheckCircle2,
  CircleHelp,
  Clock3,
  FileText,
  KeyRound,
  LogIn,
  MapPin,
  Search,
  Send,
  ShieldCheck,
  UserPlus,
  UsersRound,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const bookingSteps = [
  {
    icon: Search,
    title: 'Find an available room',
    description:
      'Open Browse Rooms and filter by room type or minimum capacity. There is no separate free-text search field, so scan the matching room cards by name or room number.',
  },
  {
    icon: MapPin,
    title: 'Check the room details',
    description:
      'Confirm the location, capacity, availability, and any listed booked times before continuing.',
  },
  {
    icon: CalendarDays,
    title: 'Choose a date and time',
    description:
      'Select a future start date and time, then an end time that is later than the start.',
  },
  {
    icon: FileText,
    title: 'Describe the purpose',
    description:
      'Enter a clear purpose between 5 and 255 characters, then review the selected room and times.',
  },
  {
    icon: Send,
    title: 'Submit and track the request',
    description:
      'Submit the request and follow its status from My Bookings. A request is not confirmed until an admin approves it.',
  },
]

const bookingStatuses = [
  {
    status: 'Pending',
    meaning: 'Waiting for an administrator to review the request.',
    style: 'bg-amber-50 text-amber-800 ring-amber-600/15',
  },
  {
    status: 'Approved',
    meaning: 'An administrator approved the booking request.',
    style: 'bg-emerald-50 text-emerald-800 ring-emerald-600/15',
  },
  {
    status: 'Rejected',
    meaning: 'An administrator did not approve the request. It cannot be cancelled from My Bookings.',
    style: 'bg-rose-50 text-rose-800 ring-rose-600/15',
  },
  {
    status: 'Cancelled',
    meaning: 'The booking was cancelled. Cancelled requests cannot be restored from My Bookings.',
    style: 'bg-slate-100 text-slate-700 ring-slate-500/15',
  },
]

function SectionHeading({ icon: Icon, eyebrow, title, description }) {
  return (
    <div className="flex items-start gap-3">
      <span
        aria-hidden="true"
        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-800"
      >
        <Icon size={19} />
      </span>
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.14em] text-blue-700">
          {eyebrow}
        </p>
        <h2 className="mt-1 text-lg font-semibold text-slate-950 sm:text-xl">
          {title}
        </h2>
        <p className="mt-1 text-sm leading-6 text-slate-600">{description}</p>
      </div>
    </div>
  )
}

function UserGuide() {
  return (
    <section className="mx-auto max-w-5xl space-y-6">
      <header className="overflow-hidden rounded-3xl bg-[#0b1d35] p-6 text-white shadow-sm sm:p-8">
        <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-xs font-semibold text-blue-100">
              <BookOpen size={15} aria-hidden="true" />
              Student portal guide
            </span>
            <h1 className="mt-4 text-2xl font-semibold tracking-tight sm:text-3xl">
              User Guide
            </h1>
            <p className="mt-2 text-sm leading-6 text-blue-100/80 sm:text-base">
              Learn how to find a room, submit a booking request, track its
              status, and manage your account.
            </p>
          </div>
          <div className="flex shrink-0 flex-wrap gap-3">
            <Link
              to="/user/rooms"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-500 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300/40"
            >
              Browse rooms
              <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link
              to="/user/bookings"
              className="inline-flex items-center justify-center rounded-xl border border-white/20 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/10 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-300/40"
            >
              My bookings
            </Link>
          </div>
        </div>
      </header>

      <nav
        aria-label="User guide sections"
        className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5"
      >
        <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
          On this page
        </p>
        <div className="flex flex-wrap gap-2">
          {[
            ['getting-started', 'Getting started'],
            ['browse-rooms', 'Browse rooms'],
            ['book-a-room', 'Book a room'],
            ['manage-bookings', 'Manage bookings'],
            ['profile-security', 'Profile & security'],
            ['need-help', 'Need help?'],
          ].map(([id, label]) => (
            <a
              key={id}
              href={`#${id}`}
              className="rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-800 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/15"
            >
              {label}
            </a>
          ))}
        </div>
      </nav>

      <section
        id="getting-started"
        aria-labelledby="getting-started-title"
        className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <SectionHeading
          icon={UserPlus}
          eyebrow="01 · Account"
          title="Getting started"
          description="Use your account to access the room booking workspace."
        />
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <UserPlus size={17} className="text-blue-800" aria-hidden="true" />
              Register
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              If you are new, open the registration page, enter the requested
              account details, and submit the form. After registration, sign in
              with your account.
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <LogIn size={17} className="text-blue-800" aria-hidden="true" />
              Log in
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Sign in with your registered email and password. Your user
              dashboard provides links to browse rooms, view bookings, manage
              your profile, and open this guide.
            </p>
          </article>
        </div>
      </section>

      <section
        id="browse-rooms"
        aria-labelledby="browse-rooms-title"
        className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <SectionHeading
          icon={Search}
          eyebrow="02 · Discover"
          title="Browse rooms"
          description="Use the room list to find a space that fits your request."
        />
        <ul className="mt-5 grid gap-3 sm:grid-cols-2">
          <li className="flex gap-3 rounded-xl bg-slate-50 p-4">
            <Search size={18} className="mt-0.5 shrink-0 text-blue-800" aria-hidden="true" />
            <p className="text-sm leading-6 text-slate-600">
              Filter by room type and minimum capacity. The current page has no
              free-text search field; review the matching room cards by name or
              room number.
            </p>
          </li>
          <li className="flex gap-3 rounded-xl bg-slate-50 p-4">
            <MapPin size={18} className="mt-0.5 shrink-0 text-blue-800" aria-hidden="true" />
            <p className="text-sm leading-6 text-slate-600">
              Open room details to review the location, capacity, description,
              images, and listed booked times.
            </p>
          </li>
          <li className="flex gap-3 rounded-xl bg-slate-50 p-4 sm:col-span-2">
            <UsersRound size={18} className="mt-0.5 shrink-0 text-blue-800" aria-hidden="true" />
            <p className="text-sm leading-6 text-slate-600">
              The public list shows rooms marked available. Check the
              availability indicator; if a room becomes unavailable before you
              submit, choose another room or check again later.
            </p>
          </li>
        </ul>
        <Link
          to="/user/rooms"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-800 hover:text-blue-950 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          Go to Browse Rooms
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <section
        id="book-a-room"
        aria-labelledby="book-a-room-title"
        className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <SectionHeading
          icon={CalendarDays}
          eyebrow="03 · Request"
          title="Book a room"
          description="Follow these steps to send a booking request. Submission does not itself confirm the room."
        />
        <ol className="mt-6 space-y-4">
          {bookingSteps.map(({ icon: Icon, title, description }, index) => (
            <li
              key={title}
              className="flex gap-4 rounded-xl border border-slate-200 p-4 sm:p-5"
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-blue-50 text-blue-800">
                <Icon size={19} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-wide text-blue-700">
                  Step {index + 1}
                </p>
                <h3 className="mt-1 font-semibold text-slate-900">{title}</h3>
                <p className="mt-1 text-sm leading-6 text-slate-600">
                  {description}
                </p>
              </div>
            </li>
          ))}
        </ol>
        <div
          role="note"
          className="mt-5 flex gap-3 rounded-xl border border-amber-200 bg-amber-50 p-4 text-sm leading-6 text-amber-950"
        >
          <Clock3 size={19} className="mt-0.5 shrink-0" aria-hidden="true" />
          <p>
            <strong>Important:</strong> A booking request remains pending until
            an administrator approves it. Overlapping pending or approved
            bookings for the same room are not allowed, so select a time that
            does not conflict with an existing booking.
          </p>
        </div>
      </section>

      <section
        id="manage-bookings"
        aria-labelledby="manage-bookings-title"
        className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <SectionHeading
          icon={CheckCircle2}
          eyebrow="04 · Follow up"
          title="Manage bookings"
          description="Visit My Bookings to review requests, filter by status, and cancel eligible bookings."
        />
        <div className="mt-5 overflow-x-auto rounded-xl border border-slate-200">
          <table className="w-full min-w-[34rem] border-collapse text-left text-sm">
            <caption className="sr-only">
              Booking statuses and what they mean
            </caption>
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-600">
              <tr>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Status
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  What it means
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {bookingStatuses.map(({ status, meaning, style }) => (
                <tr key={status}>
                  <th scope="row" className="px-4 py-3 font-medium text-slate-900">
                    <span
                      className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ring-1 ring-inset ${style}`}
                    >
                      {status}
                    </span>
                  </th>
                  <td className="px-4 py-3 leading-6 text-slate-600">
                    {meaning}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-600">
          Pending and approved bookings can be cancelled from My Bookings.
          Rejected and already cancelled bookings do not have a cancellation
          action.
        </p>
        <Link
          to="/user/bookings"
          className="mt-4 inline-flex items-center gap-2 text-sm font-semibold text-blue-800 hover:text-blue-950 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          View My Bookings
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <section
        id="profile-security"
        aria-labelledby="profile-security-title"
        className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <SectionHeading
          icon={ShieldCheck}
          eyebrow="05 · Account"
          title="Profile & security"
          description="Keep your account details current and protect access to your account."
        />
        <div className="mt-5 grid gap-4 sm:grid-cols-3">
          <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <UsersRound size={17} className="text-blue-800" aria-hidden="true" />
              Profile information
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Open My Profile to review your account details and update your
              editable profile information.
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <Camera size={17} className="text-blue-800" aria-hidden="true" />
              Profile photo
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Upload a JPEG, PNG, or WebP image up to 5 MB, or remove your
              current photo from My Profile.
            </p>
          </article>
          <article className="rounded-xl border border-slate-200 bg-slate-50 p-4">
            <div className="flex items-center gap-2 text-sm font-semibold text-slate-900">
              <KeyRound size={17} className="text-blue-800" aria-hidden="true" />
              Password
            </div>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Use Change password on My Profile. Enter your current password
              and choose a new password that you do not use elsewhere.
            </p>
          </article>
        </div>
        <Link
          to="/user/profile"
          className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-blue-800 hover:text-blue-950 focus-visible:rounded-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-500"
        >
          Go to My Profile
          <ArrowRight size={16} aria-hidden="true" />
        </Link>
      </section>

      <section
        id="need-help"
        aria-labelledby="need-help-title"
        className="scroll-mt-24 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6"
      >
        <SectionHeading
          icon={CircleHelp}
          eyebrow="06 · Support"
          title="Need Help?"
          description="Check the guide and your booking details first. For further assistance, consult the university's official communication channels."
        />
        <p className="mt-4 rounded-xl bg-slate-50 p-4 text-sm leading-6 text-slate-600">
          This application does not publish a verified support email address or
          phone number. Please use the current contact details provided through
          official Presidency University channels.
        </p>
      </section>
    </section>
  )
}

export default UserGuide
