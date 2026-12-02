import { CheckCircle2 } from 'lucide-react'
import type { ReactNode } from 'react'
import { Logo } from '../ui/Logo'

const highlights = [
  'Trainer-led courses in programming, cloud, data, AI and design',
  'Search and filter the full catalogue in seconds',
  'Enroll in one click and track everything in My Learning',
]

/** Split-screen layout used by the login and register pages. */
export function AuthLayout({ title, subtitle, children }: { title: string; subtitle: ReactNode; children: ReactNode }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.05fr_1fr]">
      {/* Brand panel */}
      <aside className="relative hidden overflow-hidden bg-ink-950 p-12 text-white lg:flex lg:flex-col">
        <div className="bg-grid absolute inset-0" aria-hidden />
        <div className="absolute -left-24 top-1/3 size-[28rem] rounded-full bg-brand-600/40 blur-[120px]" aria-hidden />
        <div className="absolute -bottom-32 right-0 size-80 rounded-full bg-accent-500/25 blur-[110px]" aria-hidden />

        <div className="relative">
          <Logo dark />
        </div>
        <div className="relative my-auto max-w-md">
          <p className="mb-4 text-sm font-semibold uppercase tracking-[0.18em] text-brand-300">Learn. Build. Grow.</p>
          <h2 className="text-balance text-4xl font-bold leading-tight text-white">
            The skills you need, taught by people who use them every day.
          </h2>
          <ul className="mt-10 space-y-4">
            {highlights.map((text) => (
              <li key={text} className="flex gap-3 text-ink-200">
                <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent-400" aria-hidden />
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="relative text-sm text-ink-400">© {new Date().getFullYear()} SkillConnect</p>
      </aside>

      {/* Form panel */}
      <main className="flex items-center justify-center bg-white px-5 py-12 sm:px-10">
        <div className="w-full max-w-[420px] animate-fade-up">
          <div className="mb-10 lg:hidden">
            <Logo />
          </div>
          <h1 className="text-3xl font-bold">{title}</h1>
          <div className="mt-2 text-ink-500">{subtitle}</div>
          <div className="mt-8">{children}</div>
        </div>
      </main>
    </div>
  )
}
