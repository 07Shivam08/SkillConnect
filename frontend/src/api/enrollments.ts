import { api } from './client'
import type { Enrollment, EnrollmentCheck, EnrollmentStats } from '../types'

export const enrollmentsApi = {
  enroll: (courseId: number) => api.post<Enrollment>('/enrollments', { courseId }).then((r) => r.data),
  byStudent: (studentId: number) =>
    api.get<Enrollment[]>(`/enrollments/student/${studentId}`).then((r) => r.data),
  check: (courseId: number) =>
    api.get<EnrollmentCheck>('/enrollments/check', { params: { courseId } }).then((r) => r.data),
  cancel: (enrollmentId: number) =>
    api.patch<Enrollment>(`/enrollments/${enrollmentId}/cancel`).then((r) => r.data),
  getAll: () => api.get<Enrollment[]>('/enrollments').then((r) => r.data),
  stats: () => api.get<EnrollmentStats>('/enrollments/stats').then((r) => r.data),
}
