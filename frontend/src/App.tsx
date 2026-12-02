import { createBrowserRouter, RouterProvider } from 'react-router'
import { Toaster } from 'sonner'
import { AuthLayoutRoute } from './components/layout/AuthLayoutRoute'
import { PublicLayout } from './components/layout/PublicLayout'
import { GuestOnly } from './components/routing/RouteGuards'
import { AuthProvider } from './context/AuthContext'
import { LoginPage } from './pages/auth/LoginPage'
import { RegisterPage } from './pages/auth/RegisterPage'
import { HomePage } from './pages/HomePage'
import { NotFoundPage } from './pages/NotFoundPage'

/**
 * Routes are grouped by area so each section stays separate:
 *   public site      /  (home)
 *   authentication   /login, /register
 *   student area     added in Phase 6
 *   admin area       added in Phase 7
 */
const router = createBrowserRouter([
  {
    element: <PublicLayout />,
    children: [
      { index: true, element: <HomePage /> },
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
