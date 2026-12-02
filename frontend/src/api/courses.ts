import { api } from './client'
import type { Course, CourseInput, CourseLevel } from '../types'

export interface CourseFilters {
  keyword?: string
  category?: string
  level?: CourseLevel | ''
}

/** Drops empty filters so the URL stays clean (?keyword=java instead of ?keyword=java&category=). */
function cleanParams(filters: CourseFilters) {
  return Object.fromEntries(Object.entries(filters).filter(([, v]) => v !== undefined && v !== ''))
}

export const coursesApi = {
  getAll: () => api.get<Course[]>('/courses').then((r) => r.data),
  search: (filters: CourseFilters) =>
    api.get<Course[]>('/courses/search', { params: cleanParams(filters) }).then((r) => r.data),
  getById: (id: number | string) => api.get<Course>(`/courses/${id}`).then((r) => r.data),
  categories: () => api.get<string[]>('/courses/categories').then((r) => r.data),
  create: (input: CourseInput) => api.post<Course>('/courses', input).then((r) => r.data),
  update: (id: number, input: CourseInput) => api.put<Course>(`/courses/${id}`, input).then((r) => r.data),
  remove: (id: number) => api.delete<void>(`/courses/${id}`),
}
