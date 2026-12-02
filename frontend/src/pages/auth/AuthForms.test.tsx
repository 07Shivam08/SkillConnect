import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { authApi } from '../../api/auth'
import { GuestOnly } from '../../components/routing/RouteGuards'
import { renderPage } from '../../test/renderWithProviders'
import { LoginPage } from './LoginPage'
import { RegisterPage } from './RegisterPage'

vi.mock('../../api/auth', () => ({
  authApi: { login: vi.fn(), register: vi.fn(), me: vi.fn() },
  usersApi: { getAll: vi.fn(), stats: vi.fn() },
}))

const mockedLogin = vi.mocked(authApi.login)
const mockedRegister = vi.mocked(authApi.register)

beforeEach(() => {
  localStorage.clear()
  vi.clearAllMocks()
})

describe('Login form', () => {
  it('shows validation messages and does not call the API when fields are empty', async () => {
    renderPage(<LoginPage />, '/login')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Email is required')).toBeInTheDocument()
    expect(screen.getByText('Password is required')).toBeInTheDocument()
    expect(mockedLogin).not.toHaveBeenCalled()
  })

  it('rejects an invalid email address', async () => {
    renderPage(<LoginPage />, '/login')
    await userEvent.type(screen.getByLabelText('Email'), 'not-an-email')
    await userEvent.type(screen.getByLabelText('Password'), 'whatever')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument()
    expect(mockedLogin).not.toHaveBeenCalled()
  })

  it('shows the server message when login fails (wrong password)', async () => {
    mockedLogin.mockRejectedValue({
      isAxiosError: true,
      response: { status: 401, data: { message: 'Invalid email or password' } },
    })
    renderPage(<LoginPage />, '/login')
    await userEvent.type(screen.getByLabelText('Email'), 'student@skillconnect.com')
    await userEvent.type(screen.getByLabelText('Password'), 'wrong-password')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Invalid email or password')).toBeInTheDocument()
    expect(mockedLogin).toHaveBeenCalledWith({ email: 'student@skillconnect.com', password: 'wrong-password' })
  })

  it('logs in successfully, stores the session and redirects', async () => {
    mockedLogin.mockResolvedValue({
      token: 'jwt-token',
      tokenType: 'Bearer',
      expiresIn: 3600,
      user: { id: 2, fullName: 'Demo Student', email: 'student@skillconnect.com', role: 'STUDENT', createdAt: '' },
    })
    renderPage(<GuestOnly><LoginPage /></GuestOnly>, '/login')
    await userEvent.type(screen.getByLabelText('Email'), 'student@skillconnect.com')
    await userEvent.type(screen.getByLabelText('Password'), 'Student@123')
    await userEvent.click(screen.getByRole('button', { name: 'Log in' }))

    expect(await screen.findByText('Redirected')).toBeInTheDocument()
    expect(JSON.parse(localStorage.getItem('skillconnect.auth')!).token).toBe('jwt-token')
  })
})

describe('Register form', () => {
  it('validates name, email, password strength and matching passwords', async () => {
    renderPage(<RegisterPage />, '/register')
    await userEvent.type(screen.getByLabelText('Full name'), 'A')
    await userEvent.type(screen.getByLabelText('Email'), 'bad@')
    await userEvent.type(screen.getByLabelText('Password'), 'abcdefgh')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'different1')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

    expect(await screen.findByText('Full name must be at least 2 characters')).toBeInTheDocument()
    expect(screen.getByText('Enter a valid email address')).toBeInTheDocument()
    expect(screen.getByText('Password must contain a number')).toBeInTheDocument()
    expect(screen.getByText('Passwords do not match')).toBeInTheDocument()
    expect(mockedRegister).not.toHaveBeenCalled()
  })

  it('shows a server field error next to the field (email already used)', async () => {
    mockedRegister.mockRejectedValue({
      isAxiosError: true,
      response: { status: 400, data: { message: 'Please correct the highlighted fields', fieldErrors: { email: 'Email already used' } } },
    })
    renderPage(<RegisterPage />, '/register')
    await userEvent.type(screen.getByLabelText('Full name'), 'Asha Verma')
    await userEvent.type(screen.getByLabelText('Email'), 'asha@example.com')
    await userEvent.type(screen.getByLabelText('Password'), 'Secret123')
    await userEvent.type(screen.getByLabelText('Confirm password'), 'Secret123')
    await userEvent.click(screen.getByRole('button', { name: 'Create account' }))

    await waitFor(() => expect(screen.getByText('Email already used')).toBeInTheDocument())
    expect(mockedRegister).toHaveBeenCalledWith({ fullName: 'Asha Verma', email: 'asha@example.com', password: 'Secret123' })
  })
})
