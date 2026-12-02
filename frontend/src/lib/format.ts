const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

/** 4999 -> "₹4,999", 0 -> "Free" */
export function formatFee(fee: number): string {
  return fee === 0 ? 'Free' : currency.format(fee)
}

/** "2026-12-02T10:15:30" -> "2 Dec 2026" */
export function formatDate(value: string): string {
  return new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })
}

/** "2026-12-02T10:15:30" -> "2 Dec 2026, 10:15 am" */
export function formatDateTime(value: string): string {
  return new Date(value).toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

/** "Asha Verma" -> "AV" */
export function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]!.toUpperCase())
    .join('')
}

/** "INTERMEDIATE" -> "Intermediate" */
export function titleCase(value: string): string {
  return value.charAt(0) + value.slice(1).toLowerCase()
}
