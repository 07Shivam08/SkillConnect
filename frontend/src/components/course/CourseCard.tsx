import { ArrowUpRight, Clock, UserRound } from 'lucide-react'
import { Link } from 'react-router'
import { formatFee } from '../../lib/format'
import type { Course } from '../../types'
import { LevelBadge } from '../ui/Badge'
import { CourseCover } from './CourseCover'

interface CourseCardProps {
  course: Course
  /** Shows an "Enrolled" ribbon when the student is already enrolled. */
  enrolled?: boolean
}

export function CourseCard({ course, enrolled }: CourseCardProps) {
  return (
    <Link
      to={`/courses/${course.id}`}
      className="group flex flex-col overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-soft transition duration-200 hover:-translate-y-1 hover:border-ink-300 hover:shadow-lift"
    >
      <div className="relative">
        <CourseCover category={course.category} className="h-36" />
        <span className="absolute left-4 top-4 rounded-full bg-white/90 px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-ink-800 backdrop-blur">
          {course.category}
        </span>
        {enrolled && (
          <span className="absolute right-4 top-4 rounded-full bg-emerald-500 px-2.5 py-1 text-[11px] font-bold text-white shadow">
            Enrolled
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <h3 className="text-[17px] font-semibold leading-snug text-ink-900 transition-colors group-hover:text-brand-700">
            {course.title}
          </h3>
          <ArrowUpRight className="mt-0.5 size-5 shrink-0 text-ink-300 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-brand-600" />
        </div>
        <p className="mt-2 line-clamp-2 text-sm leading-relaxed text-ink-500">{course.description}</p>

        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[13px] text-ink-500">
          <span className="flex items-center gap-1.5">
            <UserRound className="size-3.5" aria-hidden /> {course.trainer}
          </span>
          <span className="flex items-center gap-1.5">
            <Clock className="size-3.5" aria-hidden /> {course.duration}
          </span>
        </div>

        <div className="mt-auto pt-5">
          <div className="flex items-center justify-between border-t border-ink-100 pt-4">
            <LevelBadge level={course.level} />
            <span className="font-display text-lg font-bold text-ink-900">{formatFee(course.fee)}</span>
          </div>
        </div>
      </div>
    </Link>
  )
}

export function CourseCardSkeleton() {
  return (
    <div className="overflow-hidden rounded-2xl border border-ink-200/80 bg-white">
      <div className="h-36 animate-pulse bg-ink-200/70" />
      <div className="space-y-3 p-5">
        <div className="h-5 w-3/4 animate-pulse rounded bg-ink-200/70" />
        <div className="h-4 w-full animate-pulse rounded bg-ink-200/50" />
        <div className="h-4 w-2/3 animate-pulse rounded bg-ink-200/50" />
        <div className="flex justify-between pt-4">
          <div className="h-5 w-20 animate-pulse rounded-full bg-ink-200/70" />
          <div className="h-5 w-16 animate-pulse rounded bg-ink-200/70" />
        </div>
      </div>
    </div>
  )
}
