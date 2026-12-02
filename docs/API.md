# SkillConnect – API Reference

All requests go through the **API Gateway** at `http://localhost:8080`, which forwards them to the right microservice. You can also call a service directly on its own port.

| Prefix | Service | Port |
|--------|---------|------|
| `/api/auth/**`, `/api/users/**` | Auth Service | 8081 |
| `/api/courses/**` | Course Service | 8082 |
| `/api/enrollments/**` | Enrollment Service | 8083 |

## Authentication

1. Call `POST /api/auth/login` (or `/register`). The response contains a `token`.
2. Send that token on every protected request:

   ```
   Authorization: Bearer eyJhbGciOiJIUzM4NCJ9...
   ```

Tokens are valid for **120 minutes** (`JWT_EXPIRATION_MINUTES`). Each token holds the user's `id`, `email`, `name` and `role` (`STUDENT` or `ADMIN`). Every service checks the token itself.

## Error format

Every error from every service has the same shape:

```json
{
  "timestamp": "2026-12-02T16:45:12.345Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Please correct the highlighted fields",
  "path": "/api/courses",
  "fieldErrors": {
    "title": "Title is required",
    "fee": "Fee cannot be negative"
  }
}
```

`fieldErrors` is only present on validation errors.

| Status | Meaning |
|--------|---------|
| 200 OK / 201 Created / 204 No Content | Success |
| 400 Bad Request | Invalid input. See `message` and `fieldErrors`. |
| 401 Unauthorized | Not logged in, wrong credentials, or an expired or invalid token |
| 403 Forbidden | Logged in, but the role is not allowed to do this |
| 404 Not Found | The course, enrollment or user does not exist |
| 409 Conflict | Duplicate data: email already registered, course title already used, already enrolled |
| 503 Service Unavailable | Another microservice needed for the request is down |

---

## 1. Auth Service

### `POST /api/auth/register` (public)

Creates a **STUDENT** account and logs it in.

```json
// request
{ "fullName": "Asha Verma", "email": "asha@example.com", "password": "Secret123" }
```

| Field | Rules |
|-------|-------|
| `fullName` | required, 2–100 characters |
| `email` | required, valid email, unique |
| `password` | required, 8–64 characters, at least one letter and one number |

```json
// 201 Created
{
  "token": "eyJhbGciOiJIUzM4NCJ9...",
  "tokenType": "Bearer",
  "expiresIn": 7200,
  "user": { "id": 3, "fullName": "Asha Verma", "email": "asha@example.com", "role": "STUDENT", "createdAt": "2026-12-02T22:10:00" }
}
```

Errors: `400` validation, `409` email already registered.

### `POST /api/auth/login` (public)

```json
{ "email": "admin@skillconnect.com", "password": "Admin@123" }
```

Returns `200` with the same body as register. A wrong email or password returns `401 "Invalid email or password"`. The message is the same for both cases on purpose, so it doesn't reveal which emails have accounts.

### `GET /api/auth/me` (logged in)

Returns the current user's profile (`id`, `fullName`, `email`, `role`, `createdAt`).

### `GET /api/users` (admin)

Lists all users, newest first.

### `GET /api/users/stats` (admin)

```json
{ "totalUsers": 6, "students": 5, "admins": 1 }
```

### `GET /api/users/{id}` (admin)

Returns one user, or `404`.

---

## 2. Course Service

### Course object

```json
{
  "id": 2,
  "title": "Spring Boot Microservices",
  "category": "Programming",
  "description": "Build production-style REST APIs with Spring Boot ...",
  "duration": "10 weeks",
  "trainer": "Rahul Mehta",
  "fee": 7999.00,
  "level": "INTERMEDIATE",
  "createdAt": "2026-12-02T21:58:01",
  "updatedAt": "2026-12-02T21:58:01"
}
```

### `GET /api/courses` (public)

All courses, newest first. You can add optional filters: `?keyword=&category=&level=`.

### `GET /api/courses/search?keyword=java&category=Programming&level=BEGINNER` (public)

All parameters are optional and case-insensitive.
* `keyword` matches the title, category, trainer or description.
* `category` must match exactly (ignoring case).
* `level` is one of `BEGINNER`, `INTERMEDIATE` or `ADVANCED`.

### `GET /api/courses/{id}` (public)

Returns one course, or `404 "Course 99 not found"`.

### `GET /api/courses/categories` (public)

```json
["AI & Machine Learning", "Cloud & DevOps", "Cybersecurity", "Data Science", "Design", "Mobile Development", "Programming", "Web Development"]
```

### `GET /api/courses/batch?ids=1,2,3` (public)

Returns several courses in one call, skipping ids that don't exist (maximum 100 ids). The Enrollment Service uses this.

### `POST /api/courses` (admin)

```json
{
  "title": "Kotlin Multiplatform Basics",
  "category": "Mobile Development",
  "description": "Share business logic between Android and iOS using Kotlin Multiplatform.",
  "duration": "5 weeks",
  "trainer": "Nikhil Desai",
  "fee": 5999,
  "level": "ADVANCED"
}
```

| Field | Rules |
|-------|-------|
| `title` | required, 3–150 characters, unique (ignoring case) |
| `category` | required, at most 60 characters |
| `description` | required, 20–2000 characters |
| `duration` | required, at most 50 characters, e.g. "8 weeks" |
| `trainer` | required, at most 100 characters |
| `fee` | required, 0 or more, at most 2 decimals |
| `level` | `BEGINNER`, `INTERMEDIATE` or `ADVANCED` |

Returns `201 Created` with a `Location` header and the new course. Errors: `400`, `401`, `403` (students), `409` (duplicate title).

### `PUT /api/courses/{id}` (admin)

Same body and rules as `POST`. Returns `200` with the updated course, or `404`.

### `DELETE /api/courses/{id}` (admin)

Returns `204 No Content`, or `404`. Existing enrollments keep their saved course title.

---

## 3. Enrollment Service

All endpoints need a token. The student is **always taken from the token**, never from the request body.

### Enrollment object

```json
{
  "id": 5,
  "studentId": 2,
  "studentName": "Demo Student",
  "studentEmail": "student@skillconnect.com",
  "courseId": 3,
  "courseTitle": "React for Modern Web Apps",
  "enrollmentDate": "2026-12-02T22:05:41",
  "status": "ENROLLED",
  "course": {
    "id": 3, "title": "React for Modern Web Apps", "category": "Web Development",
    "duration": "6 weeks", "trainer": "Priya Nair", "fee": 5499.00, "level": "BEGINNER"
  }
}
```

`course` holds live details from the Course Service. It is `null` if the course was deleted or the Course Service is down. `status` is `ENROLLED` or `CANCELLED`.

### `POST /api/enrollments` (student)

```json
{ "courseId": 3 }
```

1. Calls the Course Service (`GET /api/courses/3`) to check that the course exists.
2. Rejects the request if the student is already enrolled.
3. Saves the enrollment. If the student had cancelled this course before, the old enrollment is re-activated.

| Result | Status |
|--------|--------|
| Enrolled | `201 Created` |
| `courseId` missing | `400` |
| Course doesn't exist | `404 "Course 3 does not exist"` |
| Already enrolled | `409 "You are already enrolled in this course"` |
| Caller is an admin | `403` |
| Course Service down | `503` |

### `GET /api/enrollments/student/{studentId}` (that student or an admin)

Returns the student's enrollments, newest first, with course details. Another student gets `403`.

### `GET /api/enrollments/my` (logged in)

Shortcut for the caller's own enrollments.

### `GET /api/enrollments/check?courseId=3[&studentId=2]` (logged in)

```json
{ "studentId": 2, "courseId": 3, "enrolled": true, "enrollmentId": 5, "status": "ENROLLED" }
```

`studentId` defaults to the caller. Only admins may check other students.

### `PATCH /api/enrollments/{id}/cancel` (owner or admin)

Sets the status to `CANCELLED`. Returns `400` if it is already cancelled.

### `GET /api/enrollments` (admin)

All enrollments, newest first, with course details.

### `GET /api/enrollments/stats` (admin)

```json
{ "totalEnrollments": 18, "activeEnrollments": 17, "cancelledEnrollments": 1, "studentsEnrolled": 5 }
```

---

## Quick test with curl

```bash
# 1. log in as the demo student and keep the token
TOKEN=$(curl -s -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"student@skillconnect.com","password":"Student@123"}' | sed 's/.*"token":"\([^"]*\)".*/\1/')

# 2. search courses
curl "http://localhost:8080/api/courses/search?keyword=java"

# 3. enroll in course 2
curl -X POST http://localhost:8080/api/enrollments \
  -H "Authorization: Bearer $TOKEN" -H "Content-Type: application/json" -d '{"courseId":2}'

# 4. my enrollments
curl http://localhost:8080/api/enrollments/my -H "Authorization: Bearer $TOKEN"
```

## Health checks

`GET /actuator/health` on each port (8080–8083) returns `{"status":"UP"}`.
