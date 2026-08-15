# Architecture and design

**Student:** Edem Kofi Afflu (22424139)  
**Project:** Hopebridge Ghana

## Style

Modular monolith. One Next.js application, one relational database, clear service modules. No microservices, blockchain or AI allocation.

Production: **Vercel** (Next.js) + **Neon Postgres**. Local: same Prisma schema against `DATABASE_URL`.

## Layers

1. **UI:** App Router pages (server components) + small client forms
2. **API:** REST route handlers under `src/app/api`
3. **Services:** `src/server/*.service.ts`
4. **Domain helpers:** matching, validation, Ghana reference data, state machines, access control
5. **Persistence:** Prisma models plus a `DomainEvent` outbox
6. **Sagas:** compensating workflows (`src/server/sagas`) driven from the outbox

![Layered architecture](diagrams/layers.png){ height=5.5cm }

## Key design choice vs a blood-notification app

A blood bank can notify compatible donors immediately. Hopebridge Ghana uses:

**Donor registers → healthcare case created → preliminary filter → authorised staff review → clinical verification (outside the app).**

That keeps matching, RBAC, consent and audit in one platform while leaving clinical allocation with authorised healthcare teams.

## Use-case diagram

Visitor, donor, healthcare staff and system admin. Ovals are the use cases the examination MVP actually implements.

![Use-case diagram](diagrams/usecase.png){ height=11cm }

## Sequence: create case and list potential matches

Verified staff open an anonymised case. Matching is a filter. Every insert is still labelled clinical review required.

![Sequence: create case and list potential matches](diagrams/sequence-create-case.png){ height=11cm }

## Sequence: withdraw saga

Consent is committed first. Compensation (supersede matches, notify) runs after, so a later notify failure cannot undo the withdraw.

![Sequence: withdraw saga](diagrams/sequence-withdraw.png){ height=11cm }

## Activity: donor registration to verification

A donor may withdraw while still pending. Withdrawal is terminal.

![Activity: donor registration to verification](diagrams/activity-register.png){ height=11cm }

## Component diagram

UI talks only to REST routes. Routes call services. Matching and state machines stay in domain helpers. Prisma is the only persistence door.

![Component diagram](diagrams/component.png){ height=10.5cm }

## Database (logical ER)

Relational entities: User, DonorProfile, DonorPreference, NextOfKin, ConsentRecord, HealthcareOrganisation, HealthcareStaff, DonationCase, OrganType, Region, PotentialMatch, MatchReview, Notification, AuditLog, VerificationRecord, SystemConfig, DomainEvent, RateLimitWindow.

![Logical ER diagram](diagrams/er.png){ height=10.5cm }

Identifiers used in staff UIs:

- Donor: `HB-D-#####`
- Organisation: `HB-H-#####`
- Case: `HB-C-#####`
- Recipient (anonymous): `HB-R-#####`
- Match: `HB-M-#####`

## Matching

Pure function `evaluatePreliminaryMatch` in `src/lib/matching.ts`.

Default required factors:

- Stated organ/tissue intention
- Verified donor status
- Not withdrawn
- Same Ghanaian region

Configurable in Admin → Settings. Output status is always a potential match pending clinical review until a human records a review action.

## State machines

Illegal transitions are rejected in the service layer (`src/lib/state-machine.ts`). Same-status updates are idempotent.

| Machine | Legal path | Terminal |
| --- | --- | --- |
| Donor | `REGISTERED_AWAITING_VERIFICATION` → `VERIFIED_DONOR` → `WITHDRAWN` | `WITHDRAWN` |
| Organisation | `PENDING_VERIFICATION` → `VERIFIED` or `REJECTED` | both |
| Match | queued → clinical review → approved → completed | `COMPLETED`, `REJECTED_PRELIMINARY_MATCH`, `SUPERSEDED` |
| Case | `ACTIVE` → `CLINICAL_REVIEW` → `APPROVED_BY_HEALTHCARE_TEAM` → `COMPLETED` | `COMPLETED`, `WITHDRAWN` |

A match cannot be approved until clinical review has started. Staff UIs only list legal next actions.

## Withdraw saga

Withdraw is a two-phase process so consent cannot be undone if a later step fails.

1. **Commit** in one transaction: donor → `WITHDRAWN`, audit row, `DomainEvent` outbox (`DONOR_INTENTION_WITHDRAWN`, status `PENDING`).
2. **Compensate** (`src/server/sagas/withdraw.saga.ts`): supersede open matches, notify hospital staff, notify the donor, write a saga-completed audit. Steps are recorded on the event payload and retried if notification fails.

The hospital case stays open. Completed or already-rejected matches are left unchanged. Re-running the saga is idempotent.

## API (role-protected)

- `POST /api/auth/register` `POST /api/auth/login` `POST /api/auth/logout`
- `POST /api/donors` `GET|PUT /api/donors/me` `POST /api/donors/me/withdraw`
- `POST|GET /api/organisations`
- `POST /api/admin/organisations/:id/verify`
- `POST /api/admin/donors/:id/verify`
- `POST|GET /api/cases`
- `GET /api/matches` `GET /api/matches/:id` `POST /api/matches/:id/review`
- `GET /api/notifications` `POST /api/notifications/:id/read`
- `GET /api/audit-logs`
- `GET|PUT /api/admin/settings`

## Security

- JWT in httpOnly cookie (8 hours)
- bcrypt (12 rounds)
- Zod server validation
- Middleware route guards
- Rate limit login/register
- Audit sanitisation (no passwords)
- Minimal match payload (reference + age band)
- Organisation match isolation (`src/lib/access-control.ts`)

## UI

Sand background `#f6efe4`, teal `#0c5c4d` / `#083f36`, gold `#c9922a`, clay `#c44b1a`. Kente stripe on public pages. Header mark: clay square, gold sun, white arch, teal water. Photographs of Accra and Ghana markets on public pages. Ghana-focused copy without national-flag decoration.
