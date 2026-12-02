import { ArrowLeft, Compass } from 'lucide-react'
import { ButtonLink } from '../components/ui/Button'

export function NotFoundPage() {
  return (
    <div className="mx-auto flex max-w-lg flex-col items-center px-4 py-28 text-center">
      <div className="grid size-16 place-items-center rounded-2xl bg-brand-50 text-brand-600">
        <Compass className="size-8" aria-hidden />
      </div>
      <p className="mt-6 font-display text-sm font-bold uppercase tracking-[0.2em] text-brand-600">Error 404</p>
      <h1 className="mt-2 text-3xl font-bold">We can’t find that page</h1>
      <p className="mt-3 text-ink-500">The link may be broken, or the page may have been moved.</p>
      <ButtonLink to="/" className="mt-8" icon={<ArrowLeft className="size-4" />}>
        Back to home
      </ButtonLink>
    </div>
  )
}
