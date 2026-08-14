# Software Requirements Specification

**Student:** Edem Kofi Afflu (22424139)  
**Project:** Hopebridge Ghana  
**Course:** CSCD602 Advanced Software Engineering  
**Version:** 1.1  
**Status:** Implemented MVP (48-hour examination scope)

## 1. Introduction

### 1.1 Purpose

This SRS specifies the donor-intention registry and hospital coordination platform built for the CSCD602 examination. It is the contract between the problem (Ghana needs a trustworthy place to record an organ-donation intention) and the software that was implemented.

### 1.2 Scope

Hopebridge Ghana records altruistic donor intentions, lets verified healthcare organisations open anonymised cases, and lists **potential matches for clinical review**. It does **not** allocate organs, price organs, or replace a doctor’s decision.

In scope for this version: public education pages, donor registration and withdrawal, hospital onboarding, administrator verification, case creation, configurable preliminary matching, match review, in-app notifications, audit log, RBAC.

Out of scope: national EHR integration, SMS/email gateways, clinical scoring, blockchain, marketplace behaviour, multi-language CMS.

### 1.3 Intended readers

Examiner, viva voce panel, and any maintainer who needs to know why a requirement was included or deferred.

### 1.4 Definitions

| Term | Meaning |
| --- | --- |
| Donor intention | A recorded wish to donate specified organs/tissues after death or as otherwise consented; not a clinical clearance |
| Potential match | An administrative filter result that still requires authorised clinical review |
| Verified organisation | A hospital record an administrator has accepted |
| Withdraw saga | Commit consent withdrawal, then compensate open matches and notifications |
| Next of kin | Person the donor names for the hospital to call; not a public listing |

## 2. Problem statement

Ghanaian families often decide about donation at the bedside, late, under pressure, because nobody wrote the wish down. Teaching hospitals need a register they can query by region and organ without exposing identities on a public page. A blood-donation “notify compatible donors instantly” model is unsafe here: organ donation is altruistic, medically gated, and legally evolving.

## 3. Aim and objectives

**Aim:** Provide a deployable registry that records donor intentions and helps verified hospitals coordinate cases, while leaving clinical allocation with authorised healthcare teams.

**Objectives:**

1. Let a Ghanaian adult record an intention, name a next of kin, and withdraw later.
2. Let a hospital register and wait for administrative verification.
3. Let staff open an anonymised case and see only potential matches.
4. Keep an audit trail of verification, review and withdrawal.
5. Stay within a 48-hour individual implementation budget.

## 4. Stakeholders and users

| Stakeholder | Role in this system | Primary interest |
| --- | --- | --- |
| Public visitor | Unauthenticated | Learn, decide whether to register |
| Donor | `DONOR` | Record, update or withdraw; privacy |
| Healthcare organisation | Facility record | Verified participation |
| Healthcare staff | `HEALTHCARE_STAFF` | Cases and match review; no automatic clinical approval |
| System administrator | `SYSTEM_ADMIN` | Verify users/facilities, matching config, audit |
| Next of kin | Named on the donor record | Informed by the donor, not by a public listing |
| Future regulator / clinical authority | Out of band | Alignment with Ghanaian law; the app does not impersonate this role |

## 5. Requirements analysis

Elicitation combined: (a) domain constraints (altruism, family conversation, teaching-hospital workflow), (b) role walkthroughs (donor / staff / admin), (c) explicit non-goals so the 48-hour scope did not drift into clinical allocation.

Quality attributes that shaped analysis: security, privacy, auditability, usability on a phone, maintainability of a modular monolith, Ghana localisation (16 regions, `+233`, Accra timezone).

## 6. Functional requirements

Identifiers use FR-n. Priority uses MoSCoW.

| ID | Requirement | Priority | Status |
| --- | --- | --- | --- |
| FR-01 | Public pages: home, how it works, about donation, FAQ, contact | Must | Done |
| FR-02 | Multi-step donor registration with consent statements, next of kin, organ preferences, Ghana region/city, `+233` phone | Must | Done |
| FR-03 | Donor dashboard, preference update, withdraw | Must | Done |
| FR-04 | Healthcare organisation onboarding; status starts `PENDING_VERIFICATION` | Must | Done |
| FR-05 | Admin verifies or rejects donors and organisations | Must | Done |
| FR-06 | Verified staff create anonymised cases (organ, region, recipient reference) | Must | Done |
| FR-07 | Configurable preliminary matching (verified, not withdrawn, organ, optional same-region) | Must | Done |
| FR-08 | Match review actions constrained by a state machine; audit each action | Must | Done |
| FR-09 | In-app notifications to donor and staff | Must | Done |
| FR-10 | RBAC: Donor, Healthcare staff, System admin; suspended users cannot act | Must | Done |
| FR-11 | Audit log of authentication, verification, review and withdraw | Must | Done |
| FR-12 | Withdraw commits consent first, then supersedes open matches (saga) | Should | Done |
| FR-13 | Admin matching settings and simple counts | Should | Done |
| FR-14 | Educational CMS for FAQ articles | Could | Deferred (TD-09) |
| FR-15 | SMS/email delivery of notifications | Could | Deferred (TD-01) |
| FR-16 | Document-upload pipeline for hospital verification | Could | Deferred (TD-04) |
| FR-17 | Automatic clinical allocation or scoring of recipients | Won’t | Never |
| FR-18 | Buy, sell or broker organs | Won’t | Never |
| FR-19 | Public list of donor or patient names | Won’t | Never |

## 7. Non-functional requirements

| ID | Requirement | How addressed |
| --- | --- | --- |
| NFR-01 Security | Hashed passwords, httpOnly JWT cookie, least-privilege routes | bcrypt 12, middleware, RBAC |
| NFR-02 Privacy | Staff see donor references, region, age band, not a shopping list of names | Match payload + UI |
| NFR-03 Auditability | Actor, action, resource, timestamp, status; no passwords in metadata | `AuditLog` |
| NFR-04 Usability | Mobile-first, Ghana English, calm healthcare UI | Responsive layout, Accra/Kumasi copy |
| NFR-05 Maintainability | Modular monolith, documented debt, state machines in one module | `src/server`, `src/lib/state-machine.ts` |
| NFR-06 Localisation | 16 regions, `+233`, `en-GH` / Africa/Accra | `src/lib/ghana.ts` |
| NFR-07 Availability | Deployed URL for the examiner | Vercel + Neon |
| NFR-08 Validation | Server-side schema validation on writes | Zod |
| NFR-09 Integrity | Illegal status transitions rejected | `IllegalTransitionError` (HTTP 409) |
| NFR-10 Rate limiting | Login and registration are throttled | Database-backed windows |

## 8. Software effort estimation

### 8.1 Technique selected

**Expert judgement with work-breakdown decomposition** (bottom-up hours on packages), not Function Points, Use Case Points, COCOMO or story points.

Why this technique:

- The examination is **one person, 48 calendar hours**. COCOMO II and Function Points need historical calibration or KSLOC that did not exist before design.
- Story points need a team velocity; there is no team.
- Use Case Points would have been defensible (actors and use cases are clear) but the controlling constraint is the **hard 48-hour cap**, not an organisational productivity model. Expert decomposition maps directly onto that cap.
- Domain risk is legal/ethical (matching language), not algorithmic complexity. Expert judgement can reserve hours for that risk; raw FP counting would not.

### 8.2 Estimate

| Work package | Person-hours | Basis |
| --- | --- | --- |
| Analysis, legal/ethical constraints, information architecture | 4 | Problem + Ghana context + MoSCoW |
| Architecture, schema, security design | 4 | Modular monolith, RBAC, audit |
| Auth, RBAC, donor + organisation flows | 8 | Core vertical slice |
| Matching, cases, review, audit, notifications | 8 | Highest-risk domain |
| Dashboards and public UI | 8 | Presentation quality |
| Seed data, automated tests, documentation, deployment | 8 | Examiner must log in |
| Buffer / defects | 8 | 48-hour uncertainty |
| **Total estimated effort** | **48 person-hours** | **1 person × 48 hours** |

- **Estimated person-hours:** 48
- **Estimated development duration:** 48 hours calendar (individual examination)
- **Implied productivity:** 1 person, no parallelism

### 8.3 Assumptions

- One developer familiar with Next.js and Prisma.
- Postgres available (Neon) and a Vercel project can be created.
- Seeded demo data is acceptable for the examiner; no real patient data.
- Matching is an administrative filter, not a clinical engine.
- In-app notifications substitute for SMS in this version.
- No third-party identity provider.

### 8.4 Constraints

- Hard stop at 48 hours for the examination scope.
- Must remain deployable and explainable in a viva.
- Must not implement organ allocation or marketplace behaviour.
- English UI only for this version.

### 8.5 How estimation influenced scope

Packages that did not fit the 48-hour total were moved to Could/Won’t (SMS, CMS, document upload, multi-language, Playwright). Buffer hours were spent on the withdraw saga and state machines rather than on extra UI chrome, because illegal transitions are a higher examination risk than another page.

Use-case count that was **kept** because it fitted the estimate: register, login, verify donor, verify hospital, create case, list matches, review match, withdraw, read audit. Use cases **dropped**: bulk import, GIS maps, bilingual CMS, SMS blast.

## 9. Traceability (requirement → design → code)

| Requirement | Design | Code |
| --- | --- | --- |
| FR-02 Donor registration | Donor state machine starts `REGISTERED_AWAITING_VERIFICATION` | `src/server/auth.service.ts`, `src/app/register-donor` |
| FR-07 Matching | Pure function + admin config | `src/lib/matching.ts`, `src/server/match.service.ts` |
| FR-08 Review | Match state machine | `src/lib/state-machine.ts`, `src/app/api/matches/[id]/review` |
| FR-12 Withdraw | Outbox + compensating saga | `src/server/sagas/withdraw.saga.ts` |
| NFR-01 Auth | JWT cookie, middleware | `src/lib/session.ts`, `src/middleware.ts` |
| NFR-09 Integrity | `assert*Transition` | `src/lib/state-machine.ts` |
