# Requirements and 48-hour plan

## Problem definition

Ghana needs a trustworthy way for people to record organ-donation intentions and for verified healthcare organisations to coordinate transplant-related requests. A blood-donation “notify compatible donors instantly” model is unsafe here: organ donation is altruistic, medically gated, and legally evolving.

## Stakeholders

| Stakeholder | Interest |
| --- | --- |
| Public visitor | Learn, decide whether to register an intention |
| Donor | Record, update or withdraw an intention; privacy |
| Healthcare organisation | Verified participation, administrative cases |
| Healthcare staff | Review potential matches; no automatic clinical approval |
| System administrator | Verify users/facilities, configuration, audit |
| Next of kin | Informed by the donor, not by a public listing |
| Future regulator / clinical authority | Alignment with Ghanaian law and protocols (out of scope to impersonate) |

## Functional requirements

1. Public education pages and FAQ
2. Multi-step donor-intention registration with consent
3. Donor dashboard, preferences, withdraw
4. Healthcare organisation onboarding with pending verification
5. Admin verification of donors and organisations
6. Staff create anonymised cases
7. Configurable preliminary matching
8. Match review actions with audit trail
9. In-app notifications
10. RBAC across Donor, Staff, Admin

## Non-functional requirements

- Security: hashed passwords, httpOnly cookies, least privilege
- Privacy: no public donor/patient identity
- Auditability: actor, action, resource, timestamp, status
- Usability: mobile-first, calm healthcare UI
- Maintainability: modular monolith, documented debt
- Localisation: Ghana regions, +233, Accra timezone
- Availability: production deploy path plus local development

## Prioritisation (MoSCoW)

Must-have items above were implemented first. Could-have items (SMS, maps, multi-language CMS) were deferred. Won’t-have: clinical allocation, marketplace, blockchain, national EHR.

## Effort estimation (48 hours)

| Work package | Hours | Basis |
| --- | --- | --- |
| Analysis, legal/ethical constraints, IA | 4 | Requirements + Ghana context |
| Architecture, schema, security design | 4 | Modular monolith |
| Auth, RBAC, donor + org flows | 8 | Core vertical slice |
| Matching, cases, review, audit, notifications | 8 | Highest-risk domain |
| Dashboards and public UI | 8 | Presentation quality |
| Seed data, tests, docs, deployment notes | 8 | Platform launch |
| Buffer / defects | 8 | 48-hour uncertainty |
| **Total** | **48** | |

Technique: expert judgement + decomposition (not function points). Risk: matching language must stay non-clinical.

## 48-hour implementation sequence

1. Inspect empty/new repo and choose Next.js + Prisma SQLite
2. Schema, seed, auth
3. Donor and organisation flows
4. Matching + review
5. Admin analytics and audit
6. Tests and documentation
