import { createBrowserRouter, RouterProvider } from 'react-router'
import { Toaster } from 'sonner'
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
 *   admin area       added in Phase 7
 */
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
