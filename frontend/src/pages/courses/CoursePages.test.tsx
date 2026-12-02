import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { coursesApi } from '../../api/courses'
import { enrollmentsApi } from '../../api/enrollments'
import { renderPage } from '../../test/renderWithProviders'
import type { Course } from '../../types'
import { CourseDetailsPage } from './CourseDetailsPage'
import { CoursesPage } from './CoursesPage'

vi.mock('../../api/courses', () => ({
  coursesApi: { search: vi.fn(), categories: vi.fn(), getById: vi.fn(), getAll: vi.fn() },
}))
vi.mock('../../api/enrollments', () => ({
  enrollmentsApi: { byStudent: vi.fn(), check: vi.fn(), enroll: vi.fn() },
}))

const course: Course = {
  id: 2,
  title: 'Spring Boot Microservices',
  category: 'Programming',
  description: 'Build REST APIs with Spring Boot and split them into microservices.',
  duration: '10 weeks',
  trainer: 'Rahul Mehta',
  fee: 7999,
  level: 'INTERMEDIATE',
  createdAt: '2026-12-01T10:00:00',
  updatedAt: '2026-12-01T10:00:00',
}

function loginAsStudent() {
  localStorage.setItem(
    'skillconnect.auth',
    JSON.stringify({
      token: 't',
      expiresAt: Date.now() + 3_600_000,
      user: { id: 7, fullName: 'Asha Verma', email: 'asha@example.com', role: 'STUDENT', createdAt: '' },
    }),
  )
}

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
  vi.mocked(coursesApi.categories).mockResolvedValue(['Programming', 'Design'])
  vi.mocked(coursesApi.search).mockResolvedValue([course])
  vi.mocked(coursesApi.getById).mockResolvedValue(course)
  vi.mocked(enrollmentsApi.byStudent).mockResolvedValue([])
})

describe('Course catalogue', () => {
  it('lists courses and searches by keyword after typing stops', async () => {
    renderPage(<CoursesPage />, '/courses')
    expect(await screen.findByText('Spring Boot Microservices')).toBeInTheDocument()
    expect(screen.getByText('₹7,999')).toBeInTheDocument()

    await userEvent.type(screen.getByLabelText('Search courses'), 'spring')
    await waitFor(() =>
      expect(coursesApi.search).toHaveBeenLastCalledWith({ keyword: 'spring', category: '', level: '' }),
    )
  })

  it('filters by category when a chip is clicked', async () => {
    renderPage(<CoursesPage />, '/courses')
    await userEvent.click(await screen.findByRole('button', { name: 'Design' }))
    await waitFor(() =>
      expect(coursesApi.search).toHaveBeenLastCalledWith({ keyword: '', category: 'Design', level: '' }),
    )
  })
})

describe('Course details', () => {
  it('asks guests to log in before enrolling', async () => {
    renderPage(<CourseDetailsPage />, '/courses/2', '/courses/:id')
    expect(await screen.findByRole('button', { name: 'Log in to enroll' })).toBeInTheDocument()
  })

  it('lets a student enroll and then shows the enrolled state', async () => {
    loginAsStudent()
    vi.mocked(enrollmentsApi.check).mockResolvedValue({ studentId: 7, courseId: 2, enrolled: false, enrollmentId: null, status: null })
    vi.mocked(enrollmentsApi.enroll).mockResolvedValue({} as never)

    renderPage(<CourseDetailsPage />, '/courses/2', '/courses/:id')
    await userEvent.click(await screen.findByRole('button', { name: 'Enroll now' }))

    expect(enrollmentsApi.enroll).toHaveBeenCalledWith(2)
    expect(await screen.findByText('You’re enrolled in this course')).toBeInTheDocument()
  })
})
