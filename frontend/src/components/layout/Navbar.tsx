import clsx from 'clsx'
import { BookOpen, ChevronDown, GraduationCap, LayoutDashboard, LogOut, Menu, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { NavLink, useLocation, useNavigate } from 'react-router'
import { useAuth } from '../../context/AuthContext'
import { initials } from '../../lib/format'
import { ButtonLink } from '../ui/Button'
import { Logo } from '../ui/Logo'

function useNavItems() {
  const { isStudent, isAdmin } = useAuth()
  return [
    { to: '/courses', label: 'Courses', icon: BookOpen, show: true },
    { to: '/my-enrollments', label: 'My Learning', icon: GraduationCap, show: isStudent },
    { to: '/admin', label: 'Admin Panel', icon: LayoutDashboard, show: isAdmin },
  ].filter((item) => item.show)
}

function UserMenu() {
  const { user, logout, isAdmin } = useAuth()
  const navigate = useNavigate()
  const [open, setOpen] = useState(false)
  const ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const close = (e: MouseEvent) => ref.current && !ref.current.contains(e.target as Node) && setOpen(false)
    document.addEventListener('mousedown', close)
    return () => document.removeEventListener('mousedown', close)
  }, [])

  if (!user) return null

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-2 rounded-full border border-ink-200 bg-white py-1 pl-1 pr-2.5 transition hover:border-ink-300"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <span className="grid size-8 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-brand-700 text-xs font-bold text-white">
          {initials(user.fullName)}
        </span>
        <span className="hidden max-w-32 truncate text-sm font-medium text-ink-800 sm:block">{user.fullName.split(' ')[0]}</span>
        <ChevronDown className={clsx('size-4 text-ink-400 transition', open && 'rotate-180')} />
      </button>
      {open && (
        <div role="menu" className="absolute right-0 mt-2 w-64 animate-scale-in overflow-hidden rounded-2xl border border-ink-100 bg-white shadow-lift">
          <div className="border-b border-ink-100 px-4 py-3.5">
            <p className="truncate font-semibold text-ink-900">{user.fullName}</p>
            <p className="truncate text-sm text-ink-500">{user.email}</p>
            <span className="mt-2 inline-block rounded-md bg-brand-50 px-2 py-0.5 text-[11px] font-bold tracking-wide text-brand-700">
              {isAdmin ? 'ADMIN' : 'STUDENT'}
            </span>
          </div>
          <button
            role="menuitem"
            onClick={() => {
              logout()
              navigate('/login', { state: { loggedOut: true } })
            }}
            className="flex w-full items-center gap-2.5 px-4 py-3 text-left text-sm font-medium text-rose-600 hover:bg-rose-50"
          >
            <LogOut className="size-4" /> Log out
          </button>
        </div>
      )}
    </div>
  )
}

export function Navbar() {
  const { isAuthenticated } = useAuth()
  const items = useNavItems()
  const [mobileOpen, setMobileOpen] = useState(false)
  const location = useLocation()

  useEffect(() => {
    setMobileOpen(false)
  }, [location.pathname])

  const linkClass = ({ isActive }: { isActive: boolean }) =>
    clsx(
      'rounded-lg px-3 py-2 text-sm font-medium transition-colors',
      isActive ? 'bg-brand-50 text-brand-700' : 'text-ink-600 hover:bg-ink-100 hover:text-ink-900',
    )

  return (
    <header className="sticky top-0 z-40 border-b border-ink-200/70 bg-white/80 backdrop-blur-lg">
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-6 lg:px-8" aria-label="Main">
        <div className="flex items-center gap-8">
          <Logo />
          <div className="hidden items-center gap-1 md:flex">
            {items.map((item) => (
              <NavLink key={item.to} to={item.to} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          {isAuthenticated ? (
            <UserMenu />
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <ButtonLink to="/login" variant="ghost" size="sm">
                Log in
              </ButtonLink>
              <ButtonLink to="/register" size="sm">
                Get started
              </ButtonLink>
            </div>
          )}
          <button
            className="rounded-lg p-2 text-ink-600 hover:bg-ink-100 md:hidden"
            onClick={() => setMobileOpen((o) => !o)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="animate-fade-in border-t border-ink-100 bg-white px-4 py-3 md:hidden">
          {items.map((item) => (
            <NavLink key={item.to} to={item.to} className={({ isActive }) => clsx(linkClass({ isActive }), 'flex items-center gap-3')}>
              <item.icon className="size-4" /> {item.label}
            </NavLink>
          ))}
          {!isAuthenticated && (
            <div className="mt-3 grid grid-cols-2 gap-2 border-t border-ink-100 pt-3">
              <ButtonLink to="/login" variant="outline" size="sm">
                Log in
              </ButtonLink>
              <ButtonLink to="/register" size="sm">
                Get started
              </ButtonLink>
            </div>
          )}
        </div>
      )}
    </header>
  )
}
