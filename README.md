# Hopebridge Ghana

National donor-intention registry and hospital coordination platform for Ghana.

**Tagline:** One decision can give someone another chance at life.

Hopebridge Ghana helps people record a donor intention, helps verified healthcare organisations coordinate transplant cases, and keeps an auditable trail. Matching queues potential donors for clinical review. Authorised healthcare teams make the transplant decision.

## Ghanaian context

- Default country: Ghana
- 16 regions and cities such as Accra, Kumasi, Tamale, Takoradi, Cape Coast and Ho
- Phone format: `+233XXXXXXXXX`
- Date/time display: `en-GB` with Africa/Accra
- Hospitals are verified organisations before they can access cases
- Altruistic donation only — there is no organ marketplace

## Features

Authentication, donor registration, donor dashboard, healthcare organisation onboarding, administrator verification, case management, configurable matching, match review, notifications, audit logs, role-based access, and a responsive Ghana-focused UI.

## Architecture

Modular monolith: Next.js App Router, server-side services, Prisma/SQLite, cookie JWT sessions.

```
Visitor → Next.js UI → REST API → domain services → SQLite
                              ↘ audit log + in-app notifications
```

Matching results are always labelled:

`Potential Match — Requires Clinical Review`

## Starter accounts

Password for seeded accounts: `Hopebridge2026!`

| Role | Email |
| --- | --- |
| System administrator | admin@hopebridge.demo |
| Harbourview staff (Accra) | staff.accra@hopebridge.demo |
| Ridgeview staff (Kumasi) | staff.kumasi@hopebridge.demo |
| Verified donor, Greater Accra | ama.mensah@hopebridge.demo |
| Verified donor, Ashanti | kwame.boateng@hopebridge.demo |
| Pending donor, Northern | fatima.abdulai@hopebridge.demo |
| Verified donor, Central | kojo.owusu@hopebridge.demo |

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

- `npm run dev` — local server
- `npm run build` / `npm start` — production build
- `npm test` — unit tests for matching, validation and Ghana helpers
- `npm run db:setup` — create the database schema and load initial registry data

## Security

- Role-based access, protected routes, httpOnly session cookies
- bcrypt password hashing, Zod validation on the server
- Audit log without passwords
- No sensitive identities on public pages
- Rate limiting on login and registration
- Healthcare staff see donor **references**, region and age band

## Deployment (Cloudflare)

The app runs on **Cloudflare Workers** via OpenNext. Production data is stored in **Cloudflare D1**.

This project is already wired up (`wrangler.jsonc`, D1 database `hopebridge-ghana`, starter data loaded).

### First-time public URL

New Cloudflare accounts must register a `workers.dev` subdomain once:

1. Open [Workers onboarding](https://dash.cloudflare.com/d0b467d03ee40acbf62f3bd1187f32ff/workers/onboarding)
2. Choose a subdomain (for example `hopebridgegh`)
3. From this folder run:

```bash
nvm use
npm run cf:deploy
```

The live URL will be:

`https://hopebridge-ghana.<your-subdomain>.workers.dev`

Starter logins (password `Hopebridge2026!`): `admin@hopebridge.demo`, `staff.accra@hopebridge.demo`, `ama.mensah@hopebridge.demo`.

Local development is unchanged: `npm run dev` still uses SQLite on disk.

## Documentation

- `docs/REQUIREMENTS.md` — stakeholders and requirements
- `docs/ARCHITECTURE.md` — design, database, API
- `docs/TECHNICAL_DEBT.md` — debt register
- `docs/TEST_PLAN.md` — testing approach
