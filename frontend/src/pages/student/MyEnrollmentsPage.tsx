import clsx from 'clsx'
import { BookOpen, CalendarDays, Clock, GraduationCap, Layers, UserRound, Wallet, XCircle } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { getErrorMessage } from '../../api/client'
import { enrollmentsApi } from '../../api/enrollments'
import { CourseCover } from '../../components/course/CourseCover'
import { PageHeader } from '../../components/layout/PageHeader'
import { LevelBadge, StatusBadge } from '../../components/ui/Badge'
import { Button, ButtonLink } from '../../components/ui/Button'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { ConfirmDialog } from '../../components/ui/Modal'
import { useAuth } from '../../context/AuthContext'
import { useAsync } from '../../hooks/useAsync'
import { formatDate, formatFee } from '../../lib/format'
import type { Enrollment } from '../../types'

type Tab = 'ENROLLED' | 'CANCELLED' | 'ALL'

export function MyEnrollmentsPage() {
  const { user } = useAuth()
  const enrollments = useAsync(() => enrollmentsApi.byStudent(user!.id), [user?.id])
  const [tab, setTab] = useState<Tab>('ENROLLED')
  const [toCancel, setToCancel] = useState<Enrollment | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const all = enrollments.data ?? []
  const active = all.filter((e) => e.status === 'ENROLLED')
  const visible = tab === 'ALL' ? all : all.filter((e) => e.status === tab)

  const stats = useMemo(
    () => [
      { icon: GraduationCap, label: 'Active courses', value: String(active.length) },
      { icon: Layers, label: 'Categories', value: String(new Set(active.map((e) => e.course?.category).filter(Boolean)).size) },
      { icon: Wallet, label: 'Total course fees', value: formatFee(active.reduce((sum, e) => sum + (e.course?.fee ?? 0), 0)) },
    ],
    [active],
  )

  const confirmCancel = async () => {
    if (!toCancel) return
    setCancelling(true)
    try {
      await enrollmentsApi.cancel(toCancel.id)
      enrollments.setData((prev) =>
        (prev ?? []).map((e) => (e.id === toCancel.id ? { ...e, status: 'CANCELLED' } : e)),
      )
      toast.success('Enrollment cancelled', { description: toCancel.courseTitle })
      setToCancel(null)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not cancel the enrollment.'))
    } finally {
      setCancelling(false)
    }
  }

  const tabs: { key: Tab; label: string; count: number }[] = [
    { key: 'ENROLLED', label: 'Active', count: active.length },
    { key: 'CANCELLED', label: 'Cancelled', count: all.length - active.length },
    { key: 'ALL', label: 'All', count: all.length },
  ]

  return (
    <>
      <PageHeader
        eyebrow="My Learning"
        title={`Hi ${user?.fullName.split(' ')[0]}, here are your courses`}
        description="Every course you enroll in shows up here. Open one to see the details, or cancel if your plans change."
      >
        <dl className="mt-8 grid max-w-3xl grid-cols-1 gap-3 sm:grid-cols-3">
          {stats.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-3 rounded-2xl border border-white/10 bg-white/5 p-4 backdrop-blur">
              <span className="grid size-10 place-items-center rounded-xl bg-brand-500/20 text-brand-200">
                <Icon className="size-5" aria-hidden />
              </span>
              <div>
                <dt className="text-xs text-ink-300">{label}</dt>
                <dd className="font-display text-xl font-bold text-white">{enrollments.loading ? '–' : value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="inline-flex rounded-xl border border-ink-200 bg-white p-1" role="tablist" aria-label="Filter enrollments">
            {tabs.map((t) => (
              <button
                key={t.key}
                role="tab"
                aria-selected={tab === t.key}
                onClick={() => setTab(t.key)}
                className={clsx(
                  'flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition',
                  tab === t.key ? 'bg-ink-900 text-white shadow-sm' : 'text-ink-600 hover:text-ink-900',
                )}
              >
                {t.label}
                <span className={clsx('rounded-md px-1.5 text-xs', tab === t.key ? 'bg-white/20' : 'bg-ink-100')}>{t.count}</span>
              </button>
            ))}
          </div>
          <ButtonLink to="/courses" variant="outline" icon={<BookOpen className="size-4" />}>
            Browse more courses
          </ButtonLink>
        </div>

        <div className="mt-6 space-y-4">
          {enrollments.error ? (
            <ErrorState message={enrollments.error} onRetry={enrollments.reload} />
          ) : enrollments.loading && !enrollments.data ? (
            Array.from({ length: 3 }, (_, i) => <Skeleton key={i} className="h-36 w-full rounded-2xl" />)
          ) : visible.length === 0 ? (
            <EmptyState
              icon={<GraduationCap />}
              title={tab === 'CANCELLED' ? 'No cancelled enrollments' : 'You haven’t enrolled in any courses yet'}
              description={tab === 'CANCELLED' ? 'Courses you cancel will appear here.' : 'Find a course you like and enroll in one click.'}
              action={tab !== 'CANCELLED' && <ButtonLink to="/courses">Explore courses</ButtonLink>}
            />
          ) : (
            visible.map((enrollment) => (
              <EnrollmentRow key={enrollment.id} enrollment={enrollment} onCancel={() => setToCancel(enrollment)} />
            ))
          )}
        </div>
      </div>

      <ConfirmDialog
        open={toCancel !== null}
        title="Cancel this enrollment?"
        message={
          <>
            You will be removed from <strong className="text-ink-900">{toCancel?.courseTitle}</strong>. You can enroll again later.
          </>
        }
        confirmLabel="Cancel enrollment"
        loading={cancelling}
        onConfirm={confirmCancel}
        onCancel={() => setToCancel(null)}
      />
    </>
  )
}

function EnrollmentRow({ enrollment, onCancel }: { enrollment: Enrollment; onCancel: () => void }) {
  const { course } = enrollment
  const cancelled = enrollment.status === 'CANCELLED'
  return (
    <article
      className={clsx(
        'flex animate-fade-up flex-col overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-soft sm:flex-row',
        cancelled && 'opacity-75',
      )}
    >
      <CourseCover category={course?.category ?? 'Other'} className="h-28 shrink-0 sm:h-auto sm:w-48" />
      <div className="flex flex-1 flex-col gap-4 p-5 md:flex-row md:items-center">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <StatusBadge status={enrollment.status} />
            {course && <LevelBadge level={course.level} />}
            {course && <span className="text-xs font-semibold uppercase tracking-wide text-ink-400">{course.category}</span>}
          </div>
          <h3 className="mt-2 truncate text-lg font-semibold">
            {course ? (
              <Link to={`/courses/${enrollment.courseId}`} className="hover:text-brand-700">
                {enrollment.courseTitle}
              </Link>
            ) : (
              enrollment.courseTitle
            )}
          </h3>
          {course ? (
            <div className="mt-2 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-ink-500">
              <span className="flex items-center gap-1.5">
                <UserRound className="size-4" aria-hidden /> {course.trainer}
              </span>
              <span className="flex items-center gap-1.5">
                <Clock className="size-4" aria-hidden /> {course.duration}
              </span>
              <span className="flex items-center gap-1.5">
                <CalendarDays className="size-4" aria-hidden /> Enrolled {formatDate(enrollment.enrollmentDate)}
              </span>
            </div>
          ) : (
            <p className="mt-2 text-sm text-amber-700">This course is no longer offered. Your enrollment record is kept.</p>
          )}
        </div>
        <div className="flex shrink-0 items-center gap-2">
          {course && (
            <ButtonLink to={`/courses/${enrollment.courseId}`} variant="secondary" size="sm">
              View course
            </ButtonLink>
          )}
          {!cancelled && (
            <Button variant="ghost" size="sm" onClick={onCancel} icon={<XCircle className="size-4" />} className="text-rose-600 hover:bg-rose-50 hover:text-rose-700">
              Cancel
            </Button>
          )}
        </div>
      </div>
    </article>
  )
}
