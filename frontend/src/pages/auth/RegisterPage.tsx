import { zodResolver } from '@hookform/resolvers/zod'
import clsx from 'clsx'
import { Check, Lock, Mail, UserRound } from 'lucide-react'
import { useState } from 'react'
import { useForm } from 'react-hook-form'
import { Link, useLocation } from 'react-router'
import { toast } from 'sonner'
import { getErrorMessage, getFieldErrors } from '../../api/client'
import { AuthLayout } from '../../components/layout/AuthLayout'
import { Button } from '../../components/ui/Button'
import { Alert } from '../../components/ui/Feedback'
import { TextField } from '../../components/ui/FormControls'
import { useAuth } from '../../context/AuthContext'
import { registerSchema, type RegisterValues } from '../../lib/validation'

const PASSWORD_RULES = [
  { label: '8+ characters', test: (p: string) => p.length >= 8 },
  { label: 'A letter', test: (p: string) => /[A-Za-z]/.test(p) },
  { label: 'A number', test: (p: string) => /\d/.test(p) },
]

export function RegisterPage() {
  const { register: registerAccount } = useAuth()
  const location = useLocation()
  const [serverError, setServerError] = useState<string | null>(null)

  const {
    register,
    handleSubmit,
    watch,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: { fullName: '', email: '', password: '', confirmPassword: '' },
  })
  const password = watch('password') ?? ''

  const onSubmit = async ({ fullName, email, password }: RegisterValues) => {
    setServerError(null)
    try {
      const user = await registerAccount({ fullName, email, password })
      toast.success(`Welcome to SkillConnect, ${user.fullName.split(' ')[0]}!`)
    } catch (error) {
      // Show the server's per-field messages next to the fields (e.g. "email already exists").
      const fieldErrors = getFieldErrors(error)
      Object.entries(fieldErrors).forEach(([field, message]) =>
        setError(field as keyof RegisterValues, { message }),
      )
      if (Object.keys(fieldErrors).length === 0) {
        setServerError(getErrorMessage(error, 'Registration failed. Please try again.'))
      }
    }
  }

  return (
    <AuthLayout
      title="Create your account"
      subtitle={
        <>
          Already have an account?{' '}
          <Link to="/login" state={location.state} className="font-semibold text-brand-600 hover:text-brand-700">
            Log in
          </Link>
        </>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-5">
        {serverError && <Alert>{serverError}</Alert>}
        <TextField
          label="Full name"
          autoComplete="name"
          placeholder="e.g. Asha Verma"
          icon={<UserRound />}
          error={errors.fullName?.message}
          {...register('fullName')}
        />
        <TextField
          label="Email"
          type="email"
          autoComplete="email"
          placeholder="you@example.com"
          icon={<Mail />}
          error={errors.email?.message}
          {...register('email')}
        />
        <div className="space-y-2.5">
          <TextField
            label="Password"
            type="password"
            autoComplete="new-password"
            placeholder="Create a password"
            icon={<Lock />}
            error={errors.password?.message}
            {...register('password')}
          />
          <ul className="flex flex-wrap gap-2" aria-label="Password requirements">
            {PASSWORD_RULES.map((rule) => {
              const met = rule.test(password)
              return (
                <li
                  key={rule.label}
                  className={clsx(
                    'flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition-colors',
                    met ? 'bg-emerald-50 text-emerald-700' : 'bg-ink-100 text-ink-500',
                  )}
                >
                  <Check className={clsx('size-3', !met && 'opacity-40')} aria-hidden /> {rule.label}
                </li>
              )
            })}
          </ul>
        </div>
        <TextField
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          placeholder="Type it again"
          icon={<Lock />}
          error={errors.confirmPassword?.message}
          {...register('confirmPassword')}
        />
        <Button type="submit" size="lg" className="w-full" loading={isSubmitting}>
          Create account
        </Button>
        <p className="text-center text-xs text-ink-400">New accounts are created as students.</p>
      </form>
    </AuthLayout>
  )
}
