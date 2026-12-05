# 🏥 Clinic Booking MVP

A responsive clinic appointment booking platform for private clinics in Kuwait. Patients book a specialist online in a few taps, and front-desk staff manage the day's queue from a password-protected dashboard.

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
- **Reception staff** see the day's appointments, check patients in, mark visits complete, and cancel bookings.

---

## 🚀 Features

### Patient booking
- Doctors and fees loaded live from the database
- Date picker that blocks past dates
- Time slots that are greyed out when already booked, or already past for today
- Booking confirmation summary
- Fee set on the server from the doctor's record, never trusted from the browser

### Reception dashboard
- Password-protected, with a session cookie and logout
- Date picker that defaults to today (Kuwait time) and a one-click return to today
- Per-day summary cards: total bookings, checked in / seen, and revenue
- Filter by doctor
- Appointment status flow: **Scheduled → Checked In → Completed**
- Delete an appointment, with confirmation

### Reliability and security
- Double-booking prevented by a database unique constraint (doctor + date + slot)
- Booking rules validated on the server too: date format, valid slots, past dates, past times
- Reception API routes (list, update status, delete) return `401` without a valid session
- Login uses a signed, `httpOnly` cookie and a simple attempt limit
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
| [lucide-react](https://lucide.dev/) | Icons |
| [tsx](https://tsx.is/) | Running the TypeScript seed script |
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
│   │   │   ├── login/route.ts
│   │   │   └── logout/route.ts
│   │   └── doctors/route.ts       # Doctor list
│   ├── dashboard/page.tsx         # Reception dashboard
│   ├── login/page.tsx             # Reception login
│   ├── globals.css
│   ├── icon.svg
│   ├── layout.tsx
│   └── page.tsx                   # Patient booking page
├── lib/
│   ├── auth.ts                    # Session signing and password check
│   ├── clinic-time.ts             # Time slots and Kuwait time helpers
│   ├── prisma.ts                  # Prisma client
│   └── require-reception.ts       # Guard for protected API routes
├── prisma/
│   ├── migrations/
│   ├── schema.prisma
│   ├── seed.ts                    # Seeds the doctors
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
RECEPTION_PASSWORD="choose-a-strong-password"
AUTH_SECRET="a-long-random-string"
```

Generate a secure `AUTH_SECRET` with:

```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### 4. Set up the database

```bash
npx prisma migrate dev
npx prisma generate
npx tsx prisma/seed.ts
```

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
| Reception login | http://localhost:3000/login |
| Reception dashboard | http://localhost:3000/dashboard |

> **Note:** This project uses **Prisma 7**. Prisma 8 removed `prisma generate`, so keep `prisma` and `@prisma/client` on the 7.x line.

---

## 🔌 API Reference

| Method | Endpoint | Access | Description |
|---|---|---|---|
| `GET` | `/api/doctors` | Public | List doctors and fees |
| `GET` | `/api/appointments/booked?doctor_id=&date=` | Public | Booked slots for a doctor and date |
| `POST` | `/api/appointments` | Public | Create a booking |
| `GET` | `/api/appointments` | Reception | List all appointments |
| `PATCH` | `/api/appointments/:id` | Reception | Update appointment status |
| `DELETE` | `/api/appointments/:id` | Reception | Delete an appointment |
| `POST` | `/api/auth/login` | Public | Start a reception session |
| `POST` | `/api/auth/logout` | Public | End the session |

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
- [x] Reception login and protected API routes
- [ ] Hosted database (PostgreSQL) for production
- [ ] Production deployment
- [ ] WhatsApp appointment notifications
- [ ] Reschedule and cancel for patients
- [ ] Doctor availability and working hours
- [ ] Arabic language support and RTL layout

---

## 🔒 Security Notes

- Keep `.env` out of version control. It holds the reception password and session secret.
- The login attempt limit is stored in memory and resets when the server restarts. Use a shared store for production.
- Local SQLite is for development. A hosted database is needed before deploying to a platform with a read-only or temporary file system.

---

## 👨‍💻 Developer

**Purnendra Kumar**, Freelance Full-Stack Developer & Designer

- GitHub: [@CodeWithPurnendra](https://github.com/CodeWithPurnendra)
- LinkedIn: [Purnendra Kumar](https://www.linkedin.com/in/purnendra-kumar-nishad-b4b8743a6/)

---

## 📌 Project Status

**In active development.** The core booking flow and reception dashboard work end to end. Production hosting and notifications are next.

---

## 📄 License

This project is currently developed as a portfolio and product MVP. A formal open-source license has not yet been specified.
