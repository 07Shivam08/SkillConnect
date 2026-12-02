import {
  ArrowLeft,
  BarChart3,
  CalendarCheck,
  CheckCircle2,
  Clock,
  FolderOpen,
  GraduationCap,
  Pencil,
  ShieldCheck,
  UserRound,
} from 'lucide-react'
import { useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router'
import { toast } from 'sonner'
import { getErrorMessage, getStatus } from '../../api/client'
import { coursesApi } from '../../api/courses'
import { enrollmentsApi } from '../../api/enrollments'
import { CourseCard } from '../../components/course/CourseCard'
import { CourseCover } from '../../components/course/CourseCover'
import { Button, ButtonLink } from '../../components/ui/Button'
import { LevelBadge } from '../../components/ui/Badge'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { useAuth } from '../../context/AuthContext'
import { useAsync } from '../../hooks/useAsync'
import { formatDate, formatFee, titleCase } from '../../lib/format'
import type { Course, EnrollmentCheck } from '../../types'

export function CourseDetailsPage() {
  const { id } = useParams()
  const courseId = Number(id)
  const { user } = useAuth()

  const course = useAsync(() => coursesApi.getById(courseId), [courseId])
  const notFound = course.error && course.error.includes('not found')

  if (Number.isNaN(courseId) || notFound) {
    return (
      <div className="mx-auto max-w-2xl px-4 py-24">
        <EmptyState
          icon={<FolderOpen />}
          title="This course doesn’t exist"
          description="It may have been removed by an administrator."
          action={<ButtonLink to="/courses">Browse all courses</ButtonLink>}
        />
      </div>
    )
  }

  return (
    <>
      <section className="relative overflow-hidden bg-ink-950">
        <div className="bg-grid absolute inset-0" aria-hidden />
        <div className="absolute -left-20 top-0 size-96 rounded-full bg-brand-600/30 blur-[120px]" aria-hidden />
        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
          <Link to="/courses" className="inline-flex items-center gap-1.5 text-sm font-medium text-ink-300 hover:text-white">
            <ArrowLeft className="size-4" /> All courses
          </Link>
          {course.data ? (
            <div className="mt-8 max-w-3xl animate-fade-up lg:pr-[360px] lg:max-w-none">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-bold uppercase tracking-wide text-white ring-1 ring-white/15">
                  {course.data.category}
                </span>
                <LevelBadge level={course.data.level} />
              </div>
              <h1 className="mt-4 text-balance text-3xl font-bold leading-tight text-white sm:text-4xl lg:text-[2.75rem]">
                {course.data.title}
              </h1>
              <div className="mt-6 flex flex-wrap gap-x-7 gap-y-3 text-sm text-ink-300">
                <span className="flex items-center gap-2">
                  <UserRound className="size-4 text-brand-300" /> Taught by <strong className="text-white">{course.data.trainer}</strong>
                </span>
                <span className="flex items-center gap-2">
                  <Clock className="size-4 text-brand-300" /> {course.data.duration}
                </span>
                <span className="flex items-center gap-2">
                  <CalendarCheck className="size-4 text-brand-300" /> Updated {formatDate(course.data.updatedAt)}
                </span>
              </div>
            </div>
          ) : (
            !course.error && (
              <div className="mt-8 max-w-2xl space-y-4">
                <Skeleton className="h-6 w-40 bg-white/10" />
                <Skeleton className="h-11 w-full bg-white/10" />
                <Skeleton className="h-5 w-2/3 bg-white/10" />
              </div>
            )
          )}
        </div>
      </section>

      <div className="mx-auto max-w-7xl px-4 pb-20 sm:px-6 lg:px-8">
        {course.error ? (
          <div className="pt-10">
            <ErrorState message={course.error} onRetry={course.reload} />
          </div>
        ) : (
          <div className="grid gap-10 lg:grid-cols-[1fr_340px]">
            {/* Main content */}
            <div className="order-2 pt-10 lg:order-1">
              {course.data ? <CourseBody course={course.data} /> : <Skeleton className="h-64 w-full" />}
            </div>

            {/* Enroll card */}
            <aside className="order-1 lg:order-2">
              <div className="-mt-10 lg:sticky lg:top-24 lg:-mt-44">
                {course.data ? (
                  <EnrollCard course={course.data} />
                ) : (
                  <Skeleton className="h-96 w-full rounded-2xl" />
                )}
              </div>
            </aside>
          </div>
        )}

        {course.data && <RelatedCourses course={course.data} />}
        {!user && course.data && (
          <p className="mt-12 text-center text-sm text-ink-500">
            Students can enroll after logging in. <Link to="/register" className="font-semibold text-brand-600">Create a free account</Link>
          </p>
        )}
      </div>
    </>
  )
}

function CourseBody({ course }: { course: Course }) {
  const facts = [
    { icon: Clock, label: 'Duration', value: course.duration },
    { icon: BarChart3, label: 'Level', value: titleCase(course.level) },
    { icon: UserRound, label: 'Trainer', value: course.trainer },
    { icon: FolderOpen, label: 'Category', value: course.category },
  ]
  return (
    <div className="animate-fade-up space-y-10">
      <section>
        <h2 className="text-xl font-bold">About this course</h2>
        <p className="mt-4 whitespace-pre-line text-[15px] leading-7 text-ink-600">{course.description}</p>
      </section>

      <section>
        <h2 className="text-xl font-bold">At a glance</h2>
        <dl className="mt-4 grid gap-3 sm:grid-cols-2">
          {facts.map(({ icon: Icon, label, value }) => (
            <div key={label} className="flex items-center gap-4 rounded-2xl border border-ink-200/80 bg-white p-4">
              <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-600">
                <Icon className="size-5" aria-hidden />
              </span>
              <div className="min-w-0">
                <dt className="text-xs font-medium uppercase tracking-wide text-ink-400">{label}</dt>
                <dd className="truncate font-semibold text-ink-900">{value}</dd>
              </div>
            </div>
          ))}
        </dl>
      </section>

      <section className="rounded-2xl border border-ink-200/80 bg-white p-6">
        <h2 className="text-lg font-bold">What’s included</h2>
        <ul className="mt-4 grid gap-3 text-sm text-ink-600 sm:grid-cols-2">
          {['Live sessions with the trainer', 'Hands-on exercises and a final project', 'Course material to keep', 'Certificate of completion'].map(
            (item) => (
              <li key={item} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 size-4.5 shrink-0 text-emerald-500" aria-hidden /> {item}
              </li>
            ),
          )}
        </ul>
      </section>
    </div>
  )
}

/** Fee and the enroll button, which changes depending on who is looking at the page. */
function EnrollCard({ course }: { course: Course }) {
  const { user, isStudent, isAdmin } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [enrolling, setEnrolling] = useState(false)

  const check = useAsync<EnrollmentCheck | null>(
    () => (isStudent ? enrollmentsApi.check(course.id) : Promise.resolve(null)),
    [course.id, isStudent],
  )
  const enrolled = check.data?.enrolled === true
  const previouslyCancelled = check.data?.status === 'CANCELLED'

  const enroll = async () => {
    setEnrolling(true)
    try {
      await enrollmentsApi.enroll(course.id)
      check.setData((prev) => ({ ...(prev as EnrollmentCheck), enrolled: true, status: 'ENROLLED' }))
      toast.success('You’re enrolled!', {
        description: course.title,
        action: { label: 'My Learning', onClick: () => navigate('/my-enrollments') },
      })
    } catch (error) {
      if (getStatus(error) === 409) {
        check.reload()
        toast.info('You are already enrolled in this course.')
      } else {
        toast.error(getErrorMessage(error, 'Enrollment failed. Please try again.'))
      }
    } finally {
      setEnrolling(false)
    }
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-lift">
      <CourseCover category={course.category} className="h-40" iconSize="lg" />
      <div className="p-6">
        <p className="text-sm text-ink-500">Course fee</p>
        <p className="font-display text-4xl font-extrabold tracking-tight text-ink-900">{formatFee(course.fee)}</p>

        <div className="mt-6 space-y-3">
          {!user && (
            <Button
              size="lg"
              className="w-full"
              onClick={() => navigate('/login', { state: { from: location.pathname } })}
            >
              Log in to enroll
            </Button>
          )}

          {isAdmin && (
            <>
              <ButtonLink to={`/admin/courses/${course.id}/edit`} size="lg" variant="outline" className="w-full" icon={<Pencil className="size-4" />}>
                Edit this course
              </ButtonLink>
              <p className="flex items-center gap-2 text-xs text-ink-500">
                <ShieldCheck className="size-4 text-brand-600" /> You are viewing as an admin. Only students can enroll.
              </p>
            </>
          )}

          {isStudent &&
            (check.loading && !check.data ? (
              <Skeleton className="h-12 w-full rounded-xl" />
            ) : enrolled ? (
              <>
                <div className="flex items-center gap-3 rounded-xl bg-emerald-50 px-4 py-3 text-sm font-semibold text-emerald-700">
                  <CheckCircle2 className="size-5" /> You’re enrolled in this course
                </div>
                <ButtonLink to="/my-enrollments" variant="outline" className="w-full" icon={<GraduationCap className="size-4" />}>
                  Go to My Learning
                </ButtonLink>
              </>
            ) : (
              <Button size="lg" className="w-full" onClick={enroll} loading={enrolling}>
                {previouslyCancelled ? 'Enroll again' : 'Enroll now'}
              </Button>
            ))}
        </div>

        <ul className="mt-6 space-y-2.5 border-t border-ink-100 pt-5 text-sm text-ink-600">
          <li className="flex items-center gap-2.5">
            <Clock className="size-4 text-ink-400" /> {course.duration} of guided learning
          </li>
          <li className="flex items-center gap-2.5">
            <UserRound className="size-4 text-ink-400" /> Trainer: {course.trainer}
          </li>
          <li className="flex items-center gap-2.5">
            <BarChart3 className="size-4 text-ink-400" /> {titleCase(course.level)} level
          </li>
        </ul>
      </div>
    </div>
  )
}

function RelatedCourses({ course }: { course: Course }) {
  const related = useAsync(() => coursesApi.search({ category: course.category }), [course.category])
  const others = (related.data ?? []).filter((c) => c.id !== course.id).slice(0, 3)
  if (others.length === 0) return null
  return (
    <section className="mt-16 border-t border-ink-200/70 pt-12">
      <h2 className="text-2xl font-bold">More in {course.category}</h2>
      <div className="mt-6 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {others.map((c) => (
          <CourseCard key={c.id} course={c} />
        ))}
      </div>
    </section>
  )
}
