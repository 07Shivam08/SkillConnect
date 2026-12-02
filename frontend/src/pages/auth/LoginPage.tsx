import { zodResolver } from '@hookform/resolvers/zod'
import { Eye, EyeOff, Lock, Mail, ShieldCheck, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import { toast } from 'sonner'
import { getErrorMessage } from '../../api/client'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Feedback'
import { TextField } from '../../components/ui/FormControls'
import { useAuth } from '../../context/AuthContext'
import { loginSchema, type LoginValues } from '../../lib/validation'

const DEMO_ACCOUNTS = [
  { label: 'Student demo', icon: UserRound, email: 'student@skillconnect.com', password: 'Student@123' },
  { label: 'Admin demo', icon: ShieldCheck, email: 'admin@skillconnect.com', password: 'Admin@123' },
]

export function LoginPage() {
  const { login, sessionExpired } = useAuth()
  const location = useLocation()
  const state = location.state as { from?: string; loggedOut?: boolean } | null
  const [serverError, setServerError] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<LoginValues>({ resolver: zodResolver(loginSchema), defaultValues: { email: '', password: '' } })

  const onSubmit = async (values: LoginValues) => {
    setServerError(null)
    try {
      const user = await login(values)
      toast.success(`Welcome back, ${user.fullName.split(' ')[0]}!`)
      // <GuestOnly> now redirects to the page the user wanted, or their home page.
    } catch (error) {
      setServerError(getErrorMessage(error, 'Login failed. Please try again.'))
    }
  }

  const fillDemo = (email: string, password: string) => {
    setValue('email', email, { shouldValidate: true })
    setValue('password', password, { shouldValidate: true })
    setServerError(null)
  }

  return (
    <AuthLayout
      title="Welcome back"
      subtitle={
        <>
          New to SkillConnect?{' '}
          <Link to="/register" state={state} className="font-semibold text-brand-600 hover:text-brand-700">
            Create an account
          </Link>
        </>
      }
    >
      <div className="space-y-5">
        {sessionExpired && <Alert tone="info">Your session has expired. Please log in again.</Alert>}
        {state?.from && !sessionExpired && <Alert tone="info">Please log in to continue.</Alert>}
        {serverError && <Alert>{serverError}</Alert>}

        <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
          <TextField
            label="Email"
            type="email"
            autoComplete="email"
            placeholder="you@example.com"
            icon={<Mail />}
            error={errors.email?.message}
            {...register('email')}
          />
          <div className="relative">
            <TextField
              label="Password"
              type={showPassword ? 'text' : 'password'}
              autoComplete="current-password"
              placeholder="Your password"
              icon={<Lock />}
              className="pr-11"
              error={errors.password?.message}
              {...register('password')}
            />
            <button
              type="button"
              onClick={() => setShowPassword((s) => !s)}
              className="absolute right-3 top-[34px] rounded-md p-1 text-ink-400 hover:text-ink-700"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff className="size-4.5" /> : <Eye className="size-4.5" />}
            </button>
          </div>
          <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
            Log in
          </Button>
        </form>

        <div className="relative py-2 text-center">
          <span className="absolute inset-x-0 top-1/2 h-px bg-ink-100" aria-hidden />
          <span className="relative bg-white px-3 text-xs font-medium uppercase tracking-wider text-ink-400">
            Try a demo account
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3">
          {DEMO_ACCOUNTS.map(({ label, icon: Icon, email, password }) => (
            <button
              key={email}
              type="button"
              onClick={() => fillDemo(email, password)}
              className="group flex items-center gap-2.5 rounded-xl border border-ink-200 px-3 py-2.5 text-left transition hover:border-brand-300 hover:bg-brand-50/50"
            >
              <span className="grid size-8 place-items-center rounded-lg bg-ink-100 text-ink-600 transition group-hover:bg-brand-100 group-hover:text-brand-700">
                <Icon className="size-4" />
              </span>
              <span className="text-sm font-medium text-ink-700">{label}</span>
            </button>
          ))}
        </div>
      </div>
    </AuthLayout>
  )
}
