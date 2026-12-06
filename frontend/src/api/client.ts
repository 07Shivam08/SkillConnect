import axios, { AxiosError } from 'axios'
import { toast } from 'sonner'
import type { ApiErrorBody } from '../types'

/** Everything goes through the API Gateway. Change it with VITE_API_URL in a .env file. */
export const API_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:8080'

export const api = axios.create({
  baseURL: `${API_URL}/api`,
  headers: { 'Content-Type': 'application/json' },
  // Long timeout: on free hosting a sleeping server can take up to a minute to wake up.
  timeout: 120000,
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

/*
 * Free hosting puts idle servers to sleep. If a request is still running after a few seconds,
 * tell the user instead of leaving them staring at a spinner.
 */
const WAKE_TOAST_ID = 'server-waking'
let pendingRequests = 0
let slowTimer: ReturnType<typeof setTimeout> | undefined

function requestStarted() {
  pendingRequests++
  if (pendingRequests === 1) {
    slowTimer = setTimeout(() => {
      toast.loading('Waking up the server…', {
        id: WAKE_TOAST_ID,
        description: 'The free hosting plan sleeps when idle. The first request can take up to a minute.',
      })
    }, 6000)
  }
}

function requestFinished() {
  pendingRequests = Math.max(0, pendingRequests - 1)
  if (pendingRequests === 0) {
    clearTimeout(slowTimer)
    toast.dismiss(WAKE_TOAST_ID)
  }
}

api.interceptors.request.use((config) => {
  requestStarted()
  if (authToken) {
    config.headers.Authorization = `Bearer ${authToken}`
  }
  return config
})

api.interceptors.response.use(
  (response) => {
    requestFinished()
    return response
  },
  (error: AxiosError<ApiErrorBody>) => {
    requestFinished()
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
      return error.code === 'ECONNABORTED'
        ? 'The server took too long to answer. Please try again.'
        : 'Cannot reach the server. Make sure the backend is running on ' + API_URL + '.'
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
