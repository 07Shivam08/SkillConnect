import clsx from 'clsx'
import { AlertCircle } from 'lucide-react'
import {
  forwardRef,
  useId,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react'

const controlBase =
  'w-full rounded-xl border bg-white text-ink-900 placeholder:text-ink-400 transition-colors duration-150 ' +
  'focus:outline-none focus:ring-4 disabled:bg-ink-50 disabled:text-ink-400'

function controlState(hasError: boolean) {
  return hasError
    ? 'border-rose-300 focus:border-rose-500 focus:ring-rose-100'
    : 'border-ink-200 hover:border-ink-300 focus:border-brand-500 focus:ring-brand-100'
}

interface FieldProps {
  label: string
  error?: string
  hint?: ReactNode
  /** Optional element shown on the right of the label (e.g. a character counter). */
  aside?: ReactNode
  icon?: ReactNode
}

function FieldShell({
  id,
  label,
  error,
  hint,
  aside,
  required,
  children,
}: FieldProps & { id: string; required?: boolean; children: ReactNode }) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2">
        <label htmlFor={id} className="text-sm font-medium text-ink-700">
          {label}
          {required && <span className="ml-0.5 text-rose-500">*</span>}
        </label>
        {aside}
      </div>
      {children}
      {error ? (
        <p id={`${id}-error`} role="alert" className="flex items-center gap-1.5 text-[13px] text-rose-600">
          <AlertCircle className="size-3.5 shrink-0" aria-hidden />
          {error}
        </p>
      ) : (
        hint && <p className="text-[13px] text-ink-500">{hint}</p>
      )}
    </div>
  )
}

type InputProps = FieldProps & InputHTMLAttributes<HTMLInputElement>

export const TextField = forwardRef<HTMLInputElement, InputProps>(function TextField(
  { label, error, hint, aside, icon, className, id, required, ...rest },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} aside={aside} required={required}>
      <div className="relative">
        {icon && (
          <span className="pointer-events-none absolute inset-y-0 left-3.5 flex items-center text-ink-400 [&>svg]:size-4.5">
            {icon}
          </span>
        )}
        <input
          ref={ref}
          id={fieldId}
          aria-invalid={!!error}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          className={clsx(controlBase, controlState(!!error), 'h-11 px-3.5 text-[15px]', icon && 'pl-10', className)}
          {...rest}
        />
      </div>
    </FieldShell>
  )
})

type TextAreaProps = FieldProps & TextareaHTMLAttributes<HTMLTextAreaElement>

export const TextAreaField = forwardRef<HTMLTextAreaElement, TextAreaProps>(function TextAreaField(
  { label, error, hint, aside, className, id, required, ...rest },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} aside={aside} required={required}>
      <textarea
        ref={ref}
        id={fieldId}
        aria-invalid={!!error}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={clsx(controlBase, controlState(!!error), 'min-h-32 px-3.5 py-3 text-[15px] leading-relaxed', className)}
        {...rest}
      />
    </FieldShell>
  )
})

type SelectProps = FieldProps & SelectHTMLAttributes<HTMLSelectElement>

export const SelectField = forwardRef<HTMLSelectElement, SelectProps>(function SelectField(
  { label, error, hint, aside, className, id, required, children, ...rest },
  ref,
) {
  const autoId = useId()
  const fieldId = id ?? autoId
  return (
    <FieldShell id={fieldId} label={label} error={error} hint={hint} aside={aside} required={required}>
      <select
        ref={ref}
        id={fieldId}
        aria-invalid={!!error}
        aria-describedby={error ? `${fieldId}-error` : undefined}
        className={clsx(controlBase, controlState(!!error), 'h-11 px-3 text-[15px]', className)}
        {...rest}
      >
        {children}
      </select>
    </FieldShell>
  )
})
