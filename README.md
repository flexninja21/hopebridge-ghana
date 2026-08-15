# Hopebridge Ghana

National donor-intention registry and hospital coordination platform for Ghana.

Hopebridge Ghana helps people record a donor intention, helps verified healthcare organisations coordinate transplant cases, and keeps an auditable trail. Matching only queues potential donors for clinical review. Authorised healthcare teams make the transplant decision.

**Live application:** [https://hopebridge-ghana.vercel.app](https://hopebridge-ghana.vercel.app)  
**Source:** [github.com/flexninja21/hopebridge-ghana](https://github.com/flexninja21/hopebridge-ghana)

## Ghanaian context

- Default country: Ghana
- 16 regions and cities such as Accra, Kumasi, Tamale, Takoradi, Cape Coast and Ho
- Phone format: `+233XXXXXXXXX`
- Date/time display: `en-GB` with Africa/Accra
- Hospitals are verified organisations before they can access cases
- Altruistic donation only. There is no organ marketplace.

## Features

Authentication, donor registration, donor dashboard, healthcare organisation onboarding, administrator verification, case management, configurable matching, match review, notifications, audit logs, role-based access, a withdraw compensating saga, and a responsive Ghana-focused UI.

## Architecture

Modular monolith: Next.js App Router, server-side services, Prisma on Neon Postgres, cookie JWT sessions. Production runs on Vercel.

```
Visitor → Next.js UI → REST API → domain services → Neon Postgres
                              ↘ audit log + in-app notifications + DomainEvent outbox
```

Matching results are always labelled:

`Potential Match: Clinical Review Required`

## Starter accounts

Password for seeded accounts: `Hopebridge2026!`

| Role | Email | Open after login |
| --- | --- | --- |
| System administrator | `admin@hopebridge.demo` | `/admin` |
| Harbourview staff (Accra) | `staff.accra@hopebridge.demo` | `/hospital/dashboard` |
| Ridgeview staff (Kumasi) | `staff.kumasi@hopebridge.demo` | `/hospital/dashboard` |
| Verified donor, Greater Accra | `ama.mensah@hopebridge.demo` | `/dashboard` |
| Verified donor, Ashanti | `kwame.boateng@hopebridge.demo` | `/dashboard` |
| Pending donor, Northern | `fatima.abdulai@hopebridge.demo` | `/dashboard` |
| Verified donor, Central | `kojo.owusu@hopebridge.demo` | `/dashboard` |

## Setup

Requires Node 20+. This folder uses `.nvmrc` (`22.12.0`).

```bash
nvm use
cp .env.example .env
npm install
npm run db:setup
npm test
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Scripts

- `npm run dev`: local server
- `npm run build` / `npm start`: production build
- `npm test`: unit tests for matching, validation, Ghana helpers, state machines and access control
- `npm run db:setup`: create the database schema and load initial registry data

## Security

- Role-based access, protected routes, httpOnly session cookies
- bcrypt password hashing, Zod validation on the server
- Audit log without passwords
- No sensitive identities on public pages
- Rate limiting on login and registration
- Healthcare staff see donor **references**, region and age band

## Deployment

Production is **Vercel** with **Neon Postgres**.

| Item | Value |
| --- | --- |
| Live URL | https://hopebridge-ghana.vercel.app |
| Admin | https://hopebridge-ghana.vercel.app/admin |
| Hospital workspace | https://hopebridge-ghana.vercel.app/hospital/dashboard |
| Repository | https://github.com/flexninja21/hopebridge-ghana |

Local development uses the same Prisma schema against `DATABASE_URL` (Neon or another Postgres instance).

## CSCD602 examination pack

Student: **Edem Kofi Afflu** (22424139)

SAKAI folder: `submission/22424139_HopebridgeGhana/`

| Exam file | Path |
| --- | --- |
| Project documentation | `submission/22424139_HopebridgeGhana/Project_Documentation.pdf` |
| SRS | `submission/22424139_HopebridgeGhana/SRS.pdf` |
| Testing report | `submission/22424139_HopebridgeGhana/Testing_Report.pdf` |
| Technical debt plan | `submission/22424139_HopebridgeGhana/Technical_Debt_Plan.pdf` |
| User manual | `submission/22424139_HopebridgeGhana/User_Manual.pdf` |
| Deployment and source links | `submission/22424139_HopebridgeGhana/Deployment_and_Source_Links.txt` |
| Architecture (supporting) | `submission/22424139_HopebridgeGhana/Supporting_Files/Architecture.pdf` |
| Brand and logo guide (supporting) | `submission/22424139_HopebridgeGhana/Supporting_Files/Brand_Logo_Guide.pdf` |
