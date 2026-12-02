# SkillConnect

**SkillConnect** is an online training platform. Students can browse courses, search them, see the details and enroll. Admins manage the course catalogue.

It is a full-stack project built with a **React** frontend, **Spring Boot microservices** in the backend and a **PostgreSQL** database.

---

## Progress

The project is built in phases, and each phase is pushed to GitHub when it is finished.

| Phase | What it adds | Status |
|------:|--------------|:------:|
| 1 | Project setup, database script, shared security module, **Auth Service** (register, login, JWT, roles) | ✅ Done |
| 2 | **Course Service** (add, update, delete, list, search courses) | ✅ Done |
| 3 | **Enrollment Service** (enroll, my enrollments, talks to Course Service) | ✅ Done |
| 4 | **API Gateway** (one address for the frontend) | ✅ Done |
| 5 | **Frontend foundation**: design system, layouts, home, login and register | ✅ Done |
| 6 | **Student pages**: course catalogue, course details, enroll, My Enrollments | ✅ Done |
| 7 | **Admin area**: dashboard, course management, enrollments, students | ✅ Done |
| 8 | **Docs**: API reference, test results, screenshots | ⏳ Next |

---

## How it works (architecture)

```
             React app (browser)  :5173
                        │
                        ▼
              API Gateway  :8080          ← single entry point
          ┌─────────────┼──────────────┐
          ▼             ▼              ▼
  Auth Service    Course Service   Enrollment Service
     :8081           :8082              :8083
          │             │       ▲      │
          │             │       └──────┘  "does this course exist?" (REST call)
          ▼             ▼              ▼
      users table   courses table   enrollments table
          └─────────── PostgreSQL: skillconnect ───────────┘
```

* **Each service owns one table** and never reads another service's table. When the Enrollment Service needs course information, it **asks the Course Service over REST**.
* **Login uses JWT.** The Auth Service signs a token holding the user's id, name, email and role (`STUDENT` or `ADMIN`). Every other service checks that token on its own, using the same secret key, so it never has to call the Auth Service.

---

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, TypeScript, React Router, Vite, Tailwind CSS 4, React Hook Form + Zod (validation), Axios, Lucide icons, Sonner (toasts) |
| Backend | Java 21, Spring Boot 4.2, Spring Web MVC, Spring Data JPA, Spring Security, Bean Validation |
| Auth | JWT (JJWT 0.13), BCrypt password hashing |
| Gateway | Spring Cloud Gateway 2026.0 (WebFlux) |
| Database | PostgreSQL (H2 in-memory for tests) |
| Testing | JUnit 5, Mockito, Spring MockMvc (backend) · Vitest, Testing Library (frontend) |
| Build | Maven (wrapper included, so Maven does not need to be installed) |

---

## Project structure

```
SkillConnect/
├── backend/
│   ├── pom.xml                ← parent build, builds every service
│   ├── mvnw, mvnw.cmd         ← Maven wrapper (no Maven install needed)
│   ├── common/                ← shared code: JWT check, security helpers, error format
│   ├── auth-service/          ← register / login / users            (port 8081)
│   ├── course-service/        ← course catalogue + search           (port 8082)
│   ├── enrollment-service/    ← enrollments, calls course-service   (port 8083)
│   └── api-gateway/           ← routes /api/** to the right service (port 8080)
├── database/
│   ├── schema.sql             ← creates the users, courses and enrollments tables
│   └── seed.sql               ← sample admin, student and 12 courses
├── scripts/                   ← start-backend / stop-backend helpers
├── docs/                      ← API docs, test results, screenshots (Phase 8)
└── frontend/                  ← React app (see frontend/README.md)
```

---

## What you need to do (one-time setup)

### 1. Install the tools

| Tool | Version | Check with |
|------|---------|-----------|
| Java JDK | 21 or newer | `java -version` |
| PostgreSQL | 14 or newer | `psql --version` |
| Node.js | 20.19 or newer | `node -v` |

Maven is **not** required, because the project includes the Maven wrapper (`mvnw`).

### 2. Create the database

Open **pgAdmin** or **psql** and run:

```sql
CREATE DATABASE skillconnect;
```

The tables are created automatically when the services start. You can also create them yourself with `database/schema.sql` and load sample data with `database/seed.sql`.

### 3. Set your database password

The services connect as `postgres` / `postgres` by default. If your PostgreSQL password is different, set it before you start a service:

```powershell
# Windows PowerShell
$env:DB_PASSWORD = "your-postgres-password"
```

```bash
# macOS / Linux / Git Bash
export DB_PASSWORD=your-postgres-password
```

All settings can be changed with environment variables:

| Variable | Default | Meaning |
|----------|---------|---------|
| `DB_URL` | `jdbc:postgresql://localhost:5432/skillconnect` | Database address |
| `DB_USERNAME` | `postgres` | Database user |
| `DB_PASSWORD` | `postgres` | Database password |
| `JWT_SECRET` | a development key | Key that signs login tokens. **Set your own in production** and use the same value in every service. |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@skillconnect.com` / `Admin@123` | Default admin created on first start |

---

## Running the backend

### Easiest: one command

From the project root:

```powershell
# Windows PowerShell
.\scripts\start-backend.ps1          # with PostgreSQL
.\scripts\start-backend.ps1 -H2      # no PostgreSQL needed (in-memory demo data)
```

```bash
# macOS / Linux / Git Bash
./scripts/start-backend.sh           # with PostgreSQL
./scripts/start-backend.sh --h2      # no PostgreSQL needed
./scripts/stop-backend.sh            # stop everything
```

The script builds the project and starts all four services. After about 20 seconds the API is ready at **http://localhost:8080**.

### Manually (one terminal per service)

From the `backend` folder:

```bash
# 1. build everything and run all tests (do this once)
./mvnw clean install                 # Windows: mvnw.cmd clean install

# 2. start each service in its own terminal
./mvnw -pl auth-service spring-boot:run       # http://localhost:8081
./mvnw -pl course-service spring-boot:run     # http://localhost:8082
./mvnw -pl enrollment-service spring-boot:run # http://localhost:8083
./mvnw -pl api-gateway spring-boot:run        # http://localhost:8080  <- the frontend uses this
```

**No PostgreSQL yet?** Add `-Dspring-boot.run.profiles=h2` to the three service commands (not the gateway). They will use an in-memory database, and the data is lost when they stop.

### Service addresses

| Service | Port | Health check |
|---------|------|--------------|
| **API Gateway** | **8080** | http://localhost:8080/actuator/health |
| Auth Service | 8081 | http://localhost:8081/actuator/health |
| Course Service | 8082 | http://localhost:8082/actuator/health |
| Enrollment Service | 8083 | http://localhost:8083/actuator/health |

## Running the frontend

With the backend running, open a new terminal:

```bash
cd frontend
npm install      # first time only
npm run dev
```

Then open **http://localhost:5173**.

### Demo accounts (created automatically)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@skillconnect.com` | `Admin@123` |
| Student | `student@skillconnect.com` | `Student@123` |

The login page has **Student demo** and **Admin demo** buttons that fill these in for you.

### Pages

| Section | Page | Address |
|---------|------|---------|
| Public | Home: hero search, categories, latest courses, how it works | `/` |
| Auth | Login, with validation and demo-account shortcuts | `/login` |
| Auth | Register, with live password rules | `/register` |
| Public | **Course catalogue**: live search, category chips, level filter. Filters are kept in the URL so searches can be shared. | `/courses?keyword=java&category=Programming` |
| Public | **Course details**: description, facts, fee card, related courses | `/courses/:id` |
| Student | **Enroll** button on the details page. It changes to "You're enrolled" afterwards, and guests are asked to log in first. | `/courses/:id` |
| Student | **My Enrollments / My Learning**: active, cancelled and all tabs, stats, cancel with a confirmation dialog | `/my-enrollments` |
| Admin | **Dashboard**: stat tiles, most popular courses chart, recent enrollments | `/admin` |
| Admin | **Course management**: searchable table, view, edit, delete (with a warning when students are enrolled) | `/admin/courses` |
| Admin | **Add / edit course**: validated form with a live preview card | `/admin/courses/new`, `/admin/courses/:id/edit` |
| Admin | **Enrollments**: every enrollment, search, status filter, cancel | `/admin/enrollments` |
| Admin | **Students**: all accounts with role and active-enrollment count | `/admin/students` |

The admin panel has its own sidebar layout, separate from the student site. Students who open an `/admin` address are redirected. The admin code is only downloaded when an admin opens it.
| Any | Friendly 404 page | any unknown address |

---

## API so far

All endpoints are available through the gateway at **http://localhost:8080**. The gateway routes each one to the right service:

| Path | Goes to |
|------|---------|
| `/api/auth/**`, `/api/users/**` | Auth Service (8081) |
| `/api/courses/**` | Course Service (8082) |
| `/api/enrollments/**` | Enrollment Service (8083) |

The gateway also handles **CORS**, so the React app on `http://localhost:5173` can call the API. Allowed origins can be changed with `CORS_ALLOWED_ORIGINS`.

### Auth Service (port 8081)

| Method | Endpoint | Who | What it does |
|--------|----------|-----|--------------|
| POST | `/api/auth/register` | Anyone | Create a student account. Returns a JWT. |
| POST | `/api/auth/login` | Anyone | Log in. Returns a JWT, or `401` if the email or password is wrong. |
| GET | `/api/auth/me` | Logged in | The current user's profile |
| GET | `/api/users` | Admin | List all users |
| GET | `/api/users/stats` | Admin | Number of students and admins |
| GET | `/api/users/{id}` | Admin | One user |

**Try it:**

```bash
curl -X POST http://localhost:8080/api/auth/login \
     -H "Content-Type: application/json" \
     -d '{"email":"admin@skillconnect.com","password":"Admin@123"}'
```

Send the returned token on later requests as the header `Authorization: Bearer <token>`.

### Course Service (port 8082)

| Method | Endpoint | Who | What it does |
|--------|----------|-----|--------------|
| GET | `/api/courses` | Anyone | All courses, newest first. Optional filters: `?keyword=&category=&level=` |
| GET | `/api/courses/search?keyword=java&category=Programming` | Anyone | Search by name, category, trainer or description |
| GET | `/api/courses/{id}` | Anyone | One course (`404` if it does not exist) |
| GET | `/api/courses/categories` | Anyone | List of category names |
| GET | `/api/courses/batch?ids=1,2,3` | Anyone | Several courses at once (used by the Enrollment Service) |
| POST | `/api/courses` | **Admin** | Add a course (`201`, or `409` if the title is already used) |
| PUT | `/api/courses/{id}` | **Admin** | Update a course |
| DELETE | `/api/courses/{id}` | **Admin** | Delete a course (`204`) |

Course body:

```json
{
  "title": "Spring Boot Microservices",
  "category": "Programming",
  "description": "Build production-style REST APIs with Spring Boot ...",
  "duration": "10 weeks",
  "trainer": "Rahul Mehta",
  "fee": 7999.00,
  "level": "INTERMEDIATE"
}
```

`level` must be `BEGINNER`, `INTERMEDIATE` or `ADVANCED`. 12 sample courses are added automatically when the table is empty.

### Enrollment Service (port 8083)

All endpoints need a token.

| Method | Endpoint | Who | What it does |
|--------|----------|-----|--------------|
| POST | `/api/enrollments` | Student | Enroll the logged-in student. Body: `{"courseId": 3}` |
| GET | `/api/enrollments/student/{studentId}` | That student or admin | A student's enrollments, with live course details |
| GET | `/api/enrollments/my` | Logged in | Shortcut for "my enrollments" |
| GET | `/api/enrollments/check?courseId=3` | Logged in | Is the student already enrolled? (`studentId` is optional, admins only) |
| PATCH | `/api/enrollments/{id}/cancel` | Owner or admin | Cancel an enrollment |
| GET | `/api/enrollments` | Admin | All enrollments |
| GET | `/api/enrollments/stats` | Admin | Total, active and cancelled counts, and how many students are enrolled |

**How the Enrollment Service talks to the Course Service.** When a student enrolls, the Enrollment Service calls `GET /api/courses/{id}` on the Course Service with Spring's **RestClient**.

| Course Service answer | Enrollment Service response |
|-----------------------|-----------------------------|
| `200 OK` | Saves the enrollment and returns `201 Created` |
| `404 Not Found` | `404 "Course 99 does not exist"` |
| Down or erroring | `503 Service Unavailable` with a friendly message |
| Already enrolled | `409 Conflict` |

For "My Enrollments", the course details for all rows come from **one** batch call (`/api/courses/batch?ids=...`). If the Course Service is down, the list still loads, just without the extra details.

**Every error has the same shape:**

```json
{
  "timestamp": "2026-12-02T10:15:30Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Please correct the highlighted fields",
  "path": "/api/auth/register",
  "fieldErrors": { "email": "Enter a valid email address" }
}
```

---

## Tests

```bash
cd backend && ./mvnw test      # backend
cd frontend && npm test        # frontend
```

| Service | Tests | Covers |
|---------|------:|--------|
| **frontend** | 14 | admin course form validation and successful create, admin-only route guard, course search (debounced) and category filter, guest sees "Log in to enroll", **student enrolls successfully**, login and register **form validation**, failed login shows the server message, successful login stores the session and redirects, server field errors shown next to the field |
| auth-service | 12 | register success and validation errors, duplicate email, **successful and failed login**, token required, admin-only endpoints, BCrypt and JWT checks |
| enrollment-service | 12 | **successful enrollment**, duplicate (409), unknown course (404), Course Service down (503), privacy rules, token and role checks, validation, cancel then re-enroll, stats, and the real HTTP call to the Course Service (MockRestServiceServer) |
| api-gateway | 1 | gateway starts, with one route per service |
| course-service | 7 | **create and retrieve a course**, students and anonymous users blocked, validation errors, duplicate title, update then delete, search by keyword and category, batch lookup |
