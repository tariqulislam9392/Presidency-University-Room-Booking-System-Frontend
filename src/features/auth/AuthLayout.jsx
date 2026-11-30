import { CalendarDays, Clock3, ShieldCheck, Trophy } from 'lucide-react'

function SecurityBuildingIllustration() {
  return (
    <div aria-hidden="true" className="auth-illustration relative w-full max-w-[620px]">
      <svg
        className="block h-auto w-full overflow-visible"
        viewBox="0 0 620 450"
        fill="none"
      >
        <defs>
          <linearGradient id="screen-surface" x1="424" y1="38" x2="564" y2="240">
            <stop stopColor="#183a63" stopOpacity=".96" />
            <stop offset="1" stopColor="#0d1934" stopOpacity=".88" />
          </linearGradient>
          <linearGradient id="building-face" x1="258" y1="150" x2="376" y2="354">
            <stop stopColor="#244b7b" />
            <stop offset="1" stopColor="#101e3c" />
          </linearGradient>
          <linearGradient id="building-side" x1="376" y1="144" x2="510" y2="350">
            <stop stopColor="#1c3c6b" />
            <stop offset="1" stopColor="#0b1731" />
          </linearGradient>
          <linearGradient id="roof-face" x1="267" y1="115" x2="500" y2="211">
            <stop stopColor="#3475ae" />
            <stop offset=".52" stopColor="#1b4777" />
            <stop offset="1" stopColor="#16315d" />
          </linearGradient>
          <linearGradient id="shield-fill" x1="462" y1="246" x2="555" y2="361">
            <stop stopColor="#173b70" />
            <stop offset="1" stopColor="#101a39" />
          </linearGradient>
          <linearGradient id="university-banner-fill" x1="292" y1="110" x2="432" y2="164">
            <stop stopColor="#1d4f84" />
            <stop offset="1" stopColor="#102d52" />
          </linearGradient>
          <radialGradient id="scene-glow">
            <stop stopColor="#00c8ee" stopOpacity=".35" />
            <stop offset="1" stopColor="#0b132b" stopOpacity="0" />
          </radialGradient>
          <filter id="art-glow" x="-40%" y="-40%" width="180%" height="180%">
            <feGaussianBlur stdDeviation="7" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <filter id="window-glow" x="-80%" y="-80%" width="260%" height="260%">
            <feGaussianBlur stdDeviation="2.5" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <ellipse
          className="auth-scene-glow"
          cx="372"
          cy="254"
          rx="232"
          ry="172"
          fill="url(#scene-glow)"
        />
        <g stroke="#38bdf8" strokeOpacity=".22">
          <path d="M37 180v124M83 146v157M129 124v159M176 145v121" />
          <path d="M24 305h178M45 322h126" />
        </g>
        <g className="auth-data-lights" fill="#67e8f9">
          <circle cx="75" cy="102" r="2.5" />
          <circle cx="118" cy="78" r="1.8" />
          <circle cx="160" cy="123" r="2.2" />
          <circle cx="204" cy="90" r="1.7" />
          <circle cx="251" cy="63" r="2" />
          <circle cx="294" cy="97" r="1.8" />
          <circle cx="537" cy="45" r="2.5" />
          <circle cx="585" cy="109" r="1.8" />
          <circle cx="575" cy="194" r="2.2" />
          <circle cx="526" cy="376" r="2" />
          <circle cx="221" cy="354" r="1.8" />
        </g>

        <path
          d="m166 317 203-124 225 126-205 119-223-121Z"
          fill="#0a1730"
          fillOpacity=".85"
          stroke="#38bdf8"
          strokeOpacity=".8"
          strokeWidth="2"
        />
        <path
          d="m166 317 223 121v12l-223-121v-12Z"
          fill="#081329"
          stroke="#2563eb"
          strokeOpacity=".6"
        />
        <path
          d="m389 438 205-119v12l-205 119v-12Z"
          fill="#0b1730"
          stroke="#38bdf8"
          strokeOpacity=".55"
        />
        <path
          d="m195 316 174-106 192 108-172 100-194-102Z"
          fill="#0c1d3d"
          stroke="#2563eb"
          strokeOpacity=".55"
          strokeWidth="2"
        />
        <path d="m226 311 143-86 159 89-141 82-161-85Z" stroke="#38bdf8" strokeOpacity=".32" />

        <g className="auth-screen-art">
          <path
            d="m425 35 143 41v165l-143-42V35Z"
            fill="url(#screen-surface)"
            stroke="#67e8f9"
            strokeOpacity=".85"
            strokeWidth="2.5"
          />
          <path d="m425 58 143 41" stroke="#38bdf8" strokeWidth="3" strokeOpacity=".8" />
          <circle cx="441" cy="47" r="3.5" fill="#fb7185" />
          <circle cx="453" cy="51" r="3.5" fill="#fbbf24" />
          <circle cx="465" cy="54" r="3.5" fill="#34d399" />
          <path d="m442 78 66 19M442 88l51 15M442 101l39 11" stroke="#60a5fa" strokeWidth="3" strokeOpacity=".75" />
          <path
            d="m522 95 29 9v29c0 20-12 34-29 42-16-8-28-22-28-42v-29l28-9Z"
            fill="#102b4c"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          <path d="m510 126 9 9 17-20" stroke="#34d399" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m442 143 45 13M442 155l38 11M442 167l30 9M442 179l24 7" stroke="#38bdf8" strokeWidth="3" strokeOpacity=".6" />
          <path
            className="auth-screen-scan"
            d="m432 132 127 37"
            stroke="#a5f3fc"
            strokeWidth="2"
            strokeOpacity=".75"
          />
        </g>

        <g filter="url(#art-glow)">
          <path
            d="m259 149 119-71 123 70-125 75-117-74Z"
            fill="#1c4979"
            stroke="#7dd3fc"
            strokeWidth="3"
          />
          <path
            d="m259 149 117 74v132l-117-71V149Z"
            fill="url(#building-face)"
            stroke="#60a5fa"
            strokeWidth="2.5"
          />
          <path
            d="m376 223 125-75v133l-125 74V223Z"
            fill="url(#building-side)"
            stroke="#60a5fa"
            strokeWidth="2.5"
          />
          <path
            d="m278 149 100-59 103 58-105 63-98-62Z"
            fill="url(#roof-face)"
            stroke="#67e8f9"
            strokeWidth="2"
          />
          <path
            d="m300 149 78-46 79 45-81 49-76-48Z"
            fill="#2c6196"
            stroke="#38bdf8"
            strokeOpacity=".9"
            strokeWidth="2"
          />
          <path d="m319 149 59-35 59 34-61 37-57-36Z" fill="#3b82b7" fillOpacity=".45" stroke="#7dd3fc" strokeOpacity=".65" />
        </g>

        <g fill="#38bdf8" fillOpacity=".62" stroke="#7dd3fc" strokeWidth="1.5">
          <path d="m278 181 15 9v22l-15-9v-22ZM309 201l15 9v22l-15-9v-22ZM340 221l15 9v22l-15-9v-22Z" />
          <path d="m278 220 15 9v22l-15-9v-22ZM309 240l15 9v22l-15-9v-22ZM340 260l15 9v22l-15-9v-22Z" fillOpacity=".4" />
          <path d="m394 207 18-11v22l-18 11v-22ZM428 187l18-11v22l-18 11v-22ZM462 167l18-11v22l-18 11v-22Z" />
          <path d="m394 247 18-11v22l-18 11v-22ZM428 227l18-11v22l-18 11v-22ZM462 207l18-11v22l-18 11v-22Z" fillOpacity=".4" />
        </g>
        <g filter="url(#window-glow)">
          <g className="auth-lit-windows-static" fill="#fde68a" stroke="#fff1b8" strokeWidth="1.5">
            <path d="m278 181 15 9v22l-15-9v-22Z" />
            <path d="m428 187 18-11v22l-18 11v-22Z" />
          </g>
          <g className="auth-lit-windows-pulse" fill="#fbbf24" stroke="#fef3c7" strokeWidth="1.5">
            <path d="m309 240 15 9v22l-15-9v-22Z" />
            <path d="m462 207 18-11v22l-18 11v-22Z" />
          </g>
        </g>
        <g className="auth-building-banner" filter="url(#art-glow)">
          <path d="M306 154v23M411 154v23" stroke="#7dd3fc" strokeWidth="3" />
          <path d="M302 175h8M407 175h8" stroke="#38bdf8" strokeWidth="5" strokeLinecap="round" />
          <path
            d="m420 110 12 7v44l-12-7v-44Z"
            fill="#0a1a34"
            stroke="#38bdf8"
            strokeWidth="1.5"
          />
          <rect
            x="292"
            y="110"
            width="128"
            height="44"
            rx="4"
            fill="url(#university-banner-fill)"
            stroke="#7dd3fc"
            strokeWidth="2"
          />
          <path d="M299 117h114v30H299z" stroke="#38bdf8" strokeOpacity=".75" />
          <text
            x="323"
            y="130"
            fill="#f8fafc"
            fontFamily="Arial, sans-serif"
            fontSize="9"
            fontWeight="700"
            letterSpacing=".45"
          >
            PRESIDENCY
          </text>
          <text
            x="323"
            y="142"
            fill="#bae6fd"
            fontFamily="Arial, sans-serif"
            fontSize="6.5"
            fontWeight="600"
            letterSpacing="1.1"
          >
            UNIVERSITY
          </text>
        </g>
        <path d="m348 274 28 17v56l-28-17v-56Z" fill="#0b1730" stroke="#67e8f9" strokeWidth="2" />
        <path d="m332 273 44 27M332 282l44 27M349 338l27 16" stroke="#67e8f9" strokeOpacity=".72" strokeWidth="2" />

        <g className="auth-lock-art" filter="url(#art-glow)">
          <path
            d="m194 179 30 14v41c0 28-19 50-45 63-26-13-45-35-45-63v-41l45-17 15 3Z"
            fill="#0c1932"
            stroke="#60a5fa"
            strokeWidth="3"
          />
          <path
            d="m147 219 32 18v41c-26-13-45-35-45-63v-17l13 21Z"
            fill="#16294a"
            fillOpacity=".72"
            stroke="#38bdf8"
            strokeOpacity=".75"
          />
          <path d="M164 232v-11a14 14 0 0 1 28 0v11" stroke="#34d399" strokeWidth="5" strokeLinecap="round" />
          <rect x="158" y="229" width="40" height="34" rx="7" fill="#34d399" />
          <circle cx="178" cy="244" r="3.5" fill="#064e3b" />
          <path d="M178 248v6" stroke="#064e3b" strokeWidth="3.5" strokeLinecap="round" />
        </g>

        <g className="auth-shield-art" filter="url(#art-glow)">
          <path
            d="m518 242 45 19v43c0 31-20 54-45 68-26-14-45-37-45-68v-43l45-19Z"
            fill="url(#shield-fill)"
            stroke="#60a5fa"
            strokeWidth="3"
          />
          <path
            d="m518 259 27 12v31c0 20-11 35-27 45-16-10-28-25-28-45v-31l28-12Z"
            fill="#14508a"
            stroke="#38bdf8"
            strokeWidth="2"
          />
          <path d="m503 302 12 12 24-29" stroke="#34d399" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
    </div>
  )
}

export default function AuthLayout({ title, description, children }) {
  return (
    <main className="auth-page flex min-h-screen items-center justify-center p-4 text-white sm:p-8">
      <div className="auth-layout-grid grid w-full max-w-6xl grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-10">
        <section className="space-y-5 sm:space-y-6 lg:col-span-6">
          <div className="flex items-center gap-4">
            <span className="auth-calendar-logo relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-blue-500 to-blue-700 text-white shadow-lg shadow-blue-600/30 sm:h-16 sm:w-16">
              <CalendarDays size={36} strokeWidth={2} />
              <span className="absolute -bottom-1.5 -right-1.5 flex h-7 w-7 items-center justify-center rounded-full bg-emerald-400 text-slate-950 ring-4 ring-[#0b132b]">
                <Clock3 size={16} strokeWidth={2.5} />
              </span>
            </span>
            <div>
              <h1 className="text-4xl font-extrabold tracking-tight text-white sm:text-5xl">
                WebFusion
              </h1>
              <p className="mt-1 text-[10px] font-semibold uppercase tracking-[0.16em] text-slate-300 sm:text-sm sm:tracking-[0.2em]">
                PU Cyber Security Club
              </p>
            </div>
          </div>

          <p className="max-w-md text-xl font-medium leading-snug text-slate-200 sm:text-2xl">
            Presidency University Room Booking System
          </p>

          <div className="relative">
            <SecurityBuildingIllustration />
            <div className="auth-project-card relative z-10 mt-[-3.5rem] max-w-md rounded-2xl border p-4 shadow-xl backdrop-blur-md sm:p-5">
              <div className="mb-2.5 flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-slate-200">
                <span className="flex h-6 w-6 items-center justify-center rounded-md bg-amber-500/20 text-amber-300">
                  <Trophy size={15} />
                </span>
                <span>Hackathon 2.0 project</span>
              </div>
              <div className="flex items-start gap-3 text-sm leading-relaxed text-slate-300">
                <ShieldCheck
                  size={17}
                  className="mt-0.5 shrink-0 text-blue-400"
                  aria-hidden="true"
                />
                <p>
                  Secure auth, role-based access &amp; automated clash
                  prevention.
                </p>
              </div>
            </div>
          </div>
        </section>

        <section className="flex flex-col items-center lg:col-span-6">
          <div className="auth-card w-full max-w-md rounded-3xl border p-6 shadow-2xl backdrop-blur-xl sm:p-8">
            <h2 className="text-2xl font-bold text-white sm:text-3xl">
              {title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-300">{description}</p>
            <div className="mt-6">{children}</div>
          </div>

          <div className="auth-security-note mt-4 flex w-full max-w-md items-center justify-center gap-2 rounded-xl border px-4 py-3 text-center text-xs text-slate-300">
            <ShieldCheck
              size={16}
              className="shrink-0 text-emerald-300"
              aria-hidden="true"
            />
            <span>Secure sign-in for Presidency University room booking.</span>
          </div>
        </section>
      </div>
    </main>
  )
}
