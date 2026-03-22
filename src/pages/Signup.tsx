import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '@/hooks/useAuth'

export default function Signup() {
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(false)
  const [success, setSuccess] = useState(false)

  const { signUp } = useAuth()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)

    if (password !== confirmPassword) {
      setError('Passwords do not match')
      return
    }

    if (password.length < 6) {
      setError('Password must be at least 6 characters')
      return
    }

    setLoading(true)

    const { error } = await signUp(email, password)

    if (error) {
      setError(error.message)
      setLoading(false)
    } else {
      setSuccess(true)
      setLoading(false)
    }
  }

  if (success) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center p-4">
        <div className="bg-bg-surface rounded-ios shadow-ios p-8 w-full max-w-md
                        dark:shadow-dark-card dark:border dark:border-border text-center">
          <h1 className="text-2xl font-bold text-text-primary tracking-tight">
            Check your email
          </h1>
          <p className="text-text-secondary mt-2">
            We've sent a confirmation link to <strong className="text-text-primary">{email}</strong>
          </p>
          <Link
            to="/login"
            className="inline-block mt-6 text-brand font-medium hover:underline"
          >
            Back to login
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-bg-base flex items-center justify-center p-4">
      <div className="bg-bg-surface rounded-ios shadow-ios p-8 w-full max-w-md
                      dark:shadow-dark-card dark:border dark:border-border">
        <h1 className="text-2xl font-bold text-text-primary tracking-tight text-center">
          Create Account
        </h1>
        <p className="text-text-secondary text-center mt-2">Join your household budget</p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {error && (
            <div className="bg-danger-bg text-danger px-4 py-2 rounded-btn text-sm">
              {error}
            </div>
          )}

          <div>
            <label className="text-[13px] font-medium uppercase tracking-wide text-text-secondary">
              Email
            </label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full mt-1 px-3 py-2 bg-bg-muted border border-border rounded-btn text-text-primary
                         focus:outline-none focus:ring-2 focus:ring-brand"
              placeholder="you@example.com"
            />
          </div>

          <div>
            <label className="text-[13px] font-medium uppercase tracking-wide text-text-secondary">
              Password
            </label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full mt-1 px-3 py-2 bg-bg-muted border border-border rounded-btn text-text-primary
                         focus:outline-none focus:ring-2 focus:ring-brand"
              placeholder="••••••••"
            />
          </div>

          <div>
            <label className="text-[13px] font-medium uppercase tracking-wide text-text-secondary">
              Confirm Password
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
              className="w-full mt-1 px-3 py-2 bg-bg-muted border border-border rounded-btn text-text-primary
                         focus:outline-none focus:ring-2 focus:ring-brand"
              placeholder="••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-brand text-brand-text hover:bg-brand-hover font-semibold px-4 py-2.5 rounded-btn
                       transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? 'Creating account...' : 'Sign Up'}
          </button>
        </form>

        <p className="text-center mt-6 text-text-secondary text-sm">
          Already have an account?{' '}
          <Link to="/login" className="text-brand font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  )
}
