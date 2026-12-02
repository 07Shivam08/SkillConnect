# SkillConnect – Frontend

React 19 + TypeScript app built with Vite. It talks to the backend only through the **API Gateway** (`http://localhost:8080`).

```bash
npm install        # once
npm run dev        # http://localhost:5173
npm test           # form validation and login tests (Vitest + Testing Library)
npm run build      # production build in dist/
```

To use a different API address, copy `.env.example` to `.env` and change `VITE_API_URL`.

## Folder guide

| Folder | What is inside |
|--------|----------------|
| `src/api/` | One file per backend service (`auth`, `courses`, `enrollments`) plus the shared axios client that adds the JWT and handles errors |
| `src/context/` | `AuthContext`: who is logged in, login/register/logout, auto-logout when the token expires |
| `src/pages/` | One folder per section: `auth/`, `courses/`, `student/`, `admin/` |
| `src/components/ui/` | Reusable design-system pieces: Button, form fields, Badge, Modal, empty/error states |
| `src/components/layout/` | Navbar, Footer, page layouts (public site, auth screens, admin panel) |
| `src/components/routing/` | Route guards: `RequireAuth` (logged in / role) and `GuestOnly` |
| `src/lib/` | Validation rules (zod), formatting helpers, category colours and icons |
| `src/hooks/` | `useAsync` (loading/error state for API calls), `useDebounce` |
