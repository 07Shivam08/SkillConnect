import axios, { AxiosError } from 'axios'
import type { ApiErrorBody } from '../types'

/** Everything goes through the API Gateway. Change it with VITE_API_URL in a .env file. */
export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
  timeout: 15000,
})

let authToken: string | null = null
let onUnauthorized: (() => void) | null = null

/** Called by AuthContext whenever the user logs in or out. */
export function setAuthToken(token: string | null) {
  authToken = token
}

/** Called by AuthContext so an expired token logs the user out everywhere. */
export function setUnauthorizedHandler(handler: (() => void) | null) {
  onUnauthorized = handler
}

api.interceptors.request.use((config) => {
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`
  }
  return config
})

api.interceptors.response.use(
  (response) => response,
  (error: AxiosError<ApiErrorBody>) => {
    // A 401 on a request that carried a token means the token is no longer valid.
    const isLoginCall = error.config?.url?.startsWith('/auth/')
    if (error.response?.status === 401 && authToken && !isLoginCall) {
      onUnauthorized?.()
    }
    return Promise.reject(error)
  },
)

/** A readable message for any failed request. */
export function getErrorMessage(error: unknown, fallback = 'Something went wrong. Please try again.'): string {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    if (!error.response) {
      return 'Cannot reach the server. Make sure the backend is running on ' + API_URL + '.'
    }
    return error.response.data?.message || fallback
  }
  return fallback
}

/** Per-field messages from a 400 validation error, e.g. { email: "Enter a valid email address" }. */
export function getFieldErrors(error: unknown): Record<string, string> {
  if (axios.isAxiosError<ApiErrorBody>(error)) {
    return error.response?.data?.fieldErrors ?? {}
  }
  return {}
}

export function getStatus(error: unknown): number | undefined {
  return axios.isAxiosError(error) ? error.response?.status : undefined
}
