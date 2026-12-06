# Deploying SkillConnect (free, no credit card)

> **Current live deployment:** website **https://skillconnect-rho.vercel.app** · API **https://skillconnect-shivam-gateway.onrender.com** · database on Neon (Singapore).

| Part | Host | Plan |
|------|------|------|
| PostgreSQL database | **Neon** – neon.tech | Free |
| 4 Spring Boot services (auth, course, enrollment, gateway) | **Render** – render.com | Free |
| React website | **Vercel** – vercel.com | Hobby (free) |

Sign in to all three with the **same GitHub account (07Shivam08)**. The repo already contains everything the hosts need: `render.yaml`, a `Dockerfile` per service, `frontend/vercel.json` and `frontend/.env.production`.

> **Why not put everything on Vercel?** Vercel hosts websites and short serverless functions. It cannot run long-running Java (Spring Boot) servers, so the backend goes on Render.

---

## Step 1 – Create the database (Neon, ~3 minutes)

1. Open **https://neon.tech** → **Sign up** → **Continue with GitHub**.
2. Create a project:
   * Project name: `skillconnect`
   * Region: **AWS Asia Pacific (Singapore)** (close to the Render servers)
3. On the project dashboard click **Connect**.
   * Turn **Connection pooling OFF** (use the direct connection).
   * Copy the connection string. It looks like
     `postgresql://neondb_owner:AbC123xyz@ep-cool-name-123456.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require`
4. Keep it somewhere safe. This string contains the password, so **don't commit it to GitHub**.

You don't need to create tables. The services create them, plus the demo admin, demo student and 12 courses, the first time they start. If you want to, you can still paste `database/schema.sql` and `database/seed.sql` into Neon's **SQL Editor**.

## Step 2 – Deploy the backend (Render, ~15 minutes, mostly waiting)

1. Open **https://render.com** → **Get Started** → **GitHub**. Allow Render to see the **SkillConnect** repository.
2. In the dashboard click **New +** → **Blueprint**.
3. Pick the **SkillConnect** repo. Render reads `render.yaml` and shows 4 services:
   `skillconnect-shivam-auth`, `-course`, `-enrollment` and `-gateway`.
4. It asks for **DATABASE_URL** for the auth, course and enrollment services. Paste the Neon connection string into all three.
5. Click **Deploy Blueprint**. The first build of each service takes about 5–10 minutes.
6. When all 4 show **Live**, open
   **https://skillconnect-shivam-gateway.onrender.com/api/courses**
   You should see a JSON list of courses.

> **If a service URL is different** (Render adds random letters when a name is already taken), open the gateway service → **Environment** and fix `AUTH_SERVICE_URL`, `COURSE_SERVICE_URL` and `ENROLLMENT_SERVICE_URL`. Do the same for `COURSE_SERVICE_URL` on the enrollment service. If the gateway's own URL changed, also update `frontend/.env.production`.

## Step 3 – Deploy the website (Vercel, ~3 minutes)

1. Open **https://vercel.com/signup** → **Hobby** → **Continue with GitHub**.
2. **Add New…** → **Project** → **Import** the **SkillConnect** repo.
3. Settings:
   * **Project Name:** `skillconnect` (the API only accepts sites whose address starts with `skillconnect`)
   * **Root Directory:** click **Edit** → choose `frontend`
   * Framework preset **Vite**, build command and output folder: leave the defaults
4. Click **Deploy**. After about a minute you get a live address such as **https://skillconnect-xxxx.vercel.app**. 🎉

> If the Vercel address doesn't start with `skillconnect`, add it to `CORS_ALLOWED_ORIGINS` on the Render gateway service (comma-separated).

---

## Good to know about free hosting

* **Render free services sleep after 15 minutes without visitors.** The next visit wakes them up, which takes about **1 minute** per service. The website shows a "Waking up the server…" message while this happens. **Before a demo, open the site 2–3 minutes early** and click around once.
* Render gives 750 free hours a month per account. Sleeping services don't use any.
* Neon's free plan has 0.5 GB of storage, which is plenty for this project.
* **Every `git push` to `main` redeploys automatically**, on both Render and Vercel.

## Testing locally against the Neon database

PowerShell:

```powershell
$env:DATABASE_URL = "postgresql://neondb_owner:...@ep-....neon.tech/neondb?sslmode=require"
.\scripts\start-backend.ps1
```

Then `cd frontend` → `npm run dev` → http://localhost:5173. The services read `DATABASE_URL` and connect to Neon instead of a local PostgreSQL.
