import { ArrowRight, BookOpen, ClipboardList, FolderOpen, Plus, Users } from 'lucide-react'
import { Link } from 'react-router'
import { usersApi } from '../../api/auth'
import { coursesApi } from '../../api/courses'
import { enrollmentsApi } from '../../api/enrollments'
import { AdminPageTitle } from '../../components/layout/AdminLayout'
import { StatusBadge } from '../../components/ui/Badge'
import { ButtonLink } from '../../components/ui/Button'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { useAuth } from '../../context/AuthContext'
import { useAsync } from '../../hooks/useAsync'
import { formatDateTime, initials } from '../../lib/format'
import type { Course, Enrollment } from '../../types'

/** One request per service, all in parallel. */
async function loadDashboard() {
  const [courses, enrollments, enrollmentStats, userStats] = await Promise.all([
    coursesApi.getAll(),
    enrollmentsApi.getAll(),
    enrollmentsApi.stats(),
    usersApi.stats(),
  ])
  return { courses, enrollments, enrollmentStats, userStats }
}

export function AdminDashboardPage() {
  const { user } = useAuth()
  const { data, error, loading, reload } = useAsync(loadDashboard, [])

  const stats = data
    ? [
        { label: 'Courses', value: data.courses.length, hint: `${new Set(data.courses.map((c) => c.category)).size} categories`, icon: BookOpen, to: '/admin/courses' },
        { label: 'Active enrollments', value: data.enrollmentStats.activeEnrollments, hint: `${data.enrollmentStats.cancelledEnrollments} cancelled`, icon: ClipboardList, to: '/admin/enrollments' },
        { label: 'Students', value: data.userStats.students, hint: `${data.enrollmentStats.studentsEnrolled} with an active enrollment`, icon: Users, to: '/admin/students' },
        { label: 'Categories', value: new Set(data.courses.map((c) => c.category)).size, hint: 'across the catalogue', icon: FolderOpen, to: '/admin/courses' },
      ]
    : []

  return (
    <>
      <AdminPageTitle
        title="Dashboard"
        description={`Welcome back, ${user?.fullName ?? 'Admin'}. Here’s what is happening on SkillConnect today.`}
        actions={
          <ButtonLink to="/admin/courses/new" icon={<Plus className="size-4" />}>
            Add course
          </ButtonLink>
        }
      />

      {error ? (
        <ErrorState message={error} onRetry={reload} />
      ) : (
        <div className="space-y-8">
          {/* Stat tiles */}
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {loading && !data
              ? Array.from({ length: 4 }, (_, i) => <Skeleton key={i} className="h-32 rounded-2xl" />)
              : stats.map(({ label, value, hint, icon: Icon, to }) => (
                  <Link
                    key={label}
                    to={to}
                    className="group rounded-2xl border border-ink-200/80 bg-white p-5 shadow-soft transition hover:-translate-y-0.5 hover:shadow-lift"
                  >
                    <div className="flex items-center justify-between">
                      <p className="text-sm font-medium text-ink-500">{label}</p>
                      <span className="grid size-9 place-items-center rounded-xl bg-brand-50 text-brand-600 transition group-hover:bg-brand-600 group-hover:text-white">
                        <Icon className="size-4.5" aria-hidden />
                      </span>
                    </div>
                    <p className="mt-3 font-display text-3xl font-bold text-ink-900">{value}</p>
                    <p className="mt-1 text-xs text-ink-500">{hint}</p>
                  </Link>
                ))}
          </div>

          <div className="grid gap-6 xl:grid-cols-[1.1fr_1fr]">
            <PopularCourses courses={data?.courses} enrollments={data?.enrollments} />
            <RecentEnrollments enrollments={data?.enrollments} />
          </div>
        </div>
      )}
    </>
  )
}

/**
 * Ranked horizontal bars: active enrollments per course (top 6).
 * Single series -> one hue, no legend; values are written as text beside each bar.
 */
function PopularCourses({ courses, enrollments }: { courses?: Course[]; enrollments?: Enrollment[] }) {
  if (!courses || !enrollments) return <Skeleton className="h-80 rounded-2xl" />

  const counts = new Map<number, number>()
  enrollments.filter((e) => e.status === 'ENROLLED').forEach((e) => counts.set(e.courseId, (counts.get(e.courseId) ?? 0) + 1))
  const rows = courses
    .map((c) => ({ id: c.id, title: c.title, category: c.category, count: counts.get(c.id) ?? 0 }))
    .sort((a, b) => b.count - a.count || a.title.localeCompare(b.title))
    .slice(0, 6)
  const max = Math.max(1, ...rows.map((r) => r.count))

  return (
    <section className="rounded-2xl border border-ink-200/80 bg-white p-6 shadow-soft">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Most popular courses</h2>
          <p className="text-sm text-ink-500">Active enrollments per course</p>
        </div>
        <Link to="/admin/courses" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
          All courses
        </Link>
      </div>
      {counts.size === 0 ? (
        <p className="mt-10 pb-6 text-center text-sm text-ink-500">No enrollments yet. They will show up here as students join courses.</p>
      ) : (
        <ol className="mt-6 space-y-4" aria-label="Active enrollments per course">
          {rows.map((row) => (
            <li key={row.id} className="group" title={`${row.title}: ${row.count} active enrollment${row.count === 1 ? '' : 's'}`}>
              <div className="mb-1.5 flex items-baseline justify-between gap-3 text-sm">
                <Link to={`/courses/${row.id}`} className="truncate font-medium text-ink-800 hover:text-brand-700">
                  {row.title}
                </Link>
                <span className="shrink-0 font-semibold tabular-nums text-ink-900">{row.count}</span>
              </div>
              <div className="h-2.5 rounded-full bg-ink-100">
                <div
                  className="h-full rounded-full bg-brand-500 transition-all duration-500 group-hover:bg-brand-600"
                  style={{ width: `${row.count === 0 ? 0 : Math.max((row.count / max) * 100, 3)}%` }}
                />
              </div>
            </li>
          ))}
        </ol>
      )}
    </section>
  )
}

function RecentEnrollments({ enrollments }: { enrollments?: Enrollment[] }) {
  if (!enrollments) return <Skeleton className="h-80 rounded-2xl" />
  const recent = enrollments.slice(0, 6)
  return (
    <section className="rounded-2xl border border-ink-200/80 bg-white p-6 shadow-soft">
      <div className="flex items-baseline justify-between gap-4">
        <div>
          <h2 className="text-lg font-semibold">Recent enrollments</h2>
          <p className="text-sm text-ink-500">Latest activity across all courses</p>
        </div>
        <Link to="/admin/enrollments" className="flex items-center gap-1 text-sm font-semibold text-brand-600 hover:text-brand-700">
          View all <ArrowRight className="size-4" />
        </Link>
      </div>
      {recent.length === 0 ? (
        <EmptyState className="mt-6 border-none py-8" title="No enrollments yet" />
      ) : (
        <ul className="mt-4 divide-y divide-ink-100">
          {recent.map((e) => (
            <li key={e.id} className="flex items-center gap-3 py-3">
              <span className="grid size-9 shrink-0 place-items-center rounded-full bg-ink-100 text-xs font-bold text-ink-700">
                {initials(e.studentName)}
              </span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm">
                  <span className="font-semibold text-ink-900">{e.studentName}</span>
                  <span className="text-ink-500"> enrolled in </span>
                  <span className="font-medium text-ink-800">{e.courseTitle}</span>
                </p>
                <p className="text-xs text-ink-400">{formatDateTime(e.enrollmentDate)}</p>
              </div>
              <StatusBadge status={e.status} />
            </li>
          ))}
        </ul>
      )}
    </section>
  )
}
