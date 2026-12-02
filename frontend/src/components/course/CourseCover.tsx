import clsx from 'clsx'
import { getCategoryStyle } from '../../lib/categories'

/** Generated cover art for a course: category gradient, soft shapes and the category icon. */
export function CourseCover({ category, className, iconSize = 'md' }: { category: string; className?: string; iconSize?: 'md' | 'lg' }) {
  const { icon: Icon, gradient } = getCategoryStyle(category)
  return (
    <div className={clsx('relative overflow-hidden bg-gradient-to-br', gradient, className)} aria-hidden>
      <div className="bg-grid absolute inset-0 opacity-60" />
      <div className="absolute -right-6 -top-10 size-36 rounded-full bg-white/15" />
      <div className="absolute -bottom-12 left-6 size-28 rounded-full bg-black/10" />
      <div
        className={clsx(
          'absolute grid place-items-center rounded-2xl bg-white/15 text-white ring-1 ring-white/25 backdrop-blur-sm',
          iconSize === 'lg' ? 'bottom-6 left-6 size-16 [&>svg]:size-8' : 'bottom-4 left-4 size-11 [&>svg]:size-5.5',
        )}
      >
        <Icon strokeWidth={2} />
      </div>
    </div>
  )
}
