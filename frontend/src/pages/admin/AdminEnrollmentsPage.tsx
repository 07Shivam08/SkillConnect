import clsx from 'clsx'
import { ClipboardList, Search, XCircle } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { getErrorMessage } from '../../api/client'
import { enrollmentsApi } from '../../api/enrollments'
import { AdminPageTitle } from '../../components/layout/AdminLayout'
import { StatusBadge } from '../../components/ui/Badge'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { ConfirmDialog } from '../../components/ui/Modal'
import { useAsync } from '../../hooks/useAsync'
import { formatDateTime, formatFee, initials } from '../../lib/format'
import type { Enrollment, EnrollmentStatus } from '../../types'

const FILTERS: { value: EnrollmentStatus | ''; label: string }[] = [
  { value: '', label: 'All' },
  { value: 'ENROLLED', label: 'Active' },
  { value: 'CANCELLED', label: 'Cancelled' },
]

export function AdminEnrollmentsPage() {
  const enrollments = useAsync(() => enrollmentsApi.getAll(), [])
  const [query, setQuery] = useState('')
  const [status, setStatus] = useState<EnrollmentStatus | ''>('')
  const [toCancel, setToCancel] = useState<Enrollment | null>(null)
  const [cancelling, setCancelling] = useState(false)

  const q = query.trim().toLowerCase()
  const all = enrollments.data ?? []
  const rows = all.filter(
    (e) =>
      (!status || e.status === status) &&
      (!q || e.studentName.toLowerCase().includes(q) || e.studentEmail.toLowerCase().includes(q) || e.courseTitle.toLowerCase().includes(q)),
  )

  const confirmCancel = async () => {
    if (!toCancel) return
    setCancelling(true)
    try {
      await enrollmentsApi.cancel(toCancel.id)
      enrollments.setData((prev) => (prev ?? []).map((e) => (e.id === toCancel.id ? { ...e, status: 'CANCELLED' } : e)))
      toast.success('Enrollment cancelled', { description: `${toCancel.studentName} · ${toCancel.courseTitle}` })
      setToCancel(null)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not cancel the enrollment.'))
    } finally {
      setCancelling(false)
    }
  }

  return (
    <>
      <AdminPageTitle title="Enrollments" description="Every enrollment across all courses, newest first." />

      <div className="overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-soft">
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative w-full sm:max-w-xs">
            <span className="sr-only">Search enrollments</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search student or course"
              className="h-10 w-full rounded-xl border border-ink-200 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
          </label>
          <div className="inline-flex rounded-xl bg-ink-100 p-1" role="group" aria-label="Filter by status">
            {FILTERS.map((f) => (
              <button
                key={f.label}
                onClick={() => setStatus(f.value)}
                aria-pressed={status === f.value}
                className={clsx(
                  'rounded-lg px-3.5 py-1.5 text-sm font-medium transition',
                  status === f.value ? 'bg-white text-ink-900 shadow-sm' : 'text-ink-500 hover:text-ink-800',
                )}
              >
                {f.label}
                <span className="ml-1.5 text-xs text-ink-400">{f.value ? all.filter((e) => e.status === f.value).length : all.length}</span>
              </button>
            ))}
          </div>
        </div>

        {enrollments.error ? (
          <div className="p-6">
            <ErrorState message={enrollments.error} onRetry={enrollments.reload} />
          </div>
        ) : enrollments.loading && !enrollments.data ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            className="m-6"
            icon={<ClipboardList />}
            title={all.length ? 'No enrollments match' : 'No enrollments yet'}
            description={all.length ? 'Try another search or status.' : 'When students enroll in courses, they will appear here.'}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-ink-50 text-xs font-semibold uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-5 py-3">Student</th>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3 text-right">Fee</th>
                  <th className="px-5 py-3">Enrolled on</th>
                  <th className="px-5 py-3">Status</th>
                  <th className="px-5 py-3 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {rows.map((e) => (
                  <tr key={e.id} className="transition hover:bg-ink-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-brand-50 text-xs font-bold text-brand-700">
                          {initials(e.studentName)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink-900">{e.studentName}</p>
                          <p className="truncate text-xs text-ink-500">{e.studentEmail}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {e.course ? (
                        <Link to={`/courses/${e.courseId}`} className="font-medium text-ink-800 hover:text-brand-700">
                          {e.courseTitle}
                        </Link>
                      ) : (
                        <span className="text-ink-500">
                          {e.courseTitle} <span className="text-xs text-amber-700">(deleted)</span>
                        </span>
                      )}
                      {e.course && <p className="text-xs text-ink-500">{e.course.category}</p>}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-ink-700">{e.course ? formatFee(e.course.fee) : '–'}</td>
                    <td className="px-5 py-3.5 text-ink-500">{formatDateTime(e.enrollmentDate)}</td>
                    <td className="px-5 py-3.5">
                      <StatusBadge status={e.status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      {e.status === 'ENROLLED' && (
                        <button
                          onClick={() => setToCancel(e)}
                          className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-600 transition hover:bg-rose-50"
                        >
                          <XCircle className="size-3.5" /> Cancel
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={toCancel !== null}
        title="Cancel this enrollment?"
        message={
          <>
            <strong className="text-ink-900">{toCancel?.studentName}</strong> will be removed from{' '}
            <strong className="text-ink-900">{toCancel?.courseTitle}</strong>.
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
