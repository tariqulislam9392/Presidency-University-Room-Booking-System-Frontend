import { useRef, useState } from 'react'
import {
  ArrowRight,
  CheckCircle2,
  Check,
  Circle,
  Eye,
  EyeOff,
  LoaderCircle,
} from 'lucide-react'
import { Link } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext.jsx'
import AuthLayout from './AuthLayout.jsx'

function getErrorMessage(error) {
  const detail = error.response?.data?.detail

  if (typeof detail === 'string') {
    return detail
  }

  if (Array.isArray(detail)) {
    return detail.map((item) => item.msg).filter(Boolean).join(' ')
  }

  return 'We could not create your account. Please try again.'
}

function Register() {
  const { register } = useAuth()
  const [fullName, setFullName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [isRegistered, setIsRegistered] = useState(false)
  const submitInFlight = useRef(false)
  const passwordMatches = confirmPassword.length > 0 && password === confirmPassword
  const passwordsDoNotMatch =
    confirmPassword.length > 0 && password !== confirmPassword
  const passwordLength = Array.from(password).length
  const passwordRequirements = [
    { label: 'At least 8 characters', satisfied: passwordLength >= 8 },
    { label: 'No more than 128 characters', satisfied: passwordLength <= 128 },
    { label: 'At least one uppercase letter (A–Z)', satisfied: /[A-Z]/.test(password) },
    { label: 'At least one lowercase letter (a–z)', satisfied: /[a-z]/.test(password) },
    { label: 'At least one number (0–9)', satisfied: /[0-9]/.test(password) },
    {
      label: 'At least one special character (e.g. !@#$%^&*)',
      satisfied: /[^A-Za-z0-9]/.test(password),
    },
  ]
  const passwordIsValid = passwordRequirements.every(
    (requirement) => requirement.satisfied,
  )

  async function handleSubmit(event) {
    event.preventDefault()
    if (submitInFlight.current) {
      return
    }

    setErrorMessage('')

    const normalizedName = fullName.trim()
    if (normalizedName.length < 2) {
      setErrorMessage('Please enter your full name (at least 2 characters).')
      return
    }

    if (!passwordIsValid) {
      setErrorMessage('Please meet all password requirements.')
      return
    }

    if (password !== confirmPassword) {
      setErrorMessage('Your passwords do not match.')
      return
    }

    setIsSubmitting(true)
    submitInFlight.current = true

    try {
      await register({
        full_name: normalizedName,
        email: email.trim(),
        password,
      })
      setIsRegistered(true)
    } catch (error) {
      setErrorMessage(getErrorMessage(error))
    } finally {
      submitInFlight.current = false
      setIsSubmitting(false)
    }
  }

  return (
    <AuthLayout
      title="Create an account"
      description="Register with your university email to get started."
    >
      {isRegistered ? (
        <div
          role="status"
          className="auth-alert-success rounded-2xl border border-emerald-200 bg-emerald-50 p-5"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2
              size={22}
              className="mt-0.5 shrink-0 text-emerald-600"
            />
            <div>
              <h3 className="text-sm font-semibold text-emerald-100">
                Your account is ready
              </h3>
              <p className="mt-1 text-sm leading-6 text-emerald-800">
                Registration was successful. You can now sign in with your
                university email.
              </p>
            </div>
          </div>
          <Link
            to="/login"
            className="auth-submit mt-5 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3 text-sm font-semibold text-white outline-none transition hover:bg-blue-900 focus-visible:ring-4 focus-visible:ring-blue-500/25"
          >
            Go to sign in
            <ArrowRight size={17} />
          </Link>
        </div>
      ) : (
        <form className="space-y-4" onSubmit={handleSubmit}>
          {errorMessage && (
            <div
              role="alert"
              className="auth-alert auth-alert-error rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm leading-5 text-red-700"
            >
              {errorMessage}
            </div>
          )}

          <div>
            <label
              htmlFor="register-name"
              className="auth-label mb-2 block text-sm font-medium text-slate-700"
            >
              Full name
            </label>
            <input
              id="register-name"
              name="full_name"
              type="text"
              autoComplete="name"
              required
              minLength={2}
              maxLength={100}
              value={fullName}
              onChange={(event) => {
                setFullName(event.target.value)
                setErrorMessage('')
              }}
              placeholder="Your full name"
              className="auth-input w-full rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="auth-label mb-2 block text-sm font-medium text-slate-700"
            >
              University email
            </label>
            <input
              id="register-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(event) => {
                setEmail(event.target.value)
                setErrorMessage('')
              }}
              placeholder="e.g., student@pu.edu.bd"
              className="auth-input w-full rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
            />
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="auth-label mb-2 block text-sm font-medium text-slate-700"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                required
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value)
                  setErrorMessage('')
                }}
                placeholder="At least 8 characters"
                className="auth-input w-full rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3 pr-11 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
              />
              <button
                type="button"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
                onClick={() => setShowPassword((visible) => !visible)}
                className="auth-icon-button absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1.5 text-slate-400 outline-none transition hover:text-slate-700 focus-visible:ring-2 focus-visible:ring-blue-500"
              >
                {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </div>
            <div
              id="register-password-hint"
              className="auth-password-hint mt-2 space-y-1 text-xs text-slate-500"
              aria-live="polite"
            >
              <p>Password requirements:</p>
              {passwordRequirements.map(({ label, satisfied }) => (
                <p key={label} className="flex items-center gap-1.5">
                  {satisfied ? (
                    <Check
                      size={14}
                      aria-hidden="true"
                      className="text-emerald-500"
                    />
                  ) : (
                    <Circle size={12} aria-hidden="true" />
                  )}
                  {label}
                </p>
              ))}
            </div>
          </div>

          <div>
            <label
              htmlFor="register-confirm-password"
              className="auth-label mb-2 block text-sm font-medium text-slate-700"
            >
              Confirm password
            </label>
            <input
              id="register-confirm-password"
              name="confirm_password"
              type="password"
              autoComplete="new-password"
              required
              value={confirmPassword}
              onChange={(event) => {
                setConfirmPassword(event.target.value)
                setErrorMessage('')
              }}
              aria-invalid={passwordsDoNotMatch}
              aria-describedby={
                passwordsDoNotMatch ? 'register-confirm-password-hint' : undefined
              }
              placeholder="Re-enter your password"
              className="auth-input w-full rounded-xl border border-slate-700 bg-slate-900/70 px-4 py-3 text-sm text-white outline-none transition placeholder:text-slate-500 focus:border-blue-500 focus:ring-2 focus:ring-blue-500/30"
            />
            {passwordsDoNotMatch && (
              <p
                id="register-confirm-password-hint"
                role="status"
                className="auth-password-hint mt-2 text-xs text-red-400"
              >
                Passwords do not match.
              </p>
            )}
            {passwordMatches && (
              <p className="auth-password-hint mt-2 flex items-center gap-1.5 text-xs text-emerald-500">
                <Check size={14} aria-hidden="true" />
                Passwords match.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting || !passwordIsValid || !passwordMatches}
            className="auth-submit mt-2 inline-flex w-full items-center justify-center gap-2 rounded-xl bg-blue-800 px-4 py-3.5 text-sm font-semibold text-white shadow-sm shadow-blue-900/15 transition hover:bg-blue-900 focus-visible:outline-none focus-visible:ring-4 focus-visible:ring-blue-500/25 disabled:cursor-not-allowed disabled:opacity-70"
          >
            {isSubmitting ? (
              <>
                <LoaderCircle size={18} className="animate-spin" />
                Creating account...
              </>
            ) : (
              <>
                Sign Up
                <ArrowRight size={17} />
              </>
            )}
          </button>
        </form>
      )}

      {!isRegistered && (
        <p className="auth-account-prompt mt-6 text-center text-sm text-slate-500">
          Already have an account?{' '}
          <Link
            to="/login"
            className="auth-link font-semibold text-blue-800 outline-none hover:text-blue-950 focus-visible:rounded-sm focus-visible:ring-2 focus-visible:ring-blue-500"
          >
            Sign in
          </Link>
        </p>
      )}
    </AuthLayout>
  )
}

export default Register
