import { render } from '@testing-library/react'
import type { ReactElement } from 'react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { AuthProvider } from '../context/AuthContext'

/**
 * Renders a page inside the real AuthProvider and an in-memory router at `path`.
 * Use `routePattern` for pages that read URL params, e.g. ('/courses/2', '/courses/:id').
 */
export function renderPage(element: ReactElement, path = '/', routePattern = path) {
  const router = createMemoryRouter(
    [
      { path: routePattern, element },
      { path: '*', element: <p>Redirected</p> },
    ],
    { initialEntries: [path] },
  )
  return render(
    <AuthProvider>
      <RouterProvider router={router} />
    </AuthProvider>,
  )
}
