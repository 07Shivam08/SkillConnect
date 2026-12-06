# Testing

We tested SkillConnect in three ways:

1. **Backend unit and API tests** with JUnit 5, Mockito and Spring MockMvc (37 tests)
2. **Frontend tests** with Vitest and React Testing Library (14 tests)
3. **Manual testing** of the full flows in the browser, on the deployed version with PostgreSQL

## How to run the tests

```bash
cd backend
./mvnw test

cd frontend
npm test
```

The backend tests use an in-memory H2 database, so PostgreSQL doesn't need to be running.

## Results

Backend (`./mvnw test`):

```
Tests run: 8, Failures: 0, Errors: 0, Skipped: 0 -- in com.skillconnect.auth.AuthControllerIntegrationTest
Tests run: 4, Failures: 0, Errors: 0, Skipped: 0 -- in com.skillconnect.auth.AuthServiceTest
Tests run: 7, Failures: 0, Errors: 0, Skipped: 0 -- in com.skillconnect.course.CourseControllerIntegrationTest
Tests run: 8, Failures: 0, Errors: 0, Skipped: 0 -- in com.skillconnect.enrollment.EnrollmentControllerIntegrationTest
Tests run: 4, Failures: 0, Errors: 0, Skipped: 0 -- in com.skillconnect.enrollment.RestCourseClientTest
Tests run: 5, Failures: 0, Errors: 0, Skipped: 0 -- in com.skillconnect.common.config.DatabaseUrlEnvironmentPostProcessorTest
Tests run: 1, Failures: 0, Errors: 0, Skipped: 0 -- in com.skillconnect.gateway.GatewayRoutesTest
```

Frontend (`npm test`):

```
Test Files  3 passed (3)
     Tests  14 passed (14)
```

## Test cases

### Auth service

| ID | Test case | Input | Expected result | Status |
|----|-----------|-------|-----------------|--------|
| TC-01 | Register a new student | Valid name, email and password | 201, token returned, role is STUDENT, password not in response | Pass |
| TC-02 | Register with invalid fields | Empty name, invalid email, short password | 400 with an error message for each field | Pass |
| TC-03 | Register with an existing email | Same email registered twice | 409 "An account with this email already exists" | Pass |
| TC-04 | Successful login | admin@skillconnect.com / Admin@123 | 200, token returned, role is ADMIN | Pass |
| TC-05 | Login with wrong password | Correct email, wrong password | 401 "Invalid email or password" | Pass |
| TC-06 | Login with unknown email | Email that isn't registered | 401 | Pass |
| TC-07 | Get profile without token | GET /api/auth/me without token | 401 | Pass |
| TC-08 | Get profile with token | GET /api/auth/me with token | 200 with the user's details | Pass |
| TC-09 | Student opens user list | GET /api/users as student | 403 | Pass |
| TC-10 | Admin opens user list | GET /api/users as admin | 200 | Pass |
| TC-11 | Password is hashed | Login after register | Password stored with BCrypt, login works | Pass |
| TC-12 | Tampered token | Token with extra characters | Rejected | Pass |

### Course service

| ID | Test case | Input | Expected result | Status |
|----|-----------|-------|-----------------|--------|
| TC-13 | Create and retrieve a course | Admin creates a course, then GET by id | 201 with Location header, course returned by id | Pass |
| TC-14 | Student tries to create a course | POST as student | 403 | Pass |
| TC-15 | Create a course without login | POST without token | 401 | Pass |
| TC-16 | Create a course with invalid data | Empty title, short description, negative fee | 400 with field errors | Pass |
| TC-17 | Duplicate course title | Same title in different case | 409 | Pass |
| TC-18 | Update and delete a course | PUT then DELETE, then GET | 200 with new values, 204, then 404 | Pass |
| TC-19 | Search by keyword | keyword=JAVA | Both Java courses returned (case-insensitive) | Pass |
| TC-20 | Filter by category | category=design | Only Design courses | Pass |
| TC-21 | Get several courses at once | ids include one that doesn't exist | Only existing courses returned | Pass |

### Enrollment service

| ID | Test case | Input | Expected result | Status |
|----|-----------|-------|-----------------|--------|
| TC-22 | Successful enrollment | Student enrolls in an existing course | 201, status ENROLLED, shows in the student's list | Pass |
| TC-23 | Enroll twice in the same course | Same course again | 409 "You are already enrolled in this course" | Pass |
| TC-24 | Enroll in a course that doesn't exist | courseId 99 | 404 "Course 99 does not exist" | Pass |
| TC-25 | Course service is down | Course service not reachable | 503 | Pass |
| TC-26 | Student views another student's enrollments | GET /student/{otherId} | 403 (admin gets 200) | Pass |
| TC-27 | Enroll without login / as admin | No token, then admin token | 401, then 403 | Pass |
| TC-28 | Enroll without course id | Empty body | 400 "Course id is required" | Pass |
| TC-29 | Cancel and enroll again | Cancel, then enroll in the same course | Status CANCELLED, then the same enrollment becomes ENROLLED again | Pass |
| TC-30 | Call to course service | Course exists / 404 / server error | Course returned / not found / 503 | Pass |

### Frontend

| ID | Test case | Expected result | Status |
|----|-----------|-----------------|--------|
| TC-31 | Login form submitted empty | "Email is required" and "Password is required" shown, no request sent | Pass |
| TC-32 | Login with invalid email format | "Enter a valid email address" | Pass |
| TC-33 | Login with wrong password | Server message "Invalid email or password" shown | Pass |
| TC-34 | Successful login | Session saved, user redirected | Pass |
| TC-35 | Register form validation | Errors for short name, invalid email, password without number, passwords not matching | Pass |
| TC-36 | Register with an email that is already used | Error shown under the email field | Pass |
| TC-37 | Search courses | Search request sent after typing | Pass |
| TC-38 | Filter by category | Request sent with the selected category | Pass |
| TC-39 | Course details as a guest | "Log in to enroll" button shown | Pass |
| TC-40 | Enroll as a student | "You're enrolled in this course" shown | Pass |
| TC-41 | Add course form validation | Errors for title, category, description and negative fee | Pass |
| TC-42 | Add course with valid data | Correct data sent to the API | Pass |
| TC-43 | Student opens admin page | Redirected away | Pass |

### Manual testing (deployed version)

Tested on https://skillconnect-rho.vercel.app with the backend on Render and the PostgreSQL database on Neon.

| ID | Flow | Result |
|----|------|--------|
| TC-44 | Register, search a course, open details, enroll, check My Enrollments, cancel | Pass |
| TC-45 | Admin login, add course, edit course, delete course, view enrollments and students | Pass |
| TC-46 | Open a protected page while logged out, log in, get sent back to that page | Pass |
| TC-47 | Refresh the page after login | Still logged in |
| TC-48 | Open a page that doesn't exist / a course that doesn't exist | 404 page / "This course doesn't exist" |
| TC-49 | Use the site on a mobile screen | Menu works, layout fits the screen |
