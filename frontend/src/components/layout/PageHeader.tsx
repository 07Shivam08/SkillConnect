import type { ReactNode } from 'react'

/** Dark banner at the top of the catalogue and student pages. */
export function PageHeader({ eyebrow, title, description, children }: { eyebrow?: string; title: string; description?: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative overflow-hidden bg-ink-950">
      <div className="bg-grid absolute inset-0" aria-hidden />
      <div className="absolute -top-32 right-1/4 size-96 rounded-full bg-brand-600/30 blur-[120px]" aria-hidden />
      <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 lg:py-14">
        {eyebrow && <p className="text-sm font-semibold uppercase tracking-[0.16em] text-brand-300">{eyebrow}</p>}
        <h1 className="mt-2 text-3xl font-bold text-white sm:text-4xl">{title}</h1>
        {description && <p className="mt-3 max-w-2xl text-ink-300">{description}</p>}
        {children}
      </div>
    </section>
  )
}
