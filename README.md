# Rukundo Ishimwe François – Portfolio Website

Personal portfolio with a public site and a protected admin dashboard.

- **Frontend:** HTML5, CSS3, vanilla JavaScript, Bootstrap 5 (served locally, no CDN)
- **Backend:** Node.js + Express.js (REST API under `/api`)
- **Database:** MySQL / MariaDB through `mysql2` (connection pool, parameterized queries)
- **Security:** bcrypt password hashing, server-side sessions stored in MySQL, Helmet with a strict
  Content Security Policy, rate limiting, server-side validation

## Folder structure

```
rukundo-portfolio/
├── backend/
│   ├── src/
│   │   ├── app.js                 Express app (security headers, API, static frontend)
│   │   ├── config/                database.js (pool), session.js
│   │   ├── controllers/           profile, project, experience, education, skill, contact, admin
│   │   ├── middleware/            authMiddleware, validateRequest, errorHandler
│   │   ├── routes/                publicRoutes.js, adminRoutes.js
│   │   ├── services/              crudService.js, projectService.js
│   │   └── utils/                 respond.js, validators.js
│   ├── scripts/createAdmin.js     one-time administrator setup
│   ├── .env.example
│   └── package.json
├── frontend/
│   ├── index.html  about.html  projects.html  project-details.html  contact.html  404.html
│   ├── admin/                     login.html, dashboard.html
│   └── assets/                    css/, js/, images/
└── database/                      schema.sql, seed.sql
```

## Installation

Requirements: Node.js (LTS), MySQL 8 or MariaDB 10.4+ (XAMPP works), Git.

### 1. Install packages

```
cd backend
npm install
```

### 2. Create the database

With XAMPP, the client is `C:\xampp\mysql\bin\mysql.exe`. Run from the project folder:

```
mysql -u root -p < database/schema.sql
mysql -u root -p --default-character-set=utf8mb4 < database/seed.sql
```

`schema.sql` is safe to run again. `seed.sql` inserts the starting content and must be run **once**.

### 3. Create a restricted database user

Do not run the application as `root`.

```sql
CREATE USER 'portfolio_user'@'localhost' IDENTIFIED BY 'a-strong-password';
GRANT SELECT, INSERT, UPDATE, DELETE ON rukundo_portfolio.* TO 'portfolio_user'@'localhost';
```

### 4. Configure the environment

Copy `backend/.env.example` to `backend/.env` and fill it in:

| Variable | Meaning |
| --- | --- |
| `PORT` | Port the site runs on (use another one if 5000 is taken) |
| `NODE_ENV` | `development` or `production` |
| `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME` | Database connection |
| `SESSION_SECRET` | Long random string, at least 32 characters |
| `FRONTEND_URL` | The site's own address, e.g. `http://localhost:5000` |

Generate a secret with:

```
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

`.env` is ignored by Git. Never commit it.

### 5. Create the administrator

```
cd backend
npm run create-admin
```

You are asked for an email and a password (12 characters or more). The password is stored only as
a bcrypt hash. Run the same command again with the same email to change the password. There is no
public registration page.

### 6. Start the site

```
npm run dev      # development, restarts on changes
npm start        # normal start
```

Open the address printed in the terminal. The admin area is at `/admin/login.html`.

## Managing content

Sign in to the dashboard to manage:

- **Messages** – read contact messages and mark them new / read / replied / archived
- **Projects** – add, edit, delete; only *Published* projects appear on the website, *Featured* ones appear on the home page
- **Experience, Education, Skills** – add, edit, delete
- **Profile** – name, headline, summary, and which contact details are public

Files you upload yourself:

- Project images: put them in `frontend/assets/images/projects/` and enter the path
  (e.g. `/assets/images/projects/sokoni.webp`) in the project form.
- CV: put the approved PDF in `frontend/assets/cv/` and enter the path
  (e.g. `/assets/cv/rukundo-cv.pdf`) in the Profile form. The "Download CV" link appears only when this is set.

## API summary

All responses are JSON: `{ "success": true, "data": ... }` or `{ "success": false, "message": "..." }`.

| Method | Endpoint | Access |
| --- | --- | --- |
| GET | `/api/health`, `/api/profile`, `/api/experiences`, `/api/education`, `/api/skills` | Public |
| GET | `/api/projects`, `/api/projects?featured=1`, `/api/projects/:slug` | Public (published only) |
| POST | `/api/contact` | Public, rate limited |
| POST | `/api/admin/login` | Public, rate limited |
| POST | `/api/admin/logout` · GET `/api/admin/me` | Admin |
| GET | `/api/admin/messages?status=&page=` · PATCH `/api/admin/messages/:id` | Admin |
| GET/POST | `/api/admin/projects` · PUT/DELETE `/api/admin/projects/:id` | Admin |
| POST/PUT/DELETE | `/api/admin/experiences`, `/api/admin/skills`, `/api/admin/education` | Admin |
| PUT | `/api/admin/profile` | Admin |

Status codes: 400 invalid input, 401 not signed in, 403 forbidden, 404 not found, 429 too many
requests, 500 unexpected error.

## Deployment

1. Use a Node.js host and a MySQL database that only the application can reach.
2. Set the environment variables in the hosting dashboard, with `NODE_ENV=production`, production
   secrets, and `FRONTEND_URL` set to the real `https://` address.
3. Run `database/schema.sql` on the production database, then `seed.sql` once (or enter content in the dashboard).
4. Run `npm run create-admin` against the production database. Do not reuse a development password.
5. Serve the site over HTTPS. In production the session cookie is `Secure`, so sign-in only works over HTTPS.
6. Set up automatic database backups and test a restore.
7. Check the public pages, the contact form, sign-in and one create/edit/delete in the dashboard.

## Before publishing

- Confirm every date, job title and project description.
- Complete the CoreMIS and Sokoni entries (problem, solution, your contribution, technologies).
- Decide which email and phone number, if any, are public.
- Add a CV only after reviewing it for personal and referee details.
- Use demo data in screenshots; do not publish confidential or patient information.
