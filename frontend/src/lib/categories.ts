import {
  BarChart3,
  Brain,
  Briefcase,
  Cloud,
  Code2,
  Globe,
  type LucideIcon,
  Palette,
  ShieldCheck,
  Smartphone,
  Sparkles,
} from 'lucide-react'

export interface CategoryStyle {
  icon: LucideIcon
  /** Tailwind gradient classes for course cover art. */
  gradient: string
  /** Soft chip colours. */
  chip: string
}

const STYLES: Record<string, CategoryStyle> = {
  programming: { icon: Code2, gradient: 'from-brand-600 via-brand-500 to-sky-400', chip: 'bg-brand-50 text-brand-700' },
  'web development': { icon: Globe, gradient: 'from-cyan-600 via-sky-500 to-brand-400', chip: 'bg-sky-50 text-sky-700' },
  'data science': { icon: BarChart3, gradient: 'from-emerald-600 via-teal-500 to-cyan-400', chip: 'bg-emerald-50 text-emerald-700' },
  'ai & machine learning': { icon: Brain, gradient: 'from-violet-600 via-fuchsia-500 to-pink-400', chip: 'bg-violet-50 text-violet-700' },
  'cloud & devops': { icon: Cloud, gradient: 'from-sky-700 via-blue-500 to-indigo-400', chip: 'bg-blue-50 text-blue-700' },
  cybersecurity: { icon: ShieldCheck, gradient: 'from-ink-900 via-ink-700 to-emerald-500', chip: 'bg-ink-100 text-ink-700' },
  design: { icon: Palette, gradient: 'from-accent-600 via-accent-500 to-amber-300', chip: 'bg-accent-50 text-accent-600' },
  'mobile development': { icon: Smartphone, gradient: 'from-lime-600 via-green-500 to-emerald-400', chip: 'bg-lime-50 text-lime-700' },
  business: { icon: Briefcase, gradient: 'from-amber-600 via-orange-500 to-rose-400', chip: 'bg-amber-50 text-amber-700' },
}

const FALLBACKS: CategoryStyle[] = [
  { icon: Sparkles, gradient: 'from-indigo-600 via-brand-500 to-cyan-400', chip: 'bg-indigo-50 text-indigo-700' },
  { icon: Sparkles, gradient: 'from-rose-600 via-pink-500 to-accent-400', chip: 'bg-rose-50 text-rose-700' },
  { icon: Sparkles, gradient: 'from-teal-700 via-teal-500 to-lime-400', chip: 'bg-teal-50 text-teal-700' },
]

/** Icon and colours for a category; unknown categories get a stable fallback based on the name. */
export function getCategoryStyle(category: string): CategoryStyle {
  const known = STYLES[category.trim().toLowerCase()]
  if (known) return known
  const hash = [...category].reduce((sum, ch) => sum + ch.charCodeAt(0), 0)
  return FALLBACKS[hash % FALLBACKS.length]!
}
