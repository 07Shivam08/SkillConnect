import { api } from './client'
import type { AuthResponse, User, UserStats } from '../types'

export interface LoginPayload {
  email: string
  password: string
}

export interface RegisterPayload {
  fullName: string
  email: string
  password: string
}

export const authApi = {
  login: (payload: LoginPayload) => api.post<AuthResponse>('/auth/login', payload).then((r) => r.data),
  register: (payload: RegisterPayload) => api.post<AuthResponse>('/auth/register', payload).then((r) => r.data),
  me: () => api.get<User>('/auth/me').then((r) => r.data),
}

export const usersApi = {
  getAll: () => api.get<User[]>('/users').then((r) => r.data),
  stats: () => api.get<UserStats>('/users/stats').then((r) => r.data),
}
