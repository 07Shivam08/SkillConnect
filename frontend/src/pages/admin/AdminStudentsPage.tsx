import { Search, ShieldCheck, Users } from 'lucide-react'
import { useMemo, useState } from 'react'
import { usersApi } from '../../api/auth'
import { enrollmentsApi } from '../../api/enrollments'
import { AdminPageTitle } from '../../components/layout/AdminLayout'
import { Badge } from '../../components/ui/Badge'
import { EmptyState, ErrorState, Skeleton } from '../../components/ui/Feedback'
import { useAsync } from '../../hooks/useAsync'
import { formatDate, initials } from '../../lib/format'

/** Registered users (from the Auth Service) with their active-enrollment counts (from the Enrollment Service). */
export function AdminStudentsPage() {
  const users = useAsync(() => usersApi.getAll(), [])
  const enrollments = useAsync(() => enrollmentsApi.getAll(), [])
  const [query, setQuery] = useState('')

  const counts = useMemo(() => {
    const map = new Map<number, number>()
    ;(enrollments.data ?? [])
      .filter((e) => e.status === 'ENROLLED')
      .forEach((e) => map.set(e.studentId, (map.get(e.studentId) ?? 0) + 1))
    return map
  }, [enrollments.data])

  const q = query.trim().toLowerCase()
  const rows = (users.data ?? []).filter((u) => !q || u.fullName.toLowerCase().includes(q) || u.email.toLowerCase().includes(q))

  return (
    <>
      <AdminPageTitle title="Students" description="Everyone with a SkillConnect account." />

      <div className="overflow-hidden rounded-2xl border border-ink-200/80 bg-white shadow-soft">
        <div className="flex items-center justify-between gap-3 border-b border-ink-100 p-4">
          <label className="relative w-full sm:max-w-xs">
            <span className="sr-only">Search users</span>
            <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-ink-400" aria-hidden />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search name or email"
              className="h-10 w-full rounded-xl border border-ink-200 pl-9 pr-3 text-sm focus:border-brand-500 focus:outline-none focus:ring-4 focus:ring-brand-100"
            />
          </label>
          <span className="whitespace-nowrap text-sm text-ink-500">{users.data?.length ?? 0} accounts</span>
        </div>

        {users.error ? (
          <div className="p-6">
            <ErrorState message={users.error} onRetry={users.reload} />
          </div>
        ) : users.loading && !users.data ? (
          <div className="space-y-3 p-4">
            {Array.from({ length: 4 }, (_, i) => (
              <Skeleton key={i} className="h-14 w-full" />
            ))}
          </div>
        ) : rows.length === 0 ? (
          <EmptyState className="m-6" icon={<Users />} title="No users match your search" />
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[640px] text-left text-sm">
              <thead className="bg-ink-50 text-xs font-semibold uppercase tracking-wide text-ink-500">
                <tr>
                  <th className="px-5 py-3">Name</th>
                  <th className="px-5 py-3">Role</th>
                  <th className="px-5 py-3 text-right">Active enrollments</th>
                  <th className="px-5 py-3">Joined</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-ink-100">
                {rows.map((u) => (
                  <tr key={u.id} className="transition hover:bg-ink-50/70">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <span className="grid size-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-400 to-brand-700 text-xs font-bold text-white">
                          {initials(u.fullName)}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-ink-900">{u.fullName}</p>
                          <p className="truncate text-xs text-ink-500">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5">
                      {u.role === 'ADMIN' ? (
                        <Badge tone="accent">
                          <ShieldCheck className="size-3" /> Admin
                        </Badge>
                      ) : (
                        <Badge tone="brand">Student</Badge>
                      )}
                    </td>
                    <td className="px-5 py-3.5 text-right tabular-nums text-ink-700">
                      {u.role === 'ADMIN' ? '–' : enrollments.data ? (counts.get(u.id) ?? 0) : '…'}
                    </td>
                    <td className="px-5 py-3.5 text-ink-500">{formatDate(u.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  )
}
