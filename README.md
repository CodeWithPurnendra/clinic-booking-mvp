<div align="center">

# 🏥 Clinic Booking MVP

**Online appointment booking for private clinics in Kuwait, with a protected reception dashboard and individual staff accounts.**

[![Next.js](https://img.shields.io/badge/Next.js-16-black?style=flat-square&logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?style=flat-square&logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?style=flat-square&logo=prisma)](https://www.prisma.io/)
[![SQLite](https://img.shields.io/badge/SQLite-local-003B57?style=flat-square&logo=sqlite&logoColor=white)](https://www.sqlite.org/)
![Status](https://img.shields.io/badge/status-in%20development-0F766E?style=flat-square)

[Overview](#-overview) · [Features](#-features) · [Quick start](#-quick-start) · [Roles](#-roles-and-permissions) · [API](#-api-reference) · [Roadmap](#-roadmap)

</div>

---

## ✨ Overview

Clinic appointments are often arranged through phone calls and WhatsApp messages. That leads to double bookings, missed details, and extra work for the front desk.

| 😩 The problem | ✅ This project |
|---|---|
| Double bookings from phone and chat requests | A database rule makes the same doctor, date and slot impossible to book twice |
| Patients waiting for a reply to find a free time | Patients see live free slots and book in a few taps |
| Reception juggling notes and messages | One dashboard with the day's queue, status and revenue |
| Shared passwords nobody can trace | Individual staff accounts with roles, and instant deactivation |

**Patients** pick a doctor, a date and a free time slot, then confirm.
**Reception staff** sign in, check patients in, mark visits complete, and cancel bookings.
**Admins** do all of that and also manage the staff accounts.

---

## 🚀 Features

<table>
<tr>
<td width="50%" valign="top">

### 🧑‍⚕️ Patient booking
- Doctors and fees loaded live from the database
- Date picker that blocks past dates
- Slots greyed out when booked, or already past today
- Booking confirmation summary
- Fee set on the server, never trusted from the browser

</td>
<td width="50%" valign="top">

### 🗂️ Reception dashboard
- Shows who is signed in
- Date picker that defaults to today (Kuwait time)
- Summary cards: bookings, checked in / seen, revenue
- Filter by doctor
- Status flow with one-click actions
- Delete with confirmation

</td>
</tr>
<tr>
<td width="50%" valign="top">

### 🔐 Staff login
- Email and password sign-in
- Show / hide password and a Caps Lock warning
- Clear errors, a loading state, accessible labels
- Doctor photo panel on desktop, a simple form on phones

</td>
<td width="50%" valign="top">

### 👥 Staff accounts
- Two roles: **Reception** and **Admin**
- Admin page to create accounts, generate a temporary password, reset passwords, and deactivate or reactivate staff
- Deactivation applies at once, even to open sessions
- No public sign-up

</td>
</tr>
</table>

### Appointment status flow

```mermaid
flowchart LR
    S([Scheduled]) -->|Check In| C([Checked In]) -->|Complete| D([Completed])
```

### 🛡️ Reliability and security

- Double-booking prevented by a database unique constraint (doctor + date + slot)
- Booking rules validated on the server: date format, valid slots, past dates, past times
- Passwords stored as **bcrypt** hashes, never in plain text
- Sessions are signed `httpOnly` cookies that carry the user id and role
- Role and active status are **re-checked in the database on every protected request**
- `401` without a valid session, `403` for non-admins on admin routes
- Login attempts limited per IP and email, and failures never reveal whether an email exists
- An admin can't deactivate or demote their own account
- All "today" and "now" logic uses the Asia/Kuwait time zone

---

## 👤 Roles and permissions

| Action | Patient (public) | Reception | Admin |
|---|:---:|:---:|:---:|
| Book an appointment | ✅ | ✅ | ✅ |
| View the appointment list | ❌ | ✅ | ✅ |
| Check in, complete or delete appointments | ❌ | ✅ | ✅ |
| Create staff, reset passwords, deactivate staff | ❌ | ❌ | ✅ |

---

## 🛠️ Tech stack

| Technology | Purpose |
|---|---|
| [Next.js 16](https://nextjs.org/) (App Router) | Full-stack React framework |
| [React](https://react.dev/) | User interface |
| [TypeScript](https://www.typescriptlang.org/) | Type safety |
| [Tailwind CSS](https://tailwindcss.com/) | Styling and responsive design |
| [Prisma 7](https://www.prisma.io/) | Database access and migrations |
| SQLite (`better-sqlite3` adapter) | Local database |
| [bcryptjs](https://github.com/dcodeIO/bcrypt.js) | Password hashing |
| [lucide-react](https://lucide.dev/) | Icons |
| [tsx](https://tsx.is/) | Running the TypeScript seed scripts |

---

## ⚡ Quick start

**Requirements:** Node.js 22 or later, and npm.

### 1. Clone and install

```bash
git clone https://github.com/CodeWithPurnendra/clinic-booking-mvp.git
cd clinic-booking-mvp
npm install
```

### 2. Configure environment variables

Copy the template to a new `.env` file in the project root:

```bash
# macOS / Linux
cp .env.example .env

# Windows (Command Prompt)
copy .env.example .env
```

Then fill in the values:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="a-long-random-string"

# Only used to create the first admin. Delete these two lines after step 3.
ADMIN_EMAIL="admin@your-clinic.com"
ADMIN_PASSWORD="a-long-unique-password"
```

Generate a secure `AUTH_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 3. Set up the database

```bash
npx prisma migrate dev
npx prisma generate
npx tsx prisma/seed.ts          # doctors
npx tsx prisma/seed-admin.ts    # first admin, from ADMIN_EMAIL / ADMIN_PASSWORD
```

> 🔑 After the admin is created, **remove `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`**. The password is stored only as a hash in the database.

Optional check that the doctors were seeded: `npx tsx prisma/check.ts`

### 4. Run it

```bash
npm run dev
```

| Page | URL |
|---|---|
| Patient booking | http://localhost:3000 |
| Staff login | http://localhost:3000/login |
| Reception dashboard | http://localhost:3000/dashboard |
| Staff accounts (admin only) | http://localhost:3000/dashboard/staff |

Sign in with the admin account, open **Staff**, and create logins for your receptionists.

<details>
<summary><b>Forgot the admin password?</b></summary>

<br>

Add `ADMIN_EMAIL` and a new `ADMIN_PASSWORD` (12+ characters) to `.env`, run:

```bash
npx tsx prisma/reset-admin-password.ts
```

then remove those two lines again.

</details>

> **Note:** This project uses **Prisma 7**. Prisma 8 removed `prisma generate`, so keep `prisma` and `@prisma/client` on the 7.x line.

---

## 📁 Project structure

<details>
<summary><b>Show the folder layout</b></summary>

<br>

```text
clinic-booking-mvp/
├── app/
│   ├── api/
│   │   ├── appointments/
│   │   │   ├── [id]/route.ts      # PATCH status, DELETE (login required)
│   │   │   ├── booked/route.ts    # Booked slots for a doctor and date
│   │   │   └── route.ts           # GET list (login required), POST booking
│   │   ├── auth/
│   │   │   ├── login/route.ts     # Email + password login
│   │   │   ├── logout/route.ts
│   │   │   └── me/route.ts        # Who is signed in
│   │   ├── doctors/route.ts       # Doctor list
│   │   └── staff/
│   │       ├── [id]/route.ts      # PATCH: activate, role, reset password (admin)
│   │       └── route.ts           # GET list, POST create (admin)
│   ├── dashboard/
│   │   ├── staff/page.tsx         # Staff accounts (admin only)
│   │   └── page.tsx               # Reception dashboard
│   ├── login/page.tsx             # Staff login
│   ├── globals.css
│   ├── icon.svg
│   ├── layout.tsx
│   └── page.tsx                   # Patient booking page
├── lib/
│   ├── auth.ts                    # Session signing and reading
│   ├── clinic-time.ts             # Time slots and Kuwait time helpers
│   ├── prisma.ts                  # Prisma client
│   └── require-reception.ts       # Guards: requireReception, requireAdmin
├── prisma/
│   ├── migrations/
│   ├── schema.prisma              # Doctor, Appointment, User
│   ├── seed.ts                    # Seeds the doctors
│   ├── seed-admin.ts              # Creates the first admin account
│   ├── reset-admin-password.ts    # Resets a forgotten admin password
│   └── check.ts                   # Prints doctors to verify the database
├── public/
│   └── doctor.jpg                 # Photo on the login page
├── types/
├── .env.example                   # Template for your local .env
├── proxy.ts                       # Redirects /dashboard to /login when logged out
├── prisma.config.ts
├── next.config.ts
├── package.json
└── tsconfig.json
```

</details>

---

## 🔌 API reference

<details>
<summary><b>Show all endpoints</b></summary>

<br>

"Staff" means a signed-in Reception or Admin user.

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/doctors` | Public | List doctors and fees |
| `GET` | `/api/appointments/booked?doctor_id=&date=` | Public | Booked slots for a doctor and date |
| `POST` | `/api/appointments` | Public | Create a booking |
| `GET` | `/api/appointments` | Staff | List all appointments |
| `PATCH` | `/api/appointments/:id` | Staff | Update appointment status |
| `DELETE` | `/api/appointments/:id` | Staff | Delete an appointment |
| `POST` | `/api/auth/login` | Public | Sign in with email and password |
| `POST` | `/api/auth/logout` | Public | End the session |
| `GET` | `/api/auth/me` | Staff | The signed-in user's id, name and role |
| `GET` | `/api/staff` | Admin | List staff accounts |
| `POST` | `/api/staff` | Admin | Create a staff account |
| `PATCH` | `/api/staff/:id` | Admin | Activate or deactivate, change role, reset password |

</details>

---

## 🗺️ Roadmap

**Done**

- [x] Next.js project with TypeScript and Tailwind CSS
- [x] Patient booking with live doctors, dates and time slots
- [x] Double-booking prevention, and past date and time blocking
- [x] Database integration (Prisma + SQLite)
- [x] Reception dashboard with status management
- [x] Staff login and protected API routes
- [x] Staff accounts with Admin and Reception roles

**Next**

- [ ] Hosted database (PostgreSQL) for production
- [ ] Production deployment
- [ ] Activity log: who checked in, completed or deleted an appointment
- [ ] WhatsApp appointment notifications
- [ ] Reschedule and cancel for patients
- [ ] Doctor availability and working hours
- [ ] Arabic language support and RTL layout

---

## 🔒 Security notes

- Keep `.env` out of version control. It holds the session secret, and while seeding it also holds the first admin's password.
- Never commit `dev.db`. It contains patient names and phone numbers, and staff password hashes.
- The login attempt limit is stored in memory and resets when the server restarts. Use a shared store for production.
- Local SQLite is for development. A hosted database is needed before deploying to a platform with a read-only or temporary file system.
- There is no public sign-up. Anyone who can reach `/dashboard/staff` as an admin can create accounts, so keep the admin password in a password manager and use a unique one.

---

## 👨‍💻 Developer

**Purnendra Kumar**, Freelance Full-Stack Developer & Designer

[![GitHub](https://img.shields.io/badge/GitHub-CodeWithPurnendra-181717?style=flat-square&logo=github)](https://github.com/CodeWithPurnendra)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-Purnendra_Kumar-0A66C2?style=flat-square&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/purnendra-kumar-nishad-b4b8743a6/)

---

## 📌 Project status

**In active development.** The core booking flow, staff accounts and reception dashboard work end to end. Production hosting and notifications are next.

## 📄 License

This project is currently developed as a portfolio and product MVP. A formal open-source license has not yet been specified.

<!--
SCREENSHOTS (add after you take them):
1. Create a folder docs/screenshots and save the images there.
2. Paste this block just below the Overview section, before "Features":

## 📸 Screenshots

<p align="center">
  <img src="docs/screenshots/booking.png" width="49%" alt="Patient booking page" />
  <img src="docs/screenshots/dashboard.png" width="49%" alt="Reception dashboard" />
</p>
<p align="center">
  <img src="docs/screenshots/login.png" width="49%" alt="Staff login" />
  <img src="docs/screenshots/staff.png" width="49%" alt="Staff accounts" />
</p>
-->
