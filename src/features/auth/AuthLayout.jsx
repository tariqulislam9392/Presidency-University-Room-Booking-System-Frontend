import {
  Building2,
  CalendarDays,
  Clock3,
  ShieldCheck,
} from 'lucide-react'
import { Link } from 'react-router-dom'

const highlights = [
  { icon: CalendarDays, text: 'Plan meetings and study sessions' },
  { icon: Clock3, text: 'Find a time that works for your group' },
  { icon: ShieldCheck, text: 'A secure space for campus bookings' },
]

export default function AuthLayout({ eyebrow, title, description, children }) {
  return (
    <main className="min-h-screen bg-white text-slate-900">
      <div className="mx-auto grid min-h-screen max-w-[1600px] lg:grid-cols-[1.02fr_0.98fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-gradient-to-br from-[#071a33] via-[#0b2d53] to-[#123f70] px-12 py-10 text-white lg:flex xl:px-16">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-36 -top-40 h-[28rem] w-[28rem] rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full border border-white/10"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute -bottom-48 -left-32 h-[30rem] w-[30rem] rounded-full bg-blue-400/10 blur-3xl"
          />

          <Link
            to="/"
            className="relative inline-flex w-fit items-center gap-3 rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-blue-300"
          >
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
              <Building2 size={24} strokeWidth={1.8} />
            </span>
            <span className="flex flex-col">
              <span className="text-sm font-bold tracking-wide">
                PRESIDENCY UNIVERSITY
              </span>
              <span className="mt-0.5 text-xs text-blue-100/75">
                Room Booking System
              </span>
            </span>
          </Link>

          <div className="relative my-14 max-w-xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-blue-200/20 bg-white/10 px-3.5 py-2 text-xs font-medium text-blue-100">
              <span className="h-1.5 w-1.5 rounded-full bg-sky-300" />
              A better way to use campus spaces
            </div>
            <h1 className="text-4xl font-semibold leading-[1.12] tracking-tight xl:text-5xl">
              Find your space.
              <span className="mt-1 block text-blue-200">
                Make it count.
              </span>
            </h1>
            <p className="mt-5 max-w-md text-base leading-7 text-blue-100/75">
              Bring your campus plans together with a simpler way to discover
              and reserve university rooms.
            </p>

            <ul className="mt-9 space-y-4">
              {highlights.map(({ icon: Icon, text }) => (
                <li
                  key={text}
                  className="flex items-center gap-3 text-sm text-blue-50/90"
                >
                  <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-white/10 text-blue-200">
                    <Icon size={16} strokeWidth={1.8} />
                  </span>
                  {text}
                </li>
              ))}
            </ul>
          </div>

          <div className="relative flex items-center justify-between gap-4 text-xs text-blue-100/60">
            <span>Presidency University</span>
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck size={14} />
              Secure campus access
            </span>
          </div>
        </aside>

        <section className="flex min-h-screen items-center justify-center px-5 py-8 sm:px-8 lg:px-12">
          <div className="w-full max-w-[440px]">
            <Link
              to="/"
              className="mb-10 inline-flex items-center gap-2.5 rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-blue-500 lg:hidden"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-900 text-white">
                <Building2 size={20} />
              </span>
              <span className="flex flex-col">
                <span className="text-xs font-bold tracking-wide text-slate-900">
                  PRESIDENCY UNIVERSITY
                </span>
                <span className="text-xs text-slate-500">Room Booking</span>
              </span>
            </Link>

            <div className="mb-8">
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-blue-700">
                {eyebrow}
              </p>
              <h2 className="mt-3 text-3xl font-semibold tracking-tight text-slate-950 sm:text-[2rem]">
                {title}
              </h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                {description}
              </p>
            </div>

            {children}

            <p className="mt-8 flex items-center justify-center gap-2 text-xs text-slate-400">
              <ShieldCheck size={15} />
              Your university account is protected.
            </p>
          </div>
        </section>
      </div>
    </main>
  )
}
