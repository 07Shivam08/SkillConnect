-- =====================================================================
--  SkillConnect - PostgreSQL database script
--
--  1) Create the database (run once, as the postgres user):
--         CREATE DATABASE skillconnect;
--  2) Connect to it and run this file:
--         psql -U postgres -d skillconnect -f database/schema.sql
--  3) (Optional) load sample data:
--         psql -U postgres -d skillconnect -f database/seed.sql
--
--  Running this script is optional: each service also creates its own
--  table automatically on start-up (spring.jpa.hibernate.ddl-auto=update).
--
--  Ownership (microservice rule - a service only touches its own table):
--      users        -> auth-service        (port 8081)
--      courses      -> course-service      (port 8082)
--      enrollments  -> enrollment-service  (port 8083)
--  That is why enrollments has no foreign keys to users/courses: the
--  Enrollment Service checks a course exists by calling the Course Service.
-- =====================================================================

-- ---------------------------------------------------------------------
--  users  (Auth Service)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS users (
    id          BIGSERIAL    PRIMARY KEY,
    full_name   VARCHAR(100) NOT NULL,
    email       VARCHAR(150) NOT NULL UNIQUE,
    password    VARCHAR(255) NOT NULL,              -- BCrypt hash
    role        VARCHAR(20)  NOT NULL CHECK (role IN ('STUDENT', 'ADMIN')),
    created_at  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP
);

-- ---------------------------------------------------------------------
--  courses  (Course Service)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS courses (
    id           BIGSERIAL     PRIMARY KEY,
    title        VARCHAR(150)  NOT NULL,
    category     VARCHAR(60)   NOT NULL,
    description  VARCHAR(2000) NOT NULL,
    duration     VARCHAR(50)   NOT NULL,            -- e.g. "8 weeks"
    trainer      VARCHAR(100)  NOT NULL,
    fee          NUMERIC(10,2) NOT NULL CHECK (fee >= 0),
    level        VARCHAR(20)   NOT NULL CHECK (level IN ('BEGINNER', 'INTERMEDIATE', 'ADVANCED')),
    created_at   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at   TIMESTAMP     NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS idx_courses_category ON courses (LOWER(category));
CREATE INDEX IF NOT EXISTS idx_courses_title    ON courses (LOWER(title));

-- ---------------------------------------------------------------------
--  enrollments  (Enrollment Service)
-- ---------------------------------------------------------------------
CREATE TABLE IF NOT EXISTS enrollments (
    id               BIGSERIAL    PRIMARY KEY,
    student_id       BIGINT       NOT NULL,          -- users.id (owned by auth-service)
    student_name     VARCHAR(100) NOT NULL,
    student_email    VARCHAR(150) NOT NULL,
    course_id        BIGINT       NOT NULL,          -- courses.id (owned by course-service)
    course_title     VARCHAR(150) NOT NULL,          -- copy kept in case the course is deleted later
    enrollment_date  TIMESTAMP    NOT NULL DEFAULT CURRENT_TIMESTAMP,
    status           VARCHAR(20)  NOT NULL CHECK (status IN ('ENROLLED', 'CANCELLED')),
    CONSTRAINT uk_enrollment_student_course UNIQUE (student_id, course_id)
);

CREATE INDEX IF NOT EXISTS idx_enrollments_student ON enrollments (student_id);
CREATE INDEX IF NOT EXISTS idx_enrollments_course  ON enrollments (course_id);
