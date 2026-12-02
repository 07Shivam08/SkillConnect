import clsx from 'clsx'
import type { ReactNode } from 'react'
import { titleCase } from '../../lib/format'
import type { CourseLevel, EnrollmentStatus } from '../../types'

type Tone = 'neutral' | 'brand' | 'success' | 'warning' | 'danger' | 'accent'

const tones: Record<Tone, string> = {
  neutral: 'bg-ink-100 text-ink-700',
  brand: 'bg-brand-50 text-brand-700',
  success: 'bg-emerald-50 text-emerald-700',
  warning: 'bg-amber-50 text-amber-700',
  danger: 'bg-rose-50 text-rose-700',
  accent: 'bg-accent-50 text-accent-600',
}

export function Badge({ tone = 'neutral', className, children }: { tone?: Tone; className?: string; children: ReactNode }) {
  return (
    <span className={clsx('inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-xs font-semibold', tones[tone], className)}>
      {children}
    </span>
  )
}

const levelTone: Record<CourseLevel, Tone> = { BEGINNER: 'success', INTERMEDIATE: 'brand', ADVANCED: 'accent' }

export function LevelBadge({ level }: { level: CourseLevel }) {
  return <Badge tone={levelTone[level]}>{titleCase(level)}</Badge>
}

export function StatusBadge({ status }: { status: EnrollmentStatus }) {
  return status === 'ENROLLED' ? (
    <Badge tone="success">
      <span className="size-1.5 rounded-full bg-emerald-500" aria-hidden />
      Enrolled
    </Badge>
  ) : (
    <Badge tone="neutral">
      <span className="size-1.5 rounded-full bg-ink-400" aria-hidden />
      Cancelled
    </Badge>
  )
}
