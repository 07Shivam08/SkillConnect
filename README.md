# SkillConnect

A course enrollment platform built with React and Spring Boot microservices. Students can browse training courses, search them and enroll. Admins manage the course catalogue and can see who is enrolled in what.

**Live demo:** https://skillconnect-rho.vercel.app

The backend runs on Render's free plan, which puts services to sleep when they are idle, so the first request after a while can take up to a minute.

## Features

**Students**
- Register and log in
- Browse all courses, search by name, and filter by category or level
- View course details and enroll
- See their enrollments, cancel an enrollment and enroll again later

**Admins**
- Dashboard with course, enrollment and student counts
- Add, edit and delete courses
- View all enrollments and registered users

## Tech stack

| Layer | Technologies |
|-------|--------------|
| Frontend | React 19, TypeScript, Vite, React Router, Tailwind CSS, React Hook Form, Zod, Axios |
| Backend | Java 21, Spring Boot 4.2, Spring Web, Spring Data JPA, Spring Security, JWT, Spring Cloud Gateway |
| Database | PostgreSQL |
| Testing | JUnit 5, Mockito, MockMvc, Vitest, React Testing Library |

## Architecture

```
React app
    |
API Gateway (8080)
    |-- /api/auth, /api/users  -> Auth Service       (8081) -> users
    |-- /api/courses           -> Course Service     (8082) -> courses
    |-- /api/enrollments       -> Enrollment Service (8083) -> enrollments
                                        |
                                        +-- REST call to Course Service
```

| Service | Responsibility |
|---------|----------------|
| `api-gateway` | Single entry point for the frontend. Routes requests to the right service and handles CORS. |
| `auth-service` | Registration, login and roles (STUDENT / ADMIN). Issues JWT tokens. |
| `course-service` | Course CRUD and search. |
| `enrollment-service` | Enrollments. Calls the Course Service to check that a course exists before enrolling a student. |
| `common` | Shared library: JWT validation, security helpers and a common error response format. |

Each service owns its own table and doesn't access the other services' tables. The services validate the JWT themselves using a shared secret, so they don't need to call the Auth Service on every request.

## Project structure

```
backend/
  api-gateway/
  auth-service/
  course-service/
  enrollment-service/
  common/
database/
  schema.sql        tables
  seed.sql          sample data (admin, student, 12 courses)
deliverables/       user guide, API documentation, test cases and screenshots
frontend/
scripts/            helper scripts to start all backend services
```

## Running locally

### Prerequisites

- Java 21 or newer
- Node.js 20 or newer
- PostgreSQL

Maven isn't required because the backend includes the Maven wrapper.

### 1. Database

```sql
CREATE DATABASE skillconnect;
```

The tables and sample data are created when the services start. You can also run `database/schema.sql` and `database/seed.sql` manually.

The services connect as `postgres` / `postgres` by default. If your password is different, set `DB_PASSWORD` before starting them.

### 2. Backend

```bash
cd backend
./mvnw clean install

./mvnw -pl auth-service spring-boot:run
./mvnw -pl course-service spring-boot:run
./mvnw -pl enrollment-service spring-boot:run
./mvnw -pl api-gateway spring-boot:run
```

Run each service in a separate terminal. You can also start everything at once with `scripts/start-backend.ps1` (Windows) or `scripts/start-backend.sh`.

To run without PostgreSQL, use the in-memory H2 profile: add `-Dspring-boot.run.profiles=h2` to the auth, course and enrollment commands, or pass `-H2` / `--h2` to the start script.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

Open http://localhost:5173.

### Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@skillconnect.com | Admin@123 |
| Student | student@skillconnect.com | Student@123 |

### Configuration

| Variable | Default | Description |
|----------|---------|-------------|
| `DB_URL` | `jdbc:postgresql://localhost:5432/skillconnect` | Database URL |
| `DB_USERNAME` / `DB_PASSWORD` | `postgres` / `postgres` | Database credentials |
| `DATABASE_URL` | – | A `postgresql://user:password@host/db` connection string; used instead of the three settings above when set |
| `JWT_SECRET` | development key | Token signing key, must be the same in all services |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173` | Allowed frontend origins (gateway) |
| `VITE_API_URL` | `http://localhost:8080` | Gateway URL used by the frontend |

## API

All requests go through the gateway at `http://localhost:8080`.

| Method | Endpoint | Access |
|--------|----------|--------|
| POST | `/api/auth/register` | Public |
| POST | `/api/auth/login` | Public |
| GET | `/api/auth/me` | Logged in |
| GET | `/api/users`, `/api/users/stats` | Admin |
| GET | `/api/courses` | Public |
| GET | `/api/courses/{id}` | Public |
| GET | `/api/courses/search?keyword=&category=&level=` | Public |
| GET | `/api/courses/categories` | Public |
| POST | `/api/courses` | Admin |
| PUT | `/api/courses/{id}` | Admin |
| DELETE | `/api/courses/{id}` | Admin |
| POST | `/api/enrollments` | Student |
| GET | `/api/enrollments/student/{studentId}` | Owner or admin |
| GET | `/api/enrollments/check?courseId=` | Logged in |
| PATCH | `/api/enrollments/{id}/cancel` | Owner or admin |
| GET | `/api/enrollments`, `/api/enrollments/stats` | Admin |

Protected endpoints expect an `Authorization: Bearer <token>` header. Errors are returned in the same format from every service:

```json
{
  "status": 409,
  "error": "Conflict",
  "message": "You are already enrolled in this course",
  "path": "/api/enrollments"
}
```

## Tests

```bash
cd backend && ./mvnw test
cd frontend && npm test
```

The backend tests cover the REST APIs of each service (login, validation, course CRUD and search, enrollment rules, role checks) and the call from the Enrollment Service to the Course Service. The frontend tests cover form validation, login and the enroll flow.

## Deliverables

| Item | Location |
|------|----------|
| Frontend source code | [`frontend/`](frontend) |
| Backend microservices source code | [`backend/`](backend) |
| Database scripts | [`database/schema.sql`](database/schema.sql), [`database/seed.sql`](database/seed.sql) |
| User guide | [`deliverables/USER_GUIDE.md`](deliverables/USER_GUIDE.md) |
| API documentation | [`deliverables/API.md`](deliverables/API.md) |
| Test cases and results | [`deliverables/TESTING.md`](deliverables/TESTING.md) |
| Screenshots | [`deliverables/screenshots/`](deliverables/screenshots) |
| Live demo | https://skillconnect-rho.vercel.app |

## Deployment

- **Frontend:** Vercel, with `frontend` as the root directory.
- **Backend:** each service is deployed to Render as a Docker web service, using the `Dockerfile` in its folder with `backend` as the build context.
- **Database:** PostgreSQL on Neon, passed to the services through `DATABASE_URL`.
