# Architecture and design

## Style

Modular monolith. One Next.js application, one relational database, clear service modules. No microservices, blockchain or AI allocation.

## Layers

1. **UI** — App Router pages (server components) + small client forms
2. **API** — REST route handlers under `src/app/api`
3. **Services** — `src/server/*.service.ts`
4. **Domain helpers** — matching, validation, Ghana reference data
5. **Persistence** — Prisma models

## Key design choice vs LifeLink

LifeLink notifies compatible blood donors immediately. Hopebridge Ghana uses:

**Donor registers → healthcare case created → preliminary filter → authorised staff review → clinical verification (outside the app).**

That keeps matching, RBAC, consent and audit in one platform while leaving clinical allocation with authorised healthcare teams.

## Database

Relational entities: User, DonorProfile, DonorPreference, NextOfKin, ConsentRecord, HealthcareOrganisation, HealthcareStaff, DonationCase, OrganType, Region, PotentialMatch, MatchReview, Notification, AuditLog, VerificationRecord, SystemConfig.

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

## UI

Deep teal, cream background, serif display type, rounded cards. Ghana-focused copy without national-flag decoration.
