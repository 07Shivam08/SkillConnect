# SkillConnect API

The frontend talks to the backend only through the API Gateway. Locally the gateway runs at `http://localhost:8080`, and the live version is at `https://skillconnect-shivam-gateway.onrender.com`.

| Path | Service | Port |
|------|---------|------|
| `/api/auth/**`, `/api/users/**` | auth-service | 8081 |
| `/api/courses/**` | course-service | 8082 |
| `/api/enrollments/**` | enrollment-service | 8083 |

## Authentication

Log in (or register) to get a JWT token, then send it with every protected request:

```
Authorization: Bearer <token>
```

The token holds the user's id, name, email and role (`STUDENT` or `ADMIN`) and is valid for 2 hours.

## Errors

All services return errors in the same format:

```json
{
  "timestamp": "2026-12-02T16:45:12Z",
  "status": 400,
  "error": "Bad Request",
  "message": "Please correct the highlighted fields",
  "path": "/api/courses",
  "fieldErrors": {
    "title": "Title is required"
  }
}
```

`fieldErrors` is only included for validation errors.

| Status | When |
|--------|------|
| 400 | Invalid input |
| 401 | Not logged in, wrong email/password or invalid token |
| 403 | Logged in but not allowed (e.g. a student trying to add a course) |
| 404 | Course, enrollment or user not found |
| 409 | Duplicate (email already registered, course title already used, already enrolled) |
| 503 | The Course Service could not be reached while enrolling |

---

## Auth service

### Register

`POST /api/auth/register`

Creates a student account and returns a token.

```json
{
  "fullName": "Asha Verma",
  "email": "asha@example.com",
  "password": "Secret123"
}
```

Rules: name 2 to 100 characters, valid and unique email, password 8 to 64 characters with at least one letter and one number.

Response `201 Created`:

```json
{
  "token": "eyJhbGciOiJIUzM4NCJ9...",
  "tokenType": "Bearer",
  "expiresIn": 7200,
  "user": {
    "id": 3,
    "fullName": "Asha Verma",
    "email": "asha@example.com",
    "role": "STUDENT",
    "createdAt": "2026-12-02T22:10:00"
  }
}
```

### Login

`POST /api/auth/login`

```json
{ "email": "admin@skillconnect.com", "password": "Admin@123" }
```

Returns the same response as register. A wrong email or password returns `401` with the message "Invalid email or password".

### Other endpoints

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/auth/me` | Logged in | Current user's profile |
| GET | `/api/users` | Admin | All users |
| GET | `/api/users/stats` | Admin | Number of students and admins |
| GET | `/api/users/{id}` | Admin | One user |

---

## Course service

A course looks like this:

```json
{
  "id": 2,
  "title": "Spring Boot Microservices",
  "category": "Programming",
  "description": "Build REST APIs with Spring Boot, Spring Data JPA and Spring Security...",
  "duration": "10 weeks",
  "trainer": "Rahul Mehta",
  "fee": 7999.00,
  "level": "INTERMEDIATE",
  "createdAt": "2026-12-02T21:58:01",
  "updatedAt": "2026-12-02T21:58:01"
}
```

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| GET | `/api/courses` | Public | All courses, newest first |
| GET | `/api/courses/{id}` | Public | One course, or 404 |
| GET | `/api/courses/search?keyword=java&category=Programming&level=BEGINNER` | Public | Search. All parameters are optional and case-insensitive. The keyword is matched against title, category, trainer and description. |
| GET | `/api/courses/categories` | Public | List of category names |
| GET | `/api/courses/batch?ids=1,2,3` | Public | Several courses at once (used by the enrollment service) |
| POST | `/api/courses` | Admin | Add a course, returns 201 |
| PUT | `/api/courses/{id}` | Admin | Update a course |
| DELETE | `/api/courses/{id}` | Admin | Delete a course, returns 204 |

Request body for POST and PUT:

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

Rules: title 3 to 150 characters and unique, description 20 to 2000 characters, fee 0 or more, level is `BEGINNER`, `INTERMEDIATE` or `ADVANCED`.

---

## Enrollment service

All enrollment endpoints need a token. The student id is taken from the token, so a student can't enroll someone else.

| Method | Endpoint | Access | Description |
|--------|----------|--------|-------------|
| POST | `/api/enrollments` | Student | Enroll in a course |
| GET | `/api/enrollments/student/{studentId}` | That student or admin | A student's enrollments |
| GET | `/api/enrollments/my` | Logged in | The logged-in student's enrollments |
| GET | `/api/enrollments/check?courseId=3` | Logged in | Whether the student is already enrolled |
| PATCH | `/api/enrollments/{id}/cancel` | Owner or admin | Cancel an enrollment |
| GET | `/api/enrollments` | Admin | All enrollments |
| GET | `/api/enrollments/stats` | Admin | Total, active and cancelled counts |

### Enroll

`POST /api/enrollments`

```json
{ "courseId": 3 }
```

Before saving, the enrollment service calls `GET /api/courses/3` on the course service to make sure the course exists.

| Case | Response |
|------|----------|
| Enrolled | `201 Created` |
| Course doesn't exist | `404` "Course 3 does not exist" |
| Already enrolled | `409` "You are already enrolled in this course" |
| Previously cancelled | The old enrollment is activated again (`201`) |
| Course service is down | `503` |

Response:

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
    "id": 3,
    "title": "React for Modern Web Apps",
    "category": "Web Development",
    "duration": "6 weeks",
    "trainer": "Priya Nair",
    "fee": 5499.00,
    "level": "BEGINNER"
  }
}
```

`course` holds the current course details from the course service. It is `null` if the course has been deleted.

---

## Example with curl

```bash
# login and copy the token from the response
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"student@skillconnect.com","password":"Student@123"}'

# search courses
curl "http://localhost:8080/api/courses/search?keyword=java"

# enroll in course 2
curl -X POST http://localhost:8080/api/enrollments \
  -H "Authorization: Bearer <token>" \
  -H "Content-Type: application/json" \
  -d '{"courseId":2}'
```
