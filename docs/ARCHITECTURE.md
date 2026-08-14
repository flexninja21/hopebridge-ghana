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

```mermaid
flowchart LR
  Visitor[Visitor / Donor / Staff / Admin]
  UI[Next.js App Router]
  API[REST route handlers]
  Svc[Domain services]
  DB[(Neon Postgres)]
  Outbox[DomainEvent outbox]
  Saga[Withdraw saga]

  Visitor --> UI --> API --> Svc --> DB
  Svc --> Outbox --> Saga
  Saga --> DB
```

## Key design choice vs a blood-notification app

A blood bank can notify compatible donors immediately. Hopebridge Ghana uses:

**Donor registers → healthcare case created → preliminary filter → authorised staff review → clinical verification (outside the app).**

That keeps matching, RBAC, consent and audit in one platform while leaving clinical allocation with authorised healthcare teams.

## Use-case diagram

```mermaid
flowchart TB
  subgraph actors [Actors]
    V[Visitor]
    D[Donor]
    S[Healthcare staff]
    A[System admin]
  end
  subgraph system [Hopebridge Ghana]
    UC1[Read education pages]
    UC2[Record donor intention]
    UC3[Withdraw intention]
    UC4[Register hospital]
    UC5[Verify donor or hospital]
    UC6[Open anonymised case]
    UC7[Review potential match]
    UC8[Read audit log]
    UC9[Configure matching factors]
  end
  V --> UC1
  D --> UC2
  D --> UC3
  S --> UC4
  S --> UC6
  S --> UC7
  A --> UC5
  A --> UC8
  A --> UC9
```

## Sequence: create case and list potential matches

```mermaid
sequenceDiagram
  actor Staff
  participant API
  participant CaseSvc as Case service
  participant Match as evaluatePreliminaryMatch
  participant DB

  Staff->>API: POST /api/cases
  API->>CaseSvc: createCase(organ, region)
  CaseSvc->>DB: insert DonationCase
  CaseSvc->>DB: load verified donors
  loop each donor
    CaseSvc->>Match: eligible?
    alt eligible
      CaseSvc->>DB: insert PotentialMatch (clinical review required)
    end
  end
  CaseSvc-->>Staff: case ref + match list
```

## Sequence: withdraw saga

```mermaid
sequenceDiagram
  actor Donor
  participant API
  participant DonorSvc as Donor service
  participant DB
  participant Saga as Withdraw saga

  Donor->>API: POST /api/donors/me/withdraw
  API->>DonorSvc: withdraw()
  DonorSvc->>DB: donor WITHDRAWN + audit + DomainEvent PENDING
  DonorSvc-->>Donor: 200 (consent already committed)
  DonorSvc->>Saga: compensate(event)
  Saga->>DB: supersede open matches
  Saga->>DB: notify staff + donor
  Saga->>DB: event PROCESSED, WITHDRAW_SAGA_COMPLETED
```

## Activity: donor registration to verification

```mermaid
flowchart TD
  A[Visitor opens register] --> B[Complete profile, next of kin, organs, consent]
  B --> C[Account created: AWAITING_VERIFICATION]
  C --> D{Admin reviews}
  D -->|Verify| E[VERIFIED_DONOR]
  D -->|Leave pending| C
  E --> F[Eligible for preliminary matching]
  C --> G[Donor may withdraw]
  E --> G
  G --> H[WITHDRAWN terminal]
```

## Component diagram

```mermaid
flowchart TB
  subgraph app [hopebridge-ghana]
    Pages[App Router pages]
    Routes[API routes]
    Auth[auth.service]
    Donor[donor.service]
    Org[organisation.service]
    Case[case.service]
    MatchSvc[match.service]
    Admin[admin.service]
    SM[state-machine]
    M[matching]
    Saga[withdraw.saga]
    Prisma[Prisma client]
  end
  Pages --> Routes
  Routes --> Auth & Donor & Org & Case & MatchSvc & Admin
  Donor --> SM
  MatchSvc --> SM
  MatchSvc --> M
  Donor --> Saga
  Auth & Donor & Org & Case & MatchSvc & Admin --> Prisma
```

## Database (logical ER)

Relational entities: User, DonorProfile, DonorPreference, NextOfKin, ConsentRecord, HealthcareOrganisation, HealthcareStaff, DonationCase, OrganType, Region, PotentialMatch, MatchReview, Notification, AuditLog, VerificationRecord, SystemConfig, DomainEvent, RateLimitWindow.

```mermaid
erDiagram
  User ||--o| DonorProfile : has
  User ||--o| HealthcareStaff : has
  User ||--o{ AuditLog : acts
  User ||--o{ Notification : receives
  DonorProfile ||--o| NextOfKin : names
  DonorProfile ||--o{ DonorPreference : intends
  DonorProfile }o--|| Region : livesIn
  HealthcareStaff }o--|| HealthcareOrganisation : employedBy
  HealthcareOrganisation }o--|| Region : locatedIn
  DonationCase }o--|| HealthcareOrganisation : openedBy
  DonationCase }o--|| OrganType : requests
  PotentialMatch }o--|| DonationCase : for
  PotentialMatch }o--|| DonorProfile : candidate
  MatchReview }o--|| PotentialMatch : records
```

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
