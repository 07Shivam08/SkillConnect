import clsx from 'clsx'
import { Search, SearchX, SlidersHorizontal, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { useSearchParams } from 'react-router'
import { coursesApi } from '../../api/courses'
import { enrollmentsApi } from '../../api/enrollments'
import { CourseCard, CourseCardSkeleton } from '../../components/course/CourseCard'
import { PageHeader } from '../../components/layout/PageHeader'
import { Button } from '../../components/ui/Button'
import { EmptyState, ErrorState } from '../../components/ui/Feedback'
import { useAuth } from '../../context/AuthContext'
import { useAsync } from '../../hooks/useAsync'
import { useDebounce } from '../../hooks/useDebounce'
import { titleCase } from '../../lib/format'
import { COURSE_LEVELS } from '../../lib/validation'
import type { CourseLevel } from '../../types'

/**
 * Course catalogue with search, category chips and level filter.
 * Filters live in the URL (?keyword=java&category=Programming) so results can be bookmarked and shared.
 */
export function CoursesPage() {
  const { user, isStudent } = useAuth()
  const [params, setParams] = useSearchParams()
  const keywordParam = params.get('keyword') ?? ''
  const category = params.get('category') ?? ''
  const level = (params.get('level') ?? '') as CourseLevel | ''

  // The text box updates instantly; the search request waits until typing pauses.
  const [keyword, setKeyword] = useState(keywordParam)
  const debouncedKeyword = useDebounce(keyword, 300)

  useEffect(() => {
    if (debouncedKeyword.trim() !== keywordParam) updateParam('keyword', debouncedKeyword.trim())
  }, [debouncedKeyword])

  function updateParam(name: string, value: string) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        if (value) next.set(name, value)
        else next.delete(name)
        return next
      },
      { replace: true },
    )
  }

  const clearAll = () => {
    setKeyword('')
    setParams({}, { replace: true })
  }

  const categories = useAsync(() => coursesApi.categories(), [])
  const courses = useAsync(
    () => coursesApi.search({ keyword: keywordParam, category, level }),
    [keywordParam, category, level],
  )
  // Students see an "Enrolled" ribbon on courses they already joined.
  const myEnrollments = useAsync(
    () => (isStudent && user ? enrollmentsApi.byStudent(user.id) : Promise.resolve([])),
    [isStudent, user?.id],
  )
  const enrolledIds = useMemo(
    () => new Set((myEnrollments.data ?? []).filter((e) => e.status === 'ENROLLED').map((e) => e.courseId)),
    [myEnrollments.data],
  )

  const hasFilters = Boolean(keywordParam || category || level)
  const results = courses.data ?? []

  return (
    <>
      <PageHeader
        eyebrow="Course catalogue"
        title="Find your next course"
        description="Search by course name, trainer or topic, or narrow things down by category and level."
      >
        <div className="relative mt-8 max-w-2xl">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-5 -translate-y-1/2 text-ink-400" aria-hidden />
          <input
            type="search"
            value={keyword}
            onChange={(e) => setKeyword(e.target.value)}
            placeholder="Search courses, e.g. “Spring Boot”"
            aria-label="Search courses"
            className="h-13 w-full rounded-xl border border-white/10 bg-white pl-12 pr-12 text-[15px] text-ink-900 shadow-lift placeholder:text-ink-400 focus:outline-none focus:ring-4 focus:ring-brand-500/40"
          />
          {keyword && (
            <button
              onClick={() => setKeyword('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-ink-400 hover:bg-ink-100 hover:text-ink-700"
              aria-label="Clear search"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
      </PageHeader>

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {/* Filters */}
        <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
          <div className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0" role="group" aria-label="Filter by category">
            <CategoryChip label="All" active={!category} onClick={() => updateParam('category', '')} />
            {(categories.data ?? []).map((c) => (
              <CategoryChip key={c} label={c} active={category === c} onClick={() => updateParam('category', category === c ? '' : c)} />
            ))}
          </div>
          <label className="flex shrink-0 items-center gap-2 text-sm text-ink-600">
            <SlidersHorizontal className="size-4" aria-hidden />
            <span className="sr-only sm:not-sr-only">Level</span>
            <select
              value={level}
              onChange={(e) => updateParam('level', e.target.value)}
              className="h-10 rounded-xl border border-ink-200 bg-white px-3 text-sm font-medium text-ink-800 focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            >
              <option value="">All levels</option>
              {COURSE_LEVELS.map((l) => (
                <option key={l} value={l}>
                  {titleCase(l)}
                </option>
              ))}
            </select>
          </label>
        </div>

        {/* Result summary */}
        <div className="mt-8 flex min-h-9 flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-ink-500" aria-live="polite">
            {courses.loading ? (
              'Searching…'
            ) : (
              <>
                <span className="font-semibold text-ink-900">{results.length}</span> course{results.length === 1 ? '' : 's'}
                {keywordParam && (
                  <>
                    {' '}for “<span className="font-medium text-ink-800">{keywordParam}</span>”
                  </>
                )}
                {category && <> in {category}</>}
              </>
            )}
          </p>
          {hasFilters && (
            <Button variant="ghost" size="sm" onClick={clearAll} icon={<X className="size-4" />}>
              Clear filters
            </Button>
          )}
        </div>

        {/* Results */}
        <div className="mt-4">
          {courses.error ? (
            <ErrorState message={courses.error} onRetry={courses.reload} />
          ) : courses.loading && !courses.data ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {Array.from({ length: 6 }, (_, i) => (
                <CourseCardSkeleton key={i} />
              ))}
            </div>
          ) : results.length === 0 ? (
            <EmptyState
              icon={<SearchX />}
              title="No courses match your search"
              description="Try a different keyword, or clear the filters to see every course."
              action={hasFilters && <Button variant="outline" onClick={clearAll}>Clear filters</Button>}
            />
          ) : (
            <div className={clsx('grid gap-6 transition-opacity sm:grid-cols-2 lg:grid-cols-3', courses.loading && 'opacity-60')}>
              {results.map((course) => (
                <CourseCard key={course.id} course={course} enrolled={enrolledIds.has(course.id)} />
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  )
}

function CategoryChip({ label, active, onClick }: { label: string; active: boolean; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={clsx(
        'h-9 shrink-0 rounded-full border px-4 text-sm font-medium transition',
        active
          ? 'border-ink-900 bg-ink-900 text-white'
          : 'border-ink-200 bg-white text-ink-600 hover:border-ink-300 hover:text-ink-900',
      )}
    >
      {label}
    </button>
  )
}
