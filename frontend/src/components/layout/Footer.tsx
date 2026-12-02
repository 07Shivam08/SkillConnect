import { Link } from 'react-router'
import { Logo } from '../ui/Logo'

export function Footer() {
  return (
    <footer className="mt-auto border-t border-ink-200/70 bg-white">
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-10 sm:px-6 md:flex-row md:items-center md:justify-between lg:px-8">
        <div className="space-y-2">
          <Logo />
          <p className="max-w-xs text-sm text-ink-500">Practical, trainer-led courses. Find one, enroll in seconds, start learning.</p>
        </div>
        <nav className="flex flex-wrap gap-x-8 gap-y-2 text-sm text-ink-600" aria-label="Footer">
          <Link to="/courses" className="hover:text-ink-900">
            Browse courses
          </Link>
          <Link to="/register" className="hover:text-ink-900">
            Create account
          </Link>
          <Link to="/login" className="hover:text-ink-900">
            Log in
          </Link>
        </nav>
      </div>
      <div className="border-t border-ink-100 py-5 text-center text-xs text-ink-400">
        © {new Date().getFullYear()} SkillConnect. Built with React, Spring Boot and PostgreSQL.
      </div>
    </footer>
  )
}
