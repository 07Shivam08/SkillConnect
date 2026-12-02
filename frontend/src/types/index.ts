// Shapes of the JSON returned by the SkillConnect backend.

export type Role = 'STUDENT' | 'ADMIN'
export type CourseLevel = 'BEGINNER' | 'INTERMEDIATE' | 'ADVANCED'
export type EnrollmentStatus = 'ENROLLED' | 'CANCELLED'

export interface User {
  id: number
  fullName: string
  email: string
  role: Role
  createdAt: string
}

export interface AuthResponse {
  token: string
  tokenType: string
  expiresIn: number // seconds
  user: User
}

export interface UserStats {
  totalUsers: number
  students: number
  admins: number
}

export interface Course {
  id: number
  title: string
  category: string
  description: string
  duration: string
  trainer: string
  fee: number
  level: CourseLevel
  createdAt: string
  updatedAt: string
}

/** Body for creating / updating a course. */
export interface CourseInput {
  title: string
  category: string
  description: string
  duration: string
  trainer: string
  fee: number
  level: CourseLevel
}

export interface CourseSummary {
  id: number
  title: string
  category: string
  duration: string
  trainer: string
  fee: number
  level: CourseLevel
}

export interface Enrollment {
  id: number
  studentId: number
  studentName: string
  studentEmail: string
  courseId: number
  courseTitle: string
  enrollmentDate: string
  status: EnrollmentStatus
  /** Live course details; null if the course was deleted. */
  course: CourseSummary | null
}

export interface EnrollmentCheck {
  studentId: number
  courseId: number
  enrolled: boolean
  enrollmentId: number | null
  status: EnrollmentStatus | null
}

export interface EnrollmentStats {
  totalEnrollments: number
  activeEnrollments: number
  cancelledEnrollments: number
  studentsEnrolled: number
}

/** The error body every backend service returns. */
export interface ApiErrorBody {
  timestamp: string
  status: number
  error: string
  message: string
  path: string
  fieldErrors?: Record<string, string>
}
