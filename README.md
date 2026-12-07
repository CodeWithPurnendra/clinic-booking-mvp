# 🏥 Clinic Booking MVP

A responsive clinic appointment booking platform for private clinics in Kuwait. Patients book a specialist online in a few taps, and front-desk staff manage the day's queue from a protected dashboard with individual staff accounts.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=nextdotjs)
![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)
![TypeScript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript&logoColor=white)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-7-2D3748?logo=prisma)
![SQLite](https://img.shields.io/badge/SQLite-local-003B57?logo=sqlite&logoColor=white)

---

## ✨ Overview

Clinic appointments are often arranged through phone calls and WhatsApp messages, which leads to double bookings, missed details, and extra work for reception staff.

This project replaces that with one booking flow:

- **Patients** pick a doctor, a date, and an available time slot, then confirm.
- **Reception staff** sign in with their own account, see the day's appointments, check patients in, mark visits complete, and cancel bookings.
- **Admins** also create and manage the staff accounts.

---

## 🚀 Features

### Patient booking
- Doctors and fees loaded live from the database
- Date picker that blocks past dates
- Time slots that are greyed out when already booked, or already past for today
- Booking confirmation summary
- Fee set on the server from the doctor's record, never trusted from the browser

### Reception dashboard
- Staff sign in with their own **email and password**
- Shows who is signed in, with a logout button
- Date picker that defaults to today (Kuwait time) and a one-click return to today
- Per-day summary cards: total bookings, checked in / seen, and revenue
- Filter by doctor
- Appointment status flow: **Scheduled → Checked In → Completed**
- Delete an appointment, with confirmation

### Staff accounts and roles
- Two roles: **Reception** (manages appointments) and **Admin** (also manages staff)
- Admin-only staff page: create accounts, generate a temporary password, reset passwords, and deactivate or reactivate staff
- Deactivating a user takes effect immediately, including for sessions that are already open
- An admin can't deactivate or demote their own account
- No public sign-up: accounts are created by an admin

### Reliability and security
- Double-booking prevented by a database unique constraint (doctor + date + slot)
- Booking rules validated on the server too: date format, valid slots, past dates, past times
- Passwords stored as bcrypt hashes, never in plain text
- Sessions are signed, `httpOnly` cookies that carry the user id and role
- The user's role and active status are re-checked against the database on every protected request
- Reception API routes return `401` without a valid session, and admin routes return `403` for non-admins
- Login attempts are limited per IP and email, and failures never reveal whether an email exists
- All "today" and "now" logic uses the Asia/Kuwait time zone

---

## 🛠️ Tech Stack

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
| Git & GitHub | Version control |

---

## 📁 Project Structure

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
├── types/
├── proxy.ts                       # Redirects /dashboard to /login when logged out
├── prisma.config.ts
├── next.config.ts
├── package.json
└── tsconfig.json
```

---

## ⚙️ Getting Started

### Prerequisites

- Node.js 22 or later
- npm

### 1. Clone the repository

```bash
git clone https://github.com/CodeWithPurnendra/clinic-booking-mvp.git
cd clinic-booking-mvp
```

### 2. Install dependencies

```bash
npm install
```

### 3. Configure environment variables

Create a `.env` file in the project root:

```env
DATABASE_URL="file:./dev.db"
AUTH_SECRET="a-long-random-string"

# Only used to create the first admin. Delete these two lines after step 4.
ADMIN_EMAIL="admin@your-clinic.com"
ADMIN_PASSWORD="a-long-unique-password"
```

Generate a secure `AUTH_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Set up the database

```bash
npx prisma migrate dev
npx prisma generate
npx tsx prisma/seed.ts          # doctors
npx tsx prisma/seed-admin.ts    # first admin account, from ADMIN_EMAIL / ADMIN_PASSWORD
```

After the admin is created, **remove `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env`**. The password is stored only as a hash in the database.

To confirm the doctors were seeded:

```bash
npx tsx prisma/check.ts
```

### 5. Start the development server

```bash
npm run dev
```

### 6. Open the app

| Page | URL |
|---|---|
| Patient booking | http://localhost:3000 |
| Staff login | http://localhost:3000/login |
| Reception dashboard | http://localhost:3000/dashboard |
| Staff accounts (admin only) | http://localhost:3000/dashboard/staff |

Sign in with the admin account, open **Staff**, and create logins for your receptionists.

### Forgot the admin password?

Add `ADMIN_EMAIL` and a new `ADMIN_PASSWORD` (12+ characters) to `.env`, run `npx tsx prisma/reset-admin-password.ts`, then remove those two lines again.

> **Note:** This project uses **Prisma 7**. Prisma 8 removed `prisma generate`, so keep `prisma` and `@prisma/client` on the 7.x line.

---

## 🔌 API Reference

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

---

## 🗺️ Roadmap

- [x] Next.js project with TypeScript and Tailwind CSS
- [x] Patient booking interface
- [x] Doctor selection with live data
- [x] Date and time slot scheduling
- [x] Double-booking prevention
- [x] Past date and past time blocking
- [x] Database integration (Prisma + SQLite)
- [x] Reception dashboard with status management
- [x] Staff login and protected API routes
- [x] Staff accounts with Admin and Reception roles
- [ ] Hosted database (PostgreSQL) for production
- [ ] Production deployment
- [ ] Activity log: who checked in, completed or deleted an appointment
- [ ] WhatsApp appointment notifications
- [ ] Reschedule and cancel for patients
- [ ] Doctor availability and working hours
- [ ] Arabic language support and RTL layout

---

## 🔒 Security Notes

- Keep `.env` out of version control. It holds the session secret, and while seeding it also holds the first admin's password.
- Never commit `dev.db`. It contains patient names and phone numbers, and staff password hashes.
- The login attempt limit is stored in memory and resets when the server restarts. Use a shared store for production.
- Local SQLite is for development. A hosted database is needed before deploying to a platform with a read-only or temporary file system.
- There is no public sign-up. Anyone who can reach `/dashboard/staff` as an admin can create accounts, so keep the admin password in a password manager and use a unique one.

---

## 👨‍💻 Developer

**Purnendra Kumar**, Freelance Full-Stack Developer & Designer

- GitHub: [@CodeWithPurnendra](https://github.com/CodeWithPurnendra)
- LinkedIn: [Purnendra Kumar](https://www.linkedin.com/in/purnendra-kumar-nishad-b4b8743a6/)

---

## 📌 Project Status

**In active development.** The core booking flow, staff accounts and reception dashboard work end to end. Production hosting and notifications are next.

---

## 📄 License

This project is currently developed as a portfolio and product MVP. A formal open-source license has not yet been specified.
