import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { coursesApi } from '../../api/courses'
import { RequireAuth } from '../../components/routing/RouteGuards'
import { renderPage } from '../../test/renderWithProviders'
import type { Role } from '../../types'
import { CourseFormPage } from './CourseFormPage'

vi.mock('../../api/courses', () => ({
  coursesApi: { categories: vi.fn(), create: vi.fn(), update: vi.fn(), getById: vi.fn() },
}))

function loginAs(role: Role) {
  localStorage.setItem(
    'skillconnect.auth',
    JSON.stringify({
      token: 't',
      expiresAt: Date.now() + 3_600_000,
      user: { id: 1, fullName: 'Test User', email: 'test@example.com', role, createdAt: '' },
    }),
  )
}

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
  vi.mocked(coursesApi.categories).mockResolvedValue(['Programming'])
})

describe('Admin course form', () => {
  it('validates required fields, description length and negative fees', async () => {
    loginAs('ADMIN')
    renderPage(<CourseFormPage />, '/admin/courses/new')

    await userEvent.type(screen.getByLabelText(/Description/), 'Too short')
    await userEvent.clear(screen.getByLabelText(/Fee/))
    await userEvent.type(screen.getByLabelText(/Fee/), '-10')
    await userEvent.click(screen.getByRole('button', { name: 'Create course' }))

    expect(await screen.findByText('Title must be at least 3 characters')).toBeInTheDocument()
    expect(screen.getByText('Category is required')).toBeInTheDocument()
    expect(screen.getByText('Description must be at least 20 characters')).toBeInTheDocument()
    expect(screen.getByText('Fee cannot be negative')).toBeInTheDocument()
    expect(coursesApi.create).not.toHaveBeenCalled()
  })

  it('creates a course with valid data', async () => {
    loginAs('ADMIN')
    vi.mocked(coursesApi.create).mockResolvedValue({ id: 99, title: 'Kotlin Basics' } as never)
    renderPage(<CourseFormPage />, '/admin/courses/new')

    await userEvent.type(screen.getByLabelText(/Title/), 'Kotlin Basics')
    await userEvent.type(screen.getByLabelText(/Category/), 'Programming')
    await userEvent.type(screen.getByLabelText(/Trainer/), 'Nikhil Desai')
    await userEvent.type(screen.getByLabelText(/Description/), 'Learn Kotlin from scratch with practical exercises.')
    await userEvent.type(screen.getByLabelText(/Duration/), '4 weeks')
    await userEvent.clear(screen.getByLabelText(/Fee/))
    await userEvent.type(screen.getByLabelText(/Fee/), '2999')
    await userEvent.click(screen.getByRole('button', { name: 'Create course' }))

    await waitFor(() =>
      expect(coursesApi.create).toHaveBeenCalledWith({
        title: 'Kotlin Basics',
        category: 'Programming',
        trainer: 'Nikhil Desai',
        description: 'Learn Kotlin from scratch with practical exercises.',
        duration: '4 weeks',
        fee: 2999,
        level: 'BEGINNER',
      }),
    )
  })
})

describe('Admin-only routes', () => {
  it('redirects students away from admin pages', () => {
    loginAs('STUDENT')
    renderPage(
      <RequireAuth role="ADMIN">
        <p>Secret admin page</p>
      </RequireAuth>,
      '/admin',
    )
    expect(screen.queryByText('Secret admin page')).not.toBeInTheDocument()
    expect(screen.getByText('Redirected')).toBeInTheDocument()
  })

  it('lets admins in', () => {
    loginAs('ADMIN')
    renderPage(
      <RequireAuth role="ADMIN">
        <p>Secret admin page</p>
      </RequireAuth>,
      '/admin',
    )
    expect(screen.getByText('Secret admin page')).toBeInTheDocument()
  })
})
