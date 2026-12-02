import { Eye, Pencil, Plus, Search, SearchX, Trash2 } from 'lucide-react'
import { useMemo, useState, type ReactNode } from 'react'
import { Link } from 'react-router'
import { toast } from 'sonner'
import { getErrorMessage } from '../../api/client'
import { coursesApi } from '../../api/courses'
import { enrollmentsApi } from '../../api/enrollments'
import { AdminPageTitle } from '../../components/layout/AdminLayout'
import { CourseCover } from '../../components/course/CourseCover'
import { LevelBadge } from '../../components/ui/Badge'
import { ButtonLink } from '../../components/ui/Button'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { ConfirmDialog } from '../../components/ui/Modal'
import { useAsync } from '../../hooks/useAsync'
import { formatDate, formatFee } from '../../lib/format'
import type { Course } from '../../types'

export function AdminCoursesPage() {
  const courses = useAsync(() => coursesApi.getAll(), [])
  const enrollments = useAsync(() => enrollmentsApi.getAll(), [])
  const [query, setQuery] = useState('')
  const [category, setCategory] = useState('')
  const [toDelete, setToDelete] = useState<Course | null>(null)
  const [deleting, setDeleting] = useState(false)

  const activeCounts = useMemo(() => {
    const map = new Map<number, number>()
    ;(enrollments.data ?? [])
      .filter((e) => e.status === 'ENROLLED')
      .forEach((e) => map.set(e.courseId, (map.get(e.courseId) ?? 0) + 1))
    return map
  }, [enrollments.data])

  const categories = [...new Set((courses.data ?? []).map((c) => c.category))].sort()
  const q = query.trim().toLowerCase()
  const rows = (courses.data ?? []).filter(
    (c) =>
      (!category || c.category === category) &&
      (!q || c.title.toLowerCase().includes(q) || c.trainer.toLowerCase().includes(q) || c.category.toLowerCase().includes(q)),
  )

  const confirmDelete = async () => {
    if (!toDelete) return
    setDeleting(true)
    try {
      await coursesApi.remove(toDelete.id)
      courses.setData((prev) => (prev ?? []).filter((c) => c.id !== toDelete.id))
      toast.success('Course deleted', { description: toDelete.title })
      setToDelete(null)
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete the course.'))
    } finally {
      setDeleting(false)
    }
  }

  const deleteCount = toDelete ? (activeCounts.get(toDelete.id) ?? 0) : 0

  return (
    <>
      <AdminPageTitle
        title="Courses"
        description="Add, edit and remove courses in the catalogue."
        actions={
          <ButtonLink to="/admin/courses/new" icon={<Plus className="size-4" />}>
            Add course
          </ButtonLink>
        }
      />

      <div className="overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-soft">
        {/* Toolbar */}
        <div className="flex flex-col gap-3 border-b border-ink-100 p-4 sm:flex-row sm:items-center sm:justify-between">
          <label className="relative w-full sm:max-w-xs">
            <span className="sr-only">Search courses</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search title, trainer, category"
              className="h-10 w-full rounded-xl border border-ink-200 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
          </label>
          <div className="flex items-center gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              aria-label="Filter by category"
              className="h-10 rounded-xl border border-ink-200 bg-white px-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            >
              <option value="">All categories</option>
              {categories.map((c) => (
                <option key={c}>{c}</option>
              ))}
            </select>
            <span className="whitespace-nowrap text-sm text-ink-500">
              {rows.length} of {courses.data?.length ?? 0}
            </span>
          </div>
        </div>

        {courses.error ? (
          <div className="p-6">
            <ErrorState message={courses.error} onRetry={courses.reload} />
          </div>
        ) : courses.loading && !courses.data ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 5 }, (_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <EmptyState
            className="m-6"
            icon={<SearchX />}
            title={courses.data?.length ? 'No courses match' : 'No courses yet'}
            description={courses.data?.length ? 'Try another search or category.' : 'Add your first course to get started.'}
            action={!courses.data?.length && <ButtonLink to="/admin/courses/new">Add course</ButtonLink>}
          />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="bg-ink-50 text-xs font-semibold uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-5 py-3">Course</th>
                  <th className="px-5 py-3">Category</th>
                  <th className="px-5 py-3">Level</th>
                  <th className="px-5 py-3 text-right">Fee</th>
                  <th className="px-5 py-3 text-right">Enrolled</th>
                  <th className="px-5 py-3">Updated</th>
                  <th className="px-5 py-3 text-right">
                    <span className="sr-only">Actions</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {rows.map((course) => (
                  <tr key={course.id} className="transition hover:bg-ink-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <CourseCover category={course.category} className="hidden size-11 shrink-0 rounded-xl sm:block [&>div:last-child]:hidden" />
                        <div className="min-w-0">
                          <p className="max-w-xs truncate font-semibold text-ink-900">{course.title}</p>
                          <p className="text-xs text-ink-500">
                            {course.trainer} · {course.duration}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-ink-600">{course.category}</td>
                    <td className="px-5 py-3.5">
                      <LevelBadge level={course.level} />
                    </td>
                    <td className="px-5 py-3.5 text-right font-semibold tabular-nums text-ink-900">{formatFee(course.fee)}</td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-ink-700">
                      {enrollments.data ? (activeCounts.get(course.id) ?? 0) : '–'}
                    </td>
                    <td className="whitespace-nowrap px-5 py-3.5 text-ink-500">{formatDate(course.updatedAt)}</td>
                    <td className="px-5 py-3.5">
                      <div className="flex justify-end gap-1">
                        <IconLink to={`/courses/${course.id}`} label={`View ${course.title}`} icon={<Eye className="size-4" />} />
                        <IconLink to={`/admin/courses/${course.id}/edit`} label={`Edit ${course.title}`} icon={<Pencil className="size-4" />} />
                        <button
                          onClick={() => setToDelete(course)}
                          className="rounded-lg p-2 text-ink-500 transition hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Delete ${course.title}`}
                          title="Delete"
                        >
                          <Trash2 className="size-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <ConfirmDialog
        open={toDelete !== null}
        title="Delete this course?"
        message={
          <>
            <strong className="text-ink-900">{toDelete?.title}</strong> will be removed from the catalogue. This cannot be undone.
            {deleteCount > 0 && (
              <span className="mt-2 block font-medium text-rose-600">
                {deleteCount} student{deleteCount === 1 ? ' is' : 's are'} currently enrolled. Their enrollment history is kept.
              </span>
            )}
          </>
        }
        confirmLabel="Delete course"
        loading={deleting}
        onConfirm={confirmDelete}
        onCancel={() => setToDelete(null)}
      />
    </>
  )
}

function IconLink({ to, label, icon }: { to: string; label: string; icon: ReactNode }) {
  return (
    <Link to={to} className="rounded-lg p-2 text-ink-500 transition hover:bg-brand-50 hover:text-brand-700" aria-label={label} title={label.split(' ')[0]}>
      {icon}
    </Link>
  )
}
