# HelperImmerse — Production MERN Platform

Full-stack corporate software engineering, ServiceNow (ITSM / ITOM) delivery, and technical education platform built exclusively on the **MERN Stack** (MongoDB Atlas, Express.js, React + Vite, Node.js) with free, open-source tools.

---

## 1. Architecture & Directory Structure

```text
helperimmerse/
├── client/                     # React + Vite + Tailwind CSS Frontend (Vercel Project 1)
│   ├── public/
│   ├── src/
│   │   ├── components/         # Navbar, Footer, VirtualAssistant (Aria)
│   │   ├── context/            # AuthContext, ToastContext
│   │   ├── layouts/            # PublicLayout, DashboardLayout
│   │   ├── pages/              # Home, About, Education, Services, Careers, Contact, Auth
│   │   │   └── dashboards/     # Student, Client, Employee & Admin Dashboards
│   │   ├── routes/             # ProtectedRoute (RBAC)
│   │   ├── services/           # Axios instance + protected file downloader
│   │   ├── App.jsx
│   │   └── main.jsx
│   ├── .env.example
│   ├── vercel.json             # SPA routing fallback
│   └── package.json
├── server/                     # Express + Mongoose Serverless API (Vercel Project 2)
│   ├── api/index.js            # Vercel serverless entry point
│   ├── config/                 # db.js (cached Atlas), cors.js, email.js (Nodemailer)
│   ├── controllers/            # auth, public, student, client, employee, admin, file
│   ├── middleware/             # auth (JWT + RBAC), sanitize, validate, upload (Multer)
│   ├── models/                 # 25 Mongoose schemas with validation, indexes & timestamps
│   ├── routes/                 # Modular REST API routers
│   ├── services/               # emailService.js (HelperImmerse branded HTML templates)
│   ├── tests/                  # smoke.test.js
│   ├── uploads/                # Local dev uploads (never exposed statically for private PDFs)
│   ├── utils/                  # seedAdmin.js, seedCatalog.js, helpers.js
│   ├── .env.example
│   ├── app.js
│   ├── server.js
│   ├── vercel.json
│   └── package.json
├── .env.example
├── .gitignore
└── package.json
```

---

## 2. MongoDB Atlas Configuration

1. Log in to **MongoDB Atlas** -> **Database Access**:
   - Ensure database user `laxmihelperimmerse_db_user` exists with **Read and write to any database** (or `readWrite` on `helperimmerse`).
2. Go to **Network Access**:
   - For local dev: add your current IP address.
   - For Vercel serverless deployment: add `0.0.0.0/0` (since Vercel uses dynamic outbound IPs) and rely on strong credentials + TLS.
3. Copy `server/.env.example` to `server/.env` and replace `db_password` in `MONGODB_URI` with your real Atlas password:
   ```env
   MONGODB_URI=mongodb+srv://laxmihelperimmerse_db_user:YOUR_ACTUAL_PASSWORD@cluster0.s88wkhp.mongodb.net/helperimmerse?retryWrites=true&w=majority&appName=Cluster0
   ```
   > **Note:** `server/config/db.js` caches the Mongoose connection globally across Vercel serverless invocations and intentionally refuses to start with the `db_password` placeholder or silently fall back to an in-memory database.

---

## 3. Gmail SMTP (Nodemailer) Setup

1. Enable **2-Step Verification** on `laxmi.helperimmerse@gmail.com`.
2. Visit Google Account -> **Security** -> **App passwords**, create an App Password for `helperimmerse`.
3. Set in `server/.env` (and in Vercel Backend Project Environment Variables):
   ```env
   EMAIL_USER=laxmi.helperimmerse@gmail.com
   EMAIL_PASSWORD=your_16_char_google_app_password
   SMTP_HOST=smtp.gmail.com
   SMTP_PORT=587
   SMTP_SECURE=false
   ```
4. Never use your normal Gmail password, never commit `.env`, and never put SMTP variables in `VITE_*`.

---

## 4. Initial Super Admin Seeding (No Public Admin Registration)

Admin registration is completely disabled on the public website. Create your initial Super Admin manually:

1. Set `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD` in `server/.env`.
2. Run from `helperimmerse/` (or `helperimmerse/server/`):
   ```bash
   npm run seed:admin
   ```
3. The script hashes the password with `bcryptjs` (12 salt rounds), prevents duplicates, and creates a `super_admin` user.
4. Once logged in as `super_admin` on `/login` (select **Admin**), you can create additional `admin` accounts from **Admin Dashboard -> User Management**.

---

## 5. Local Development Setup

```bash
# 1. Install dependencies in both client and server
npm run install:all

# 2. Configure environment files
cp server/.env.example server/.env
cp client/.env.example client/.env
# Edit server/.env with your real MONGODB_URI password, JWT_SECRET, ADMIN_PASSWORD, and EMAIL_PASSWORD

# 3. Seed initial Super Admin
npm run seed:admin

# 4. Run BOTH Backend (http://localhost:5000) & Frontend (http://localhost:5173) with one command
npm run dev

# Or run them in separate terminals:
# npm run dev:server
# npm run dev:client
```

---

## 6. Separate Vercel Deployment Guide (Free Tier Compatible)

Deploy **Backend** and **Frontend** as **two independent Vercel projects** connected to your GitHub repository:

### A. Deploy Backend Project (`Root Directory: server`)
1. Import the GitHub repo in Vercel and set **Root Directory** to `server`.
2. `server/vercel.json` routes all traffic to the serverless entry point `server/api/index.js`.
3. Add **Environment Variables** in Vercel -> Backend Project -> Settings -> Environment Variables (for Development, Preview, and Production):
   - `NODE_ENV=production`
   - `MONGODB_URI=...` (with real password)
   - `JWT_SECRET=...` (strong 64+ char secret)
   - `JWT_EXPIRES_IN=7d`
   - `CLIENT_URL=https://your-frontend.vercel.app`
   - `ADDITIONAL_ALLOWED_ORIGINS=` (optional comma-separated preview URLs)
   - `EMAIL_USER=laxmi.helperimmerse@gmail.com`
   - `EMAIL_PASSWORD=...` (Google App Password)
   - `SMTP_HOST=smtp.gmail.com`
   - `SMTP_PORT=587`
   - `SMTP_SECURE=false`
4. Deploy and copy your backend URL (e.g., `https://your-backend.vercel.app`).

### B. Deploy Frontend Project (`Root Directory: client`)
1. Import the same GitHub repo as a second Vercel project and set **Root Directory** to `client`.
2. Framework Preset: **Vite** (`Build Command: npm run build`, `Output Directory: dist`).
3. `client/vercel.json` handles SPA client-side routing fallback (`/(.*) -> /index.html`).
4. Add **Environment Variable** in Vercel -> Frontend Project -> Settings -> Environment Variables:
   - `VITE_API_BASE_URL=https://your-backend.vercel.app/api`
5. Also locate the clearly commented placeholder in:
   - `client/src/services/api.js` (`// update backend url`)
   - `server/config/cors.js` (`// update frontend url`)
   Update both if you prefer hardcoded fallbacks alongside environment variables, then redeploy.

### Free-Tier Serverless Considerations
- Uploaded files (`Multer`) automatically switch from local disk (`server/uploads/`) in development to MongoDB `FileAsset` binary buffers (`storageType: 'mongodb'`) when `process.env.VERCEL` is set, ensuring private PDFs and resumes persist across serverless invocations without paid cloud buckets (keep individual uploads <= 10-15 MB).
- Gmail SMTP free limits (~500 emails/day): live class notifications are capped per batch, and SMTP errors never crash API requests.

---

## 7. REST API Reference

| Group | Endpoints | Access |
| :--- | :--- | :--- |
| **Health** | `GET /api/health` | Public |
| **Auth** | `POST /api/auth/login`, `POST /api/auth/register/student`, `POST /api/auth/register/client`, `POST /api/auth/logout`, `GET /api/auth/me`, `POST /api/auth/forgot-password`, `POST /api/auth/reset-password`, `PATCH /api/auth/change-password` | Public / Auth |
| **Public** | `GET /api/public/overview`, `/services`, `/courses`, `/courses/:id`, `/portfolio`, `/jobs`, `POST /api/public/jobs/:id/apply`, `POST /api/public/enquiries/client`, `/student`, `/career-support`, `/resume-request`, `POST /api/public/support/technical` | Public |
| **Files** | `GET /api/files/public/:id` (public images only), `GET /api/files/download/:id` (RBAC + enrollment + approved payment verified) | Public / Auth |
| **Student** | `GET /api/student/dashboard`, `PUT /api/student/profile`, `POST /api/student/purchase-request`, `GET /api/student/courses/:courseId/content`, `POST .../complete`, `POST .../submit`, `POST /api/student/live-classes/:classId/register`, `POST /api/student/support` | `student` |
| **Client** | `GET /api/client/dashboard`, `PUT /api/client/profile`, `POST /api/client/enquiries`, `POST /api/client/projects/:projectId/messages`, `POST /api/client/support` | `client` |
| **Employee** | `GET /api/employee/dashboard`, `PUT /api/employee/profile`, `PATCH /api/employee/tasks/:taskId`, `POST /api/employee/projects/:projectId/messages`, `POST /api/employee/support` | `employee` |
| **Admin** | `GET /api/admin/overview`, CRUD `/users`, `/students`, `/clients`, `/projects`, `/employees`, `/tasks`, `/categories`, `/courses`, `/notes`, `/lectures`, `/live-classes`, `/payments/:id/verify`, `/jobs`, `/job-applications`, `/enquiries`, `/portfolio`, `/notifications`, `/settings` | `admin`, `super_admin` |

---

## 8. Security & Testing Checklist

- [x] **Unified Login & Role Match**: Single `/login` verifies `accountType` against authenticated MongoDB `user.role`.
- [x] **Password Hashing**: `bcryptjs` (12 salt rounds); password hashes & reset tokens excluded from JSON responses.
- [x] **RBAC & Protected Documents**: Backend middleware enforces JWT + active status + role; private course PDFs require active enrollment AND approved payment (or admin assignment).
- [x] **Headers, Rate Limiting & Sanitization**: `helmet`, strict origin `cors` (credentials enabled, no `*`, headers on errors), `express-rate-limit`, `express-validator`, and `$`/`.` NoSQL operator stripping.
- [x] **Smoke Tests**: Run `npm test --prefix server` and `npm run build --prefix client`.
