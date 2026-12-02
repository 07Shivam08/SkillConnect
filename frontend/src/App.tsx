import { lazy } from 'react'
import { createBrowserRouter, RouterProvider } from 'react-router'
import { Toaster } from 'sonner'
import { AdminLayout } from './components/layout/AdminLayout'
import { AuthLayoutRoute } from './components/layout/AuthLayoutRoute'
import { PublicLayout } from './components/layout/PublicLayout'
import { GuestOnly, RequireAuth } from './components/routing/RouteGuards'
import { AuthProvider } from './context/AuthContext'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'
import { CourseDetailsPage } from './pages/courses/CourseDetailsPage'
import { CoursesPage } from './pages/courses/CoursesPage'
import { MyEnrollmentsPage } from './pages/student/MyEnrollmentsPage'

/**
 * Routes are grouped by area so each section stays separate:
 *   public site      /  (home), /courses, /courses/:id
 *   authentication   /login, /register
 *   student area     /my-enrollments (STUDENT only)
 *   admin area       /admin/** (ADMIN only, separate sidebar layout)
 */
// The admin area is only downloaded when an admin opens it (code splitting).
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage').then((m) => ({ default: m.AdminDashboardPage })))
const AdminCoursesPage = lazy(() => import('./pages/admin/AdminCoursesPage').then((m) => ({ default: m.AdminCoursesPage })))
const CourseFormPage = lazy(() => import('./pages/admin/CourseFormPage').then((m) => ({ default: m.CourseFormPage })))
const AdminEnrollmentsPage = lazy(() => import('./pages/admin/AdminEnrollmentsPage').then((m) => ({ default: m.AdminEnrollmentsPage })))
const AdminStudentsPage = lazy(() => import('./pages/admin/AdminStudentsPage').then((m) => ({ default: m.AdminStudentsPage })))

const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
      { path: 'courses', element: <CoursesPage /> },
      { path: 'courses/:id', element: <CourseDetailsPage /> },
      {
        path: 'my-enrollments',
        element: (
          <RequireAuth role="STUDENT">
            <MyEnrollmentsPage />
          </RequireAuth>
        ),
      },
      { path: '*', element: <NotFoundPage /> },
    ],
  },
  {
    path: 'admin',
    element: (
      <RequireAuth role="ADMIN">
        <AdminLayout />
      </RequireAuth>
    ),
    children: [
      { index: true, element: <AdminDashboardPage /> },
      { path: 'courses', element: <AdminCoursesPage /> },
      { path: 'courses/new', element: <CourseFormPage /> },
      { path: 'courses/:id/edit', element: <CourseFormPage /> },
      { path: 'enrollments', element: <AdminEnrollmentsPage /> },
      { path: 'students', element: <AdminStudentsPage /> },
    ],
  },
  {
    element: <AuthLayoutRoute />,
    children: [
      { path: 'login', element: <GuestOnly><LoginPage /></GuestOnly> },
      { path: 'register', element: <GuestOnly><RegisterPage /></GuestOnly> },
    ],
  },
])

export default function App() {
  return (
    <AuthProvider>
      <RouterProvider router={router} />
      <Toaster position="top-right" richColors closeButton toastOptions={{ style: { fontFamily: 'inherit' } }} />
    </AuthProvider>
  )
}
