import { ArrowRight, BadgeCheck, CheckCircle2, Clock, Layers, Search, Sparkles, UserPlus } from 'lucide-react'
import { useState, type FormEvent } from 'react'
import type { Course } from '../types'
import { CourseCover } from '../components/course/CourseCover'
import { formatFee } from '../lib/format'
import { Link, useNavigate } from 'react-router'
import { coursesApi } from '../api/courses'
import { CourseCard, CourseCardSkeleton } from '../components/course/CourseCard'
import { ButtonLink } from '../components/ui/Button'
import { ErrorState } from '../components/ui/Feedback'
import { useAuth } from '../context/AuthContext'
import { useAsync } from '../hooks/useAsync'
import { getCategoryStyle } from '../lib/categories'

const STEPS = [
  { icon: UserPlus, title: 'Create your account', text: 'Sign up in under a minute. All you need is an email address.' },
  { icon: Search, title: 'Find your course', text: 'Search by name or browse by category and level to find the right fit.' },
  { icon: BadgeCheck, title: 'Enroll and start', text: 'Enroll in one click. Every course you join appears in My Learning.' },
]

export function HomePage() {
  const navigate = useNavigate()
  const { user, isAdmin } = useAuth()
  const [query, setQuery] = useState('')
  const courses = useAsync(() => coursesApi.getAll(), [])

  const categories = [...new Set((courses.data ?? []).map((c) => c.category))]
  const countFor = (category: string) => (courses.data ?? []).filter((c) => c.category === category).length
  const featured = (courses.data ?? []).slice(0, 6)

  const onSearch = (e: FormEvent) => {
    e.preventDefault()
    navigate(query.trim() ? `/courses?keyword=${encodeURIComponent(query.trim())}` : '/courses')
  }

  return (
    <>
      {/* ---------- Hero ---------- */}
      <section className="relative overflow-hidden bg-ink-950 text-white">
        <div className="bg-grid absolute inset-0" aria-hidden />
        <div className="absolute -top-40 left-1/4 size-[36rem] rounded-full bg-brand-600/35 blur-[140px]" aria-hidden />
        <div className="absolute -bottom-40 right-0 size-[26rem] rounded-full bg-accent-500/20 blur-[130px]" aria-hidden />

        <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-4 pb-24 pt-20 sm:px-6 lg:grid-cols-[1.15fr_0.85fr] lg:px-8 lg:pb-28 lg:pt-24">
          <div className="max-w-3xl animate-fade-up">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3.5 py-1.5 text-sm text-ink-200 backdrop-blur">
              <Sparkles className="size-4 text-accent-400" aria-hidden />
              {courses.data ? `${courses.data.length} courses open for enrollment` : 'Courses open for enrollment'}
            </span>
            <h1 className="mt-6 text-balance text-4xl font-extrabold leading-[1.08] text-white sm:text-5xl lg:text-6xl">
              Build skills that <span className="bg-gradient-to-r from-brand-300 to-accent-400 bg-clip-text text-transparent">move your career</span>{' '}
              forward.
            </h1>
            <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-300">
              Practical, trainer-led courses in programming, cloud, data, AI and design. Find the right one and enroll in seconds.
            </p>

            <form onSubmit={onSearch} className="mt-10 flex max-w-xl flex-col gap-3 sm:flex-row" role="search">
              <label className="relative flex-1">
                <span className="sr-only">Search courses</span>
                <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-400" aria-hidden />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Try “Java”, “Cloud” or “Design”"
                  className="h-13 w-full rounded-xl border border-white/10 bg-white pl-12 pr-4 text-[15px] text-ink-900 shadow-lift placeholder:text-ink-400 focus:outline-none focus:ring-4 focus:ring-brand-500/40"
                />
              </label>
              <button
                type="submit"
                className="h-13 rounded-xl bg-brand-500 px-7 font-semibold text-white transition hover:bg-brand-400 active:scale-[0.98]"
              >
                Search
              </button>
            </form>

            <div className="mt-8 flex flex-wrap items-center gap-x-8 gap-y-3 text-sm text-ink-300">
              {!user && (
                <Link to="/register" className="group flex items-center gap-1.5 font-semibold text-white">
                  Create a free account <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </Link>
              )}
              {isAdmin && (
                <Link to="/admin" className="group flex items-center gap-1.5 font-semibold text-white">
                  Go to the admin panel <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </Link>
              )}
              <span>{categories.length || '8'}+ categories</span>
              <span>Beginner to advanced</span>
            </div>
          </div>

          <HeroPreview courses={featured} />
        </div>
      </section>

      {/* ---------- Categories ---------- */}
      {categories.length > 0 && (
        <section className="mx-auto -mt-12 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="relative grid grid-cols-2 gap-3 rounded-2xl border border-ink-200/80 bg-white p-3 shadow-lift sm:grid-cols-4">
            {categories.slice(0, 8).map((category) => {
              const { icon: Icon, chip } = getCategoryStyle(category)
              return (
                <Link
                  key={category}
                  to={`/courses?category=${encodeURIComponent(category)}`}
                  className="group flex items-center gap-3 rounded-xl p-3 transition hover:bg-ink-50"
                >
                  <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${chip}`}>
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="min-w-0">
                    <span className="block truncate text-sm font-semibold text-ink-900 group-hover:text-brand-700">{category}</span>
                    <span className="text-xs text-ink-500">
                      {countFor(category)} course{countFor(category) === 1 ? '' : 's'}
                    </span>
                  </span>
                </Link>
              )
            })}
          </div>
        </section>
      )}

      {/* ---------- Featured courses ---------- */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">Latest courses</p>
            <h2 className="mt-2 text-3xl font-bold">Start learning something new</h2>
          </div>
          <ButtonLink to="/courses" variant="outline" icon={<Layers className="size-4" />}>
            View all courses
          </ButtonLink>
        </div>

        <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.loading && Array.from({ length: 3 }, (_, i) => <CourseCardSkeleton key={i} />)}
          {!courses.loading && featured.map((course) => <CourseCard key={course.id} course={course} />)}
        </div>
        {courses.error && <ErrorState message={courses.error} onRetry={courses.reload} />}
      </section>

      {/* ---------- How it works ---------- */}
      <section className="border-y border-ink-200/70 bg-white">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-xl">
            <p className="text-sm font-semibold uppercase tracking-[0.14em] text-brand-600">How it works</p>
            <h2 className="mt-2 text-3xl font-bold">From sign-up to first lesson in three steps</h2>
          </div>
          <ol className="mt-12 grid gap-8 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative rounded-2xl border border-ink-100 bg-ink-50/60 p-6">
                <span className="absolute right-6 top-5 font-display text-5xl font-extrabold text-ink-100">0{i + 1}</span>
                <span className="grid size-12 place-items-center rounded-xl bg-brand-600 text-white shadow-[0_8px_20px_-8px_rgb(54_81_240/0.7)]">
                  <Icon className="size-5" aria-hidden />
                </span>
                <h3 className="mt-5 text-lg font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-500">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* ---------- Call to action ---------- */}
      {!user && (
        <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-brand-600 to-brand-800 px-8 py-14 text-center sm:px-16">
            <div className="bg-grid absolute inset-0 opacity-70" aria-hidden />
            <div className="relative">
              <h2 className="text-balance text-3xl font-bold text-white">Ready to start learning?</h2>
              <p className="mx-auto mt-3 max-w-lg text-brand-100">Create your free account and enroll in your first course today.</p>
              <div className="mt-8 flex flex-wrap justify-center gap-3">
                <ButtonLink to="/register" variant="light" size="lg">
                  Create free account
                </ButtonLink>
                <ButtonLink to="/courses" size="lg" className="bg-white/10 shadow-none ring-1 ring-white/30 hover:bg-white/20">
                  Browse courses
                </ButtonLink>
              </div>
            </div>
          </div>
        </section>
      )}
    </>
  )
}

/** Decorative stack of real course cards shown beside the hero text on large screens. */
function HeroPreview({ courses }: { courses: Course[] }) {
  const [main, second] = courses
  if (!main) return <div className="hidden lg:block" />
  return (
    <div className="relative hidden h-[420px] animate-fade-up [animation-delay:120ms] lg:block" aria-hidden>
      {second && (
        <div className="absolute right-0 top-0 w-64 rotate-3 overflow-hidden rounded-2xl bg-white/95 shadow-lift">
          <CourseCover category={second.category} className="h-24" />
          <div className="p-4">
            <p className="truncate text-sm font-semibold text-ink-900">{second.title}</p>
            <p className="mt-1 text-xs text-ink-500">{second.trainer}</p>
          </div>
        </div>
      )}
      <div className="absolute left-4 top-16 w-80 -rotate-2 overflow-hidden rounded-2xl bg-white shadow-lift">
        <CourseCover category={main.category} className="h-32" />
        <div className="p-5">
          <p className="text-[11px] font-bold uppercase tracking-wide text-brand-600">{main.category}</p>
          <p className="mt-1 font-display text-lg font-bold leading-snug text-ink-900">{main.title}</p>
          <div className="mt-4 flex items-center justify-between text-sm">
            <span className="flex items-center gap-1.5 text-ink-500">
              <Clock className="size-4" /> {main.duration}
            </span>
            <span className="font-display font-bold text-ink-900">{formatFee(main.fee)}</span>
          </div>
        </div>
      </div>
      <div className="absolute bottom-6 right-6 flex items-center gap-3 rounded-2xl bg-white px-4 py-3 shadow-lift">
        <span className="grid size-9 place-items-center rounded-full bg-emerald-100 text-emerald-600">
          <CheckCircle2 className="size-5" />
        </span>
        <span>
          <span className="block text-sm font-semibold text-ink-900">Enrollment confirmed</span>
          <span className="block text-xs text-ink-500">Added to My Learning</span>
        </span>
      </div>
    </div>
  )
}
