# SkillConnect

**SkillConnect** is an online training platform. **Students** register, browse and search courses, read the details and enroll in one click. **Admins** manage the course catalogue and see who is enrolled.

It is a full-stack project:

**React** frontend → **API Gateway** → **Spring Boot microservices** → **Spring Data JPA** → **PostgreSQL**

> 🌐 **Live demo: [skillconnect-rho.vercel.app](https://skillconnect-rho.vercel.app)**
> Website on Vercel · 4 Spring Boot services on Render · PostgreSQL on Neon. Log in with the demo buttons on the login page.
> *Free hosting sleeps when idle, so the first visit can take about a minute while the server wakes up.*

![Home page](docs/screenshots/01-home.png)

> 📘 **New to the project?** Start with the two team guides (PDF):
> **[Part 1 – What is SkillConnect?](docs/SkillConnect-Part1-What-Is-SkillConnect.pdf)** (plain language, every screen explained) ·
> **[Part 2 – How we built it](docs/SkillConnect-Part2-How-We-Built-It.pdf)** (tech stack, microservices, why not a monolith, viva questions)

---

## Contents

1. [Features](#features)
2. [Screenshots](#screenshots)
3. [How it works](#how-it-works-architecture)
4. [Tech stack](#tech-stack)
5. [Project structure](#project-structure)
6. [What you need to do (setup)](#what-you-need-to-do-one-time-setup)
7. [Running the app](#running-the-app)
8. [Demo walkthrough](#demo-walkthrough)
9. [API summary](#api-summary)
10. [Tests](#tests)
11. [Requirements checklist](#requirements-checklist)
12. [Deployment](#deployment)
13. [Troubleshooting](#troubleshooting)

---

## Features

**Student**

* Register and log in, with validation and clear error messages
* Browse all courses, then **search** by name, trainer or topic and filter by **category** and **level**
* Course details page with the fee, trainer, duration and level
* **Enroll** in one click. Duplicate enrollment is prevented, and a cancelled course can be re-joined.
* **My Enrollments ("My Learning")**: active and cancelled tabs, stats, cancel with confirmation

**Admin**

* Log in to a separate **Admin panel** with its own sidebar
* **Dashboard**: course, enrollment and student counts, most popular courses, recent activity
* **Add, update and delete courses**, with a validated form and a live preview card
* View **all enrollments** (search, filter, cancel) and **all students**

**Under the hood**

* 3 microservices plus an API gateway. Each service owns its own table.
* JWT login, BCrypt-hashed passwords, and STUDENT/ADMIN roles enforced in **every** service
* The Enrollment Service **calls the Course Service over REST** to confirm a course exists
* One JSON error format for every API, and friendly messages in the UI
* 51 automated tests, plus end-to-end flows checked in a real browser against **real PostgreSQL** (Neon)

---

## Screenshots

| | |
|---|---|
| **Login** (with demo-account shortcuts)<br>![Login](docs/screenshots/02-login.png) | **Form validation**<br>![Register validation](docs/screenshots/03-register-validation.png) |
| **Course catalogue**<br>![Courses](docs/screenshots/04-courses.png) | **Search + category filter**<br>![Search](docs/screenshots/05-search.png) |
| **Course details + enroll**<br>![Course details](docs/screenshots/06-course-details.png) | **My Enrollments**<br>![My enrollments](docs/screenshots/07-my-enrollments.png) |
| **Admin dashboard**<br>![Admin dashboard](docs/screenshots/08-admin-dashboard.png) | **Admin: manage courses**<br>![Admin courses](docs/screenshots/09-admin-courses.png) |
| **Admin: add / edit course**<br>![Course form](docs/screenshots/10-admin-course-form.png) | **Admin: all enrollments**<br>![Admin enrollments](docs/screenshots/11-admin-enrollments.png) |
| **Admin: students**<br>![Admin students](docs/screenshots/12-admin-students.png) | **Failed login message**<br>![Failed login](docs/screenshots/02b-login-failed.png) |

Mobile: [home](docs/screenshots/13-mobile-home.png) · [catalogue](docs/screenshots/14-mobile-courses.png)

---

## How it works (architecture)

```
             React app (browser)  :5173
                        │  every request goes to one address
                        ▼
              API Gateway  :8080          ← routes /api/** + handles CORS
          ┌─────────────┼──────────────┐
          ▼             ▼              ▼
  Auth Service    Course Service   Enrollment Service
     :8081           :8082              :8083
          │             │       ▲      │
          │             │       └──────┘  REST: "does course 3 exist?"
          ▼             ▼              ▼
      users table   courses table   enrollments table
          └─────────── PostgreSQL: skillconnect ───────────┘
```

* **Each service owns one table** and never reads another service's table. When the Enrollment Service needs course data, it **asks the Course Service** (`GET /api/courses/{id}`) using Spring's `RestClient`.
* **Login uses JWT.** The Auth Service signs a token holding the user's id, name, email and role. The other services check that token themselves, using the shared secret, so they never have to call the Auth Service.
* **When something fails, the app says so clearly.** An unknown course returns `404`. A duplicate enrollment returns `409`. If the Course Service is down, enrolling returns `503`, and "My Enrollments" still loads, just without the extra course details.

---

## Tech stack

| Layer | Technology |
|-------|------------|
| Frontend | React 19, TypeScript, React Router, Vite, Tailwind CSS 4, React Hook Form + Zod (validation), Axios, Lucide icons, Sonner (toasts) |
| Backend | Java 21, Spring Boot 4.2, Spring Web MVC, Spring Data JPA, Spring Security, Bean Validation |
| Auth | JWT (JJWT 0.13, HS384), BCrypt |
| Gateway | Spring Cloud Gateway 2026.0 (WebFlux) |
| Service-to-service | Spring `RestClient` |
| Database | PostgreSQL (H2 in-memory for tests and the optional demo mode) |
| Testing | JUnit 5, Mockito, MockMvc, MockRestServiceServer · Vitest, Testing Library |
| Build | Maven (wrapper included) · npm |

---

## Project structure

```
SkillConnect/
├── backend/
│   ├── pom.xml                ← parent build: builds every service
│   ├── mvnw, mvnw.cmd         ← Maven wrapper (no Maven install needed)
│   ├── common/                ← shared code: JWT check, security helpers, error format
│   ├── auth-service/          ← register, login, users              (port 8081)
│   ├── course-service/        ← course catalogue + search           (port 8082)
│   ├── enrollment-service/    ← enrollments, calls course-service   (port 8083)
│   └── api-gateway/           ← routes /api/** to the right service (port 8080)
│                                 (each service folder has a Dockerfile)
├── frontend/                  ← React app (see frontend/README.md)
│   └── src/
│       ├── api/               ← one file per backend service
│       ├── pages/             ← auth/, courses/, student/, admin/ (separate sections)
│       ├── components/        ← ui/ (design system), layout/, course/, routing/
│       ├── context/           ← AuthContext (who is logged in)
│       └── lib/, hooks/       ← validation rules, formatting, data-loading hook
├── database/
│   ├── schema.sql             ← creates users, courses, enrollments
│   └── seed.sql               ← demo admin, demo student and 12 courses
├── docs/
│   ├── API.md                 ← full API documentation
│   ├── TESTING.md             ← test cases and results
│   ├── DEPLOYMENT.md          ← how to put it live (Vercel + Render + Neon)
│   ├── SkillConnect-Part1-…pdf ← team guide: what the project is
│   ├── SkillConnect-Part2-…pdf ← team guide: how it is built
│   └── screenshots/           ← screenshots of the major screens
├── scripts/                   ← start-backend (.ps1 / .sh), stop-backend.sh
└── render.yaml                ← Render Blueprint: creates the 4 backend services
```

Each service follows the same layers: `controller` → `service` → `repository` → `entity`, with `dto` request/response classes and a `config` package for security.

---

## What you need to do (one-time setup)

### 1. Install the tools

| Tool | Version | Check with | Download |
|------|---------|-----------|----------|
| Java JDK | 21 or newer | `java -version` | https://adoptium.net |
| Node.js | 20.19 or newer | `node -v` | https://nodejs.org |
| PostgreSQL | 14 or newer | `psql --version` | https://www.postgresql.org/download/ |

You do **not** need to install Maven. The project includes the Maven wrapper (`mvnw`).

> **No PostgreSQL yet?** You can still run the whole app with the in-memory **H2 demo mode**. See [Running the app](#running-the-app). Data is lost when the services stop.

### 2. Create the database

When you install PostgreSQL, remember the password you choose for the `postgres` user. Then open **pgAdmin** or **SQL Shell (psql)** and run:

```sql
CREATE DATABASE skillconnect;
```

That's all. The tables and demo data are created automatically when the services start. If you prefer to do it by hand, run `database/schema.sql` and then `database/seed.sql`.

### 3. Tell the services your database password

By default the services connect as user `postgres` with password `postgres`. If your password is different, set it in the terminal **before** starting the backend:

```powershell
# Windows PowerShell
$env:DB_PASSWORD = "your-postgres-password"
```

```bash
# macOS / Linux / Git Bash
export DB_PASSWORD=your-postgres-password
```

### Optional settings (environment variables)

| Variable | Default | Meaning |
|----------|---------|---------|
| `DB_URL` | `jdbc:postgresql://localhost:5432/skillconnect` | Database address |
| `DB_USERNAME` / `DB_PASSWORD` | `postgres` / `postgres` | Database login |
| `JWT_SECRET` | a development key | Key that signs login tokens (Base64, at least 256 bits). **Use your own in production** and give every service the same value. |
| `JWT_EXPIRATION_MINUTES` | `120` | How long a login lasts |
| `ADMIN_EMAIL` / `ADMIN_PASSWORD` | `admin@skillconnect.com` / `Admin@123` | Default admin created on first start |
| `CORS_ALLOWED_ORIGINS` | `http://localhost:5173,...` | Frontend addresses allowed to call the gateway |
| `DATABASE_URL` | – | A cloud connection string such as `postgresql://user:pass@host/db?sslmode=require` (Neon, Render, Railway). When set, it replaces `DB_URL`, `DB_USERNAME` and `DB_PASSWORD`. |
| `DB_POOL_SIZE` | `5` | Database connections per service |
| `VITE_API_URL` (frontend `.env`) | `http://localhost:8080` | Where the React app sends API calls |

**No API keys or paid services are needed.** Everything runs locally.

---

## Running the app

### Step 1: start the backend (all 4 services)

From the project root:

```powershell
# Windows PowerShell
.\scripts\start-backend.ps1          # with PostgreSQL
.\scripts\start-backend.ps1 -H2      # demo mode, no PostgreSQL needed
```

```bash
# macOS / Linux / Git Bash
./scripts/start-backend.sh           # with PostgreSQL
./scripts/start-backend.sh --h2      # demo mode
./scripts/stop-backend.sh            # stop everything
```

The script builds the project and starts each service. After about 20 seconds the API is ready at **http://localhost:8080**.

<details>
<summary>Prefer to start each service by hand?</summary>

```bash
cd backend
./mvnw clean install                          # build + run all tests (once)
./mvnw -pl auth-service spring-boot:run       # terminal 1 → :8081
./mvnw -pl course-service spring-boot:run     # terminal 2 → :8082
./mvnw -pl enrollment-service spring-boot:run # terminal 3 → :8083
./mvnw -pl api-gateway spring-boot:run        # terminal 4 → :8080
```

For demo mode, add `-Dspring-boot.run.profiles=h2` to the first three commands.
</details>

Check that everything is up: http://localhost:8080/actuator/health should show `{"status":"UP"}`. The same works on ports 8081–8083.

### Step 2: start the frontend

```bash
cd frontend
npm install      # first time only
npm run dev
```

Open **http://localhost:5173** 🎉

### Demo accounts (created automatically)

| Role | Email | Password |
|------|-------|----------|
| Admin | `admin@skillconnect.com` | `Admin@123` |
| Student | `student@skillconnect.com` | `Student@123` |

The login page has **Student demo** and **Admin demo** buttons that fill these in.

---

## Demo walkthrough

A 5-minute script for the project presentation.

**Student:** Register/Login → View Courses → Search → View Details → Enroll → My Enrollments

1. Open http://localhost:5173 and click **Get started**. Try submitting the empty form to show validation, then register a new student.
2. You land on **Courses**. Type `java` in the search box, then click the **Programming** chip.
3. Open a course and click **Enroll now**. A success message appears, and the button changes to "You're enrolled".
4. Go to **My Learning** to see the enrollment. Cancel it, then enroll again.

**Admin:** Login → Dashboard → Add Course → Update Course → Delete Course → View Courses

1. Log out, then click **Admin demo** → **Log in**. You land on the **Dashboard**.
2. **Add course**: submit it empty to show validation, then fill it in and watch the live preview → **Create course**.
3. **Edit** the course (change the fee) → **Save changes**.
4. **Delete** it. The dialog warns if students are enrolled.
5. Visit **Enrollments** and **Students**.
6. Bonus: log in as a student and open `/admin`. You are redirected, because the page is admin-only.

---

## API summary

Full documentation with request and response examples: **[docs/API.md](docs/API.md)**

| Method | Endpoint | Who |
|--------|----------|-----|
| POST | `/api/auth/register` · `/api/auth/login` | Anyone |
| GET | `/api/auth/me` | Logged in |
| GET | `/api/users` · `/api/users/stats` · `/api/users/{id}` | Admin |
| GET | `/api/courses` · `/api/courses/{id}` · `/api/courses/search?keyword=&category=&level=` · `/api/courses/categories` | Anyone |
| POST · PUT · DELETE | `/api/courses` · `/api/courses/{id}` | Admin |
| POST | `/api/enrollments` `{"courseId": 3}` | Student |
| GET | `/api/enrollments/student/{studentId}` · `/api/enrollments/my` · `/api/enrollments/check?courseId=` | Owner or admin |
| PATCH | `/api/enrollments/{id}/cancel` | Owner or admin |
| GET | `/api/enrollments` · `/api/enrollments/stats` | Admin |

---

## Tests

```bash
cd backend  && ./mvnw test     # 37 backend tests
cd frontend && npm test        # 14 frontend tests
```

**51 tests, all passing.** Every test case and its result is listed in **[docs/TESTING.md](docs/TESTING.md)**.

| Area | Tests | Highlights |
|------|------:|-----------|
| auth-service | 12 | successful and failed login, register validation, duplicate email, token and role checks |
| course-service | 7 | create and retrieve, update/delete, search and filter, validation, admin-only writes |
| enrollment-service | 12 | successful enrollment, duplicate (409), missing course (404), Course Service down (503), privacy, the real HTTP call to the Course Service |
| api-gateway | 1 | a route for every service |
| common | 5 | cloud `DATABASE_URL` parsing (Neon format, special characters in passwords, JDBC pass-through) |
| frontend | 14 | login/register/course form validation, failed and successful login, search, enroll, admin route guard |

---

## Requirements checklist

How each item in the project brief is covered.

| Brief | Where |
|-------|-------|
| React frontend | `frontend/`: components, props and state, forms, React Router, API calls |
| ≥ 2 Spring Boot microservices | **Course Service** + **Enrollment Service**, plus optional **Auth Service** and **API Gateway** |
| Course Service: add, update, delete, get all, get by id, search | `CourseController`: all 6, plus categories and batch |
| Enrollment Service: enroll, get by student, already-enrolled check | `EnrollmentController`: all 3, plus cancel, all and stats |
| Auth Service: register, login, STUDENT/ADMIN roles | `auth-service` with JWT and BCrypt |
| PostgreSQL + Spring Data JPA, tables users / courses / enrollments | `database/schema.sql`, JPA entities and repositories |
| Microservice communication | Enrollment → Course via `RestClient` (`RestCourseClient`) |
| Login form, identity stored, roles, admin-only course management | `AuthContext` (localStorage), route guards, Spring Security rules in each service |
| Login/Register, course list, details, enroll, My Enrollments, admin page | all built, see [Screenshots](#screenshots) |
| Form validation, error and success messages | Zod + React Hook Form, server field errors, toasts |
| ≥ 3 backend API tests | 27 API tests (51 tests in total) |
| Optional: Spring Cloud Gateway, JWT | both included |
| Deliverables: code, DB script, README, API docs, screenshots, test results, Git repo | this repository: `database/`, `docs/API.md`, `docs/screenshots/`, `docs/TESTING.md` |

### Suggested team split (team of 3–4)

| Member | Part of the code |
|--------|------------------|
| 1: Frontend | `frontend/` |
| 2: Course microservice | `backend/course-service`, `database/` |
| 3: Enrollment and Auth microservices | `backend/enrollment-service`, `backend/auth-service`, `backend/common` |
| 4: Integration, testing, docs | `backend/api-gateway`, `scripts/`, `docs/`, tests |

---

## Deployment

The project is set up to run live for free:

| Part | Host | Config in this repo |
|------|------|--------------------|
| React website | **Vercel**: [skillconnect-rho.vercel.app](https://skillconnect-rho.vercel.app) | `frontend/vercel.json`, `frontend/.env.production` |
| 4 Spring Boot services | **Render** (Docker): API at [skillconnect-shivam-gateway.onrender.com](https://skillconnect-shivam-gateway.onrender.com/api/courses) | `render.yaml`, `backend/*/Dockerfile` |
| PostgreSQL | **Neon** | `DATABASE_URL` setting |

Step-by-step guide: **[docs/DEPLOYMENT.md](docs/DEPLOYMENT.md)**.

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| `password authentication failed for user "postgres"` | Set `DB_PASSWORD` to your PostgreSQL password (see setup step 3). |
| `database "skillconnect" does not exist` | Run `CREATE DATABASE skillconnect;`. |
| Port 8080–8083 or 5173 already in use | Stop the other program, or change it with `GATEWAY_PORT`, `AUTH_SERVICE_PORT` and so on. |
| The website says "Cannot reach the server" | The backend isn't running. Start it and check http://localhost:8080/actuator/health. |
| Enrolling says "Course Service is not available" | Start `course-service` (port 8082). |
| PowerShell won't run the start script | Run `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned` once. |
| `./mvnw: Permission denied` (macOS/Linux) | `chmod +x backend/mvnw scripts/*.sh` |
