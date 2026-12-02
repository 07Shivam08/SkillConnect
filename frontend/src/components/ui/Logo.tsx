import clsx from 'clsx'
import { Link } from 'react-router'

export function LogoMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={clsx('shrink-0', className)} aria-hidden>
      <defs>
        <linearGradient id="sc-logo" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#4C6FFF" />
          <stop offset="1" stopColor="#2236C9" />
        </linearGradient>
      </defs>
      <rect width="64" height="64" rx="16" fill="url(#sc-logo)" />
      <path d="M22 40 L32 24 L42 40" fill="none" stroke="#fff" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="22" cy="40" r="6" fill="#FF8A4C" />
      <circle cx="42" cy="40" r="6" fill="#fff" />
      <circle cx="32" cy="24" r="6" fill="#fff" />
    </svg>
  )
}

export function Logo({ to = '/', dark = false }: { to?: string; dark?: boolean }) {
  return (
    <Link to={to} className="flex items-center gap-2.5" aria-label="SkillConnect home">
      <LogoMark className="size-9" />
      <span className={clsx('font-display text-lg font-bold tracking-tight', dark ? 'text-white' : 'text-ink-900')}>
        Skill<span className={dark ? 'text-brand-300' : 'text-brand-600'}>Connect</span>
      </span>
    </Link>
  )
}
