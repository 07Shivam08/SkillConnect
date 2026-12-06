# SkillConnect – Test Cases and Results

**51 automated tests, all passing:** 37 backend and 14 frontend.
Last run: 2 Dec 2026 on Windows 11, Java 22 (compiling for Java 21), Node 22.

```bash
cd backend  && ./mvnw test     # 37 tests (JUnit 5, Mockito, MockMvc, MockRestServiceServer)
cd frontend && npm test        # 14 tests (Vitest, Testing Library)
```

Backend tests use an in-memory H2 database (PostgreSQL mode), so they need no setup.

## How the tests map to the project requirements

| Requirement (from the brief) | Covered by |
|------------------------------|------------|
| At least 3 backend API tests | 27 MockMvc API tests across 3 services |
| Validation of important form fields | `registerValidationErrors`, `validationErrors` (course), `validation` (enrollment), plus 4 frontend form tests |
| Successful and unsuccessful login | `loginSuccess`, `loginWrongPassword`, `loginUnknownUser`, `loginWithWrongPasswordFails`, frontend "login fails / succeeds" |
| Course creation and retrieval | `createAndRetrieveCourse`, `updateAndDelete`, frontend "creates a course with valid data" |
| Successful enrollment | `enrollSuccessfully`, `cancelAndReEnroll`, frontend "lets a student enroll" |

---

## Backend: 37 tests ✅

### Auth Service: `AuthControllerIntegrationTest` (8 API tests)

| # | Test | Input | Expected | Result |
|---|------|-------|----------|--------|
| 1 | registerSuccess | valid name, email, password | 201, JWT returned, role STUDENT, no password in response | ✅ Pass |
| 2 | registerValidationErrors | empty name, bad email, short password | 400 with a message for each field | ✅ Pass |
| 3 | registerDuplicateEmail | same email twice | 2nd request returns 409 | ✅ Pass |
| 4 | loginSuccess | admin@skillconnect.com / Admin@123 | 200, JWT, role ADMIN | ✅ Pass |
| 5 | loginWrongPassword | correct email, wrong password | 401 "Invalid email or password" | ✅ Pass |
| 6 | loginUnknownUser | email that is not registered | 401 | ✅ Pass |
| 7 | meRequiresToken | /me without, then with a token | 401, then 200 | ✅ Pass |
| 8 | userListIsAdminOnly | /api/users as a student, then as an admin | 403, then 200 | ✅ Pass |

### Auth Service: `AuthServiceTest` (4 unit tests, Mockito)

| # | Test | Expected | Result |
|---|------|----------|--------|
| 9 | registerRejectsDuplicateEmail | ConflictException, nothing saved | ✅ Pass |
| 10 | loginWithCorrectPasswordReturnsValidToken | token contains the right user id and role | ✅ Pass |
| 11 | loginWithWrongPasswordFails | UnauthorizedException | ✅ Pass |
| 12 | tamperedTokenIsRejected | a modified token is not accepted | ✅ Pass |

### Course Service: `CourseControllerIntegrationTest` (7 API tests)

| # | Test | Expected | Result |
|---|------|----------|--------|
| 13 | createAndRetrieveCourse | admin POST returns 201 + Location; GET by id works without a token; list has 1 | ✅ Pass |
| 14 | onlyAdminsCanCreate | student gets 403, no token gets 401 | ✅ Pass |
| 15 | validationErrors | empty title, short description, negative fee give 400 with field messages | ✅ Pass |
| 16 | duplicateTitle | "docker basics" after "Docker Basics" gives 409 | ✅ Pass |
| 17 | updateAndDelete | PUT returns 200 with new values; DELETE returns 204; then GET returns 404 | ✅ Pass |
| 18 | searchCourses | keyword "JAVA" finds 2; category "design" finds 1; keyword + wrong category finds 0; categories sorted | ✅ Pass |
| 19 | batchLookup | ids=a,b,99999 returns 2 | ✅ Pass |

### Enrollment Service: `EnrollmentControllerIntegrationTest` (8 API tests, Course Service mocked)

| # | Test | Expected | Result |
|---|------|----------|--------|
| 20 | enrollSuccessfully | 201 ENROLLED; listed under the student with course details; check says enrolled=true | ✅ Pass |
| 21 | duplicateEnrollment | 2nd enroll gives 409 "You are already enrolled in this course" | ✅ Pass |
| 22 | courseMustExist | unknown course gives 404 "Course 99 does not exist" | ✅ Pass |
| 23 | courseServiceDown | Course Service unavailable gives 503 | ✅ Pass |
| 24 | privacyRules | another student gets 403; admin gets 200; GET all is admin-only | ✅ Pass |
| 25 | authenticationRules | no token gives 401; admin trying to enroll gives 403 | ✅ Pass |
| 26 | validation | missing courseId gives 400 "Course id is required" | ✅ Pass |
| 27 | cancelAndReEnroll | other student can't cancel (403); owner cancels; re-enroll re-activates the same row; stats add up | ✅ Pass |

### Enrollment Service: `RestCourseClientTest` (4 tests, service-to-service HTTP)

| # | Test | Expected | Result |
|---|------|----------|--------|
| 28 | returnsCourseWhenItExists | calls `GET /api/courses/5` and reads the JSON (extra fields ignored) | ✅ Pass |
| 29 | returnsEmptyWhenCourseServiceSays404 | 404 becomes "not found" | ✅ Pass |
| 30 | serverErrorBecomesServiceUnavailable | 500 becomes ServiceUnavailableException | ✅ Pass |
| 31 | batchLookupSendsAllIdsInOneCall | one call to `/api/courses/batch?ids=1,2` | ✅ Pass |

### API Gateway: `GatewayRoutesTest` (1 test)

| # | Test | Expected | Result |
|---|------|----------|--------|
| 32 | hasARouteForEveryService | routes for auth, course and enrollment services pointing at the configured addresses | ✅ Pass |

### Common module: `DatabaseUrlEnvironmentPostProcessorTest` (5 tests, cloud database settings)

| # | Test | Expected | Result |
|---|------|----------|--------|
| 33 | convertsNeonStyleUrl | `postgresql://user:p%40ss:word@host/db?sslmode=require&channel_binding=require` becomes a JDBC URL, user and decoded password | ✅ Pass |
| 34 | keepsPortAndAcceptsPostgresScheme | `postgres://…:6543/…` keeps the port | ✅ Pass |
| 35 | jdbcUrlIsUsedAsIs | a `jdbc:` value is used unchanged | ✅ Pass |
| 36 | overridesApplicationSettingsOnlyWhenSet | nothing changes without `DATABASE_URL`; with it, it wins | ✅ Pass |
| 37 | rejectsOtherDatabases | `mysql://…` is refused with a clear message | ✅ Pass |

---

## Frontend: 14 tests ✅

| # | File › Test | Result |
|---|-------------|--------|
| 1 | Login › empty fields show "Email is required" / "Password is required", no API call | ✅ Pass |
| 2 | Login › invalid email address is rejected | ✅ Pass |
| 3 | Login › **wrong password** shows the server's "Invalid email or password" | ✅ Pass |
| 4 | Login › **successful login** stores the session and redirects | ✅ Pass |
| 5 | Register › short name, bad email, password without a number, passwords not matching | ✅ Pass |
| 6 | Register › server field error ("email already used") shown next to the field | ✅ Pass |
| 7 | Catalogue › lists courses; search runs after typing stops | ✅ Pass |
| 8 | Catalogue › clicking a category chip filters | ✅ Pass |
| 9 | Course details › guests see "Log in to enroll" | ✅ Pass |
| 10 | Course details › **student enrolls** and sees "You're enrolled in this course" | ✅ Pass |
| 11 | Admin course form › required fields, short description, negative fee | ✅ Pass |
| 12 | Admin course form › **creates a course** with valid data (correct payload sent) | ✅ Pass |
| 13 | Route guard › students are redirected away from admin pages | ✅ Pass |
| 14 | Route guard › admins are let in | ✅ Pass |

---

## Manual end-to-end checks (real browser + all services running)

These were run in Chrome against the running gateway and services.

| Flow | Steps | Result |
|------|-------|--------|
| Student journey | Register through the form → redirected to /courses → search "docker" (URL updates to `?keyword=docker`) → open course → **Enroll now** → "You're enrolled" → My Learning lists it → Cancel → confirm dialog → Active tab empty | ✅ Pass |
| Admin journey | Login with "Admin demo" → /admin → Add course with empty form (errors shown) → fill and create → listed → Edit fee to ₹4,999 → saved → Delete → confirm → removed → Students page lists users | ✅ Pass |
| Microservice communication | Enroll in course 999 through the gateway → `404 "Course 999 does not exist"` (decided by the Course Service) | ✅ Pass |
| Role protection | Student POST /api/courses → 403; no token POST /api/enrollments → 401 | ✅ Pass |
| CORS | Pre-flight from http://localhost:5173 → `Access-Control-Allow-Origin` returned by the gateway | ✅ Pass |

---

## Verified on real PostgreSQL (Neon, PostgreSQL 18.7)

Run on 6 Dec 2026 against a fresh, empty Neon database, with the services configured only through `DATABASE_URL`.

| Check | Result |
|-------|--------|
| `database/schema.sql` runs on an empty database | ✅ 3 tables created |
| `database/seed.sql` loads the demo data | ✅ 2 users, 12 courses |
| All 4 services start against PostgreSQL; Hibernate accepts the script's tables | ✅ no errors or warnings |
| API checks through the gateway: browse, search, good and bad login, register, enroll, duplicate (409), unknown course (404), student blocked from creating courses (403), admin create, update and delete, stats | ✅ all as expected |
| Browser student flow: register → search → enroll → My Learning → cancel | ✅ Pass |
| Browser admin flow: login → validation → create → edit → delete → students list | ✅ Pass |
| Rows checked directly in PostgreSQL afterwards (users, enrollments, courses) | ✅ data stored correctly; test rows removed afterwards |

---

## Verified on the live deployment (7 Dec 2026)

Website **https://skillconnect-rho.vercel.app** (Vercel) → gateway and services on Render → PostgreSQL on Neon.

| Check | Result |
|-------|--------|
| All 4 Render services healthy | ✅ |
| Live API test: every endpoint, 400/401/403/404/409 cases, roles, privacy, tampered token, admin add/edit/delete, CORS (own site allowed, other sites blocked) | ✅ 50 / 50 |
| Every page address opens directly, including after a refresh (`/courses/3`, `/admin`, …) | ✅ |
| Browser student flow on the live site: register → search → enroll → My Learning → cancel → /admin blocked | ✅ |
| Browser admin flow on the live site: login → validation → add → edit → delete → students | ✅ |
| Logged-out deep link → login → back to the page; wrong-password message; refresh keeps login; log out | ✅ |
| 404 page, unknown course page, register validation | ✅ |
| Mobile: menu works, no sideways scrolling | ✅ |
| No JavaScript errors on any page | ✅ |

Test accounts created by these runs were deleted from the database afterwards.
