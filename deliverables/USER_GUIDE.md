# SkillConnect User Guide

SkillConnect is a website where students can find training courses and sign up for them, and where the training institute can manage its list of courses.

Website: https://skillconnect-rho.vercel.app

There are two kinds of users:

- **Students** browse courses and enroll in them.
- **Admins** (institute staff) add, edit and remove courses, and see who has enrolled.

> The website is on a free hosting plan. If nobody has used it for a while, the first page can take up to a minute to load. You will see a "Waking up the server…" message while this happens.

---

## For students

### Create an account

1. Open the website and click **Get started** (top right).
2. Enter your full name, email and a password. The password needs at least 8 characters, including a letter and a number.
3. Type the password again and click **Create account**.

You are logged in straight away and taken to the list of courses. If something is wrong in the form, a red message appears under that field.

![Register](screenshots/04-register-validation.png)

### Log in and log out

- Click **Log in** (top right), enter your email and password, and click **Log in**.
- If the email or password is wrong, you will see "Invalid email or password".
- You stay logged in for 2 hours, even if you close and reopen the page.
- To log out, click your name in the top-right corner and choose **Log out**.

### Find a course

Click **Courses** in the top menu to see all courses.

- **Search:** type in the search box, for example "java" or "cloud". The list updates as you type. You can search by course name, topic or trainer name.
- **Category:** click a category such as *Programming* or *Design* to see only those courses. Click **All** to go back.
- **Level:** use the level menu to show only *Beginner*, *Intermediate* or *Advanced* courses.

If nothing matches, click **Clear filters** to start again.

![Courses](screenshots/05-courses.png)

### Enroll in a course

1. Click on a course to open its page. You can see the description, trainer, duration, level and fee.
2. Click **Enroll now**.
3. A green message confirms it, and the button changes to "You're enrolled in this course".

If you are not logged in, the button says **Log in to enroll**. After logging in you are brought back to the same course.

You can't enroll in the same course twice.

![Course details](screenshots/07-course-details.png)

### My Learning

Click **My Learning** in the top menu to see the courses you have enrolled in.

- The tabs at the top show your **Active**, **Cancelled** or **All** enrollments.
- Click **View course** to open a course again.
- Click **Cancel** to leave a course. You will be asked to confirm. You can enroll in it again later from the course page (**Enroll again**).

![My Learning](screenshots/08-my-enrollments.png)

---

## For admins

### Log in as admin

Admins use the same **Log in** page as students. After logging in with an admin account you are taken to the **Admin panel**. The menu on the left has four pages: **Dashboard**, **Courses**, **Enrollments** and **Students**. Click **View public site** to see the website as students see it.

Admin accounts can't be created from the website. New sign-ups are always students.

### Dashboard

Shows the number of courses, active enrollments, students and categories, the most popular courses, and the latest enrollments.

![Dashboard](screenshots/09-admin-dashboard.png)

### Add a course

1. Click **Add course** (on the Dashboard or the Courses page).
2. Fill in the title, category, trainer, description, duration, fee and level. The card on the right shows how the course will look to students.
3. Click **Create course**.

The description must be at least 20 characters, the fee can't be negative, and two courses can't have the same title. Mistakes are shown in red under the field.

![Add course](screenshots/11-admin-add-course.png)

### Edit or delete a course

Go to **Courses**. Each row has three buttons:

- the eye icon opens the course as students see it
- the pencil icon opens the form to edit it. Make your changes and click **Save changes**.
- the bin icon deletes it. You will be asked to confirm, and warned if students are enrolled in it.

![Courses list](screenshots/10-admin-courses.png)

### Enrollments and students

- **Enrollments** lists every enrollment with the student, course, date and status. You can search, filter by *Active* or *Cancelled*, and cancel an enrollment for a student.
- **Students** lists everyone with an account, their role, and how many courses they are enrolled in.

---

## Demo accounts

| Role | Email | Password |
|------|-------|----------|
| Admin | admin@skillconnect.com | Admin@123 |
| Student | student@skillconnect.com | Student@123 |

On the login page you can also click **Student demo** or **Admin demo** to fill these in automatically.

## Common questions

**I can't see the admin panel.**
You are logged in as a student. Log out and log in with an admin account.

**I searched for a course and got no results.**
That course may not be in the catalogue yet, or a category filter may still be selected. Click **All** or **Clear filters** and try again.

**The page is taking a long time to load.**
The server was asleep. Wait up to a minute and it will load.

**I forgot my password.**
Password reset isn't available yet. Please contact the admin.
