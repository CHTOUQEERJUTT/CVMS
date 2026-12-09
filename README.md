# CVMS Part 2 — Child Vaccination Management System (MongoDB + React)

A clean, modular implementation of **Part 2 of CVMS** using **Node.js + Express + Mongoose (MongoDB)** and **React (Vite)** with role-based authentication (`ADMIN`, `GUARDIAN`, `CENTRE_INCHARGE`, `MEDICAL`, `STOCKKEEPER`), guardian child registration, and full backend guardrail enforcement.

## Folder Structure

```text
cvms-part2/
├── backend/
│   ├── config/db.js              # MongoDB connection
│   ├── middleware/               # Auth & role middleware (JWT Bearer + role checks)
│   ├── models/                   # 9 Mongoose schemas (Admin, Guardian, Child, Centre, Staff, Vaccine, Stock, Appointment, VaccinationRecord)
│   ├── repositories/             # Direct database queries
│   ├── services/                 # Business rules, ownership & guardrail enforcement
│   ├── controllers/              # Request/response handling
│   ├── routes/                   # Express API endpoints
│   ├── utils/                    # AppError, constants, authHelper, dateHelper, idHelper
│   ├── .env.example              # Sample environment variables
│   ├── seed.js                   # Sample data & guardrail test fixtures
│   └── server.js                 # Express app entry point
└── frontend/
    ├── src/
    │   ├── pages/
    │   │   ├── LoginPage.jsx
    │   │   ├── GuardianProfilePage.jsx
    │   │   ├── BookAppointmentPage.jsx
    │   │   ├── AppointmentsStockPage.jsx
    │   │   └── MasterDataPage.jsx
    │   ├── api.js
    │   ├── App.jsx
    │   └── index.css
    ├── .env.example
    └── package.json
```

## Prerequisites

- **Node.js** (v18+ recommended) and **npm**
- **MongoDB** running locally (`mongodb://127.0.0.1:27017`) or a MongoDB Atlas connection string

## Step-by-Step Commands to Run

### 1. Start the Backend

```bash
cd backend
cp .env.example .env
npm install
npm run seed
npm start
```

> On Windows PowerShell, use `Copy-Item .env.example .env` instead of `cp .env.example .env`.
> Make sure `frontend/.env` (`VITE_API_URL`) matches the `PORT` configured in `backend/.env`.

### 2. Start the React Frontend (in a new terminal)

```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```

Open the URL printed by Vite (typically `http://localhost:5173`).

## Seeded Test Login Accounts

When you run `npm run seed`, the following accounts are created in MongoDB (quick-fill / quick-login buttons are available on the Login page):

| Role | Name | Email | Password | Permissions / Scope |
| --- | --- | --- | --- | --- |
| **ADMIN** | System Admin | `admin@cvms.local` | `admin123` | Full access to Master Data, Stock, Appointments, Booking |
| **GUARDIAN** | Ahmed Khan | `ahmed.khan@example.com` | `guardian123` | Own profile, register own children, book/view own children's appointments (`#1 Hamza` [3/3], `#2 Ayesha` [0/3]) |
| **GUARDIAN** | Sara Ali | `sara.ali@example.com` | `guardian123` | Own profile, register own children, book/view own children's appointments (`#3 Zainab` [1/3], `#4 Bilal` [0/3]) |
| **CENTRE_INCHARGE** | Tariq Mahmood | `incharge.lhr1@cvms.local` | `staff123` | Centre `#1`: View centre appointments, **Cancel** `PENDING` appointments (restores stock), view centre stock & records |
| **CENTRE_INCHARGE** | Hina Khalid | `incharge.lhr2@cvms.local` | `staff123` | Centre `#2`: View centre appointments, **Cancel** `PENDING` appointments (restores stock), view centre stock & records |
| **MEDICAL** | Dr. Bilal Tariq | `bilal.tariq@cvms.local` | `staff123` | Centre `#1`: View centre appointments, mark `PENDING` appointments **COMPLETED** (creates `vaccinationRecords`), view records |
| **MEDICAL** | Nurse Fatima Noor | `fatima.noor@cvms.local` | `staff123` | Centre `#2`: View centre appointments, mark `PENDING` appointments **COMPLETED** (creates `vaccinationRecords`), view records |
| **STOCKKEEPER** | Kamran Raza | `stock.lhr1@cvms.local` | `staff123` | Centre `#1`: Add/update `centreVaccineStock` quantities, view centre appointments read-only |
| **STOCKKEEPER** | Sadia Iqbal | `stock.lhr2@cvms.local` | `staff123` | Centre `#2`: Add/update `centreVaccineStock` quantities, view centre appointments read-only |

## Pre-Seeded Guardrail Test Scenarios

1. **Guardian Child Registration**: Log in as **Ahmed Khan** (`ahmed.khan@example.com`), register a new child on **My Profile & Children** or directly via **+ Register Child** on **Book Appointment** — the child is assigned to Ahmed's account (`guardianId: 1`) and immediately appears in the Child dropdown.
2. **3-Dose Limit**: Try booking for **Hamza Ahmed** (`#1`) — blocked because Hamza already has 3 active appointments.
3. **Out of Stock**: Select **Ayesha Ahmed** (`#2`), **Centre #1 (Lahore Main)**, and **Vaccine #3 (MMR)** — blocked because stock is `0`.
4. **15-Booking Time-Slot Limit**: Select **Ayesha Ahmed** (`#2`), **Centre #1**, today's date, slot **`11:00 - 12:00`**, and **BCG** — shows `1 / 15` remaining; the 1st booking succeeds, and a 2nd booking in that slot is blocked (`15/15`).
5. **Daily Centre Capacity**: Select **Centre #2 (Model Town Clinic)** (`dailyCapacity: 5`) on today's date — shows `1 / 5` remaining; after 1 booking, further bookings today are blocked.
6. **Three Staff Roles**:
   - **CENTRE_INCHARGE** can cancel `PENDING` appointments at their centre (restoring stock) and view stock/records read-only, but cannot mark `COMPLETED` or edit stock.
   - **MEDICAL** can mark `PENDING` appointments `COMPLETED` (creating a `vaccinationRecord`) at their centre, but cannot cancel appointments or edit stock.
   - **STOCKKEEPER** can add/update stock at their centre and view appointments read-only, but cannot mark `COMPLETED` or cancel appointments.
