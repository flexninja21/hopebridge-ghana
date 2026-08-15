# Project documentation

**Student:** Edem Kofi Afflu  
**Student ID:** 22424139  
**Course:** CSCD602 Advanced Software Engineering  
**Assessment:** Individual software engineering capstone examination (50 marks)  
**Project title:** Hopebridge Ghana: National Donor-Intention Registry and Hospital Coordination Platform  
**Live application:** https://hopebridge-ghana.vercel.app  
**Source repository:** https://github.com/flexninja21/hopebridge-ghana  

This document is the consolidated examination write-up (requirements through future evolution). Detailed artefacts also exist as:

| Section | File |
| --- | --- |
| SRS and effort estimation | `docs/SRS.md` |
| Analysis and design | `docs/ARCHITECTURE.md` |
| Testing | `docs/TESTING_REPORT.md` |
| Technical debt | `docs/TECHNICAL_DEBT.md` |
| User manual | `docs/USER_MANUAL.md` |
| Brand and logo guide | `docs/BRAND_GUIDE.md` |
| Examiner links | `Deployment_and_Source_Links.txt` |

## 1. Project title

Hopebridge Ghana: a national donor-intention registry and hospital coordination platform.

## 2. Problem statement

Ghanaian families often decide about organ donation at the hospital, late, because the wish was never written down. Teaching hospitals need a register they can query by region and organ without publishing identities. Instant “notify compatible donors” behaviour, which can be acceptable for blood, is the wrong model for organs: donation is altruistic, medically gated, and legally evolving. The software problem is therefore **coordination and record-keeping**, not allocation.

## 3. Aim and objectives

**Aim:** Ship a deployable registry that records intentions and helps verified hospitals coordinate cases, while leaving clinical decisions with authorised healthcare teams.

**Objectives:**

1. Let an adult in Ghana record, update and withdraw an intention, with a named next of kin.
2. Let a hospital register and wait for administrative verification.
3. Let verified staff open an anonymised case and review potential matches only.
4. Keep an audit trail.
5. Finish a coherent MVP inside a 48-hour individual effort budget.

## 4. Stakeholders

Public visitor, donor, healthcare organisation, healthcare staff, system administrator, next of kin, and (out of band) a future regulator. See `docs/SRS.md` §4.

## 5. Requirements analysis

Elicitation used domain constraints (altruism, family conversation, teaching-hospital workflow), role walkthroughs, and explicit non-goals so the 48-hour scope did not drift into clinical allocation. Quality attributes: security, privacy, auditability, mobile usability, maintainability, Ghana localisation.

## 6. Software requirements specification

Must-haves implemented: public education, donor registration with consent, dashboards, hospital onboarding, admin verification, anonymised cases, configurable preliminary matching, state-machine review, notifications, RBAC, audit, withdraw saga.

Won’t-haves: automatic allocation, marketplace, public identity lists, blockchain, national EHR.

Full FR/NFR tables and traceability: `docs/SRS.md`.

## 7. Software effort estimation

**Technique:** expert judgement with work-breakdown (bottom-up person-hours).

**Why not COCOMO / Function Points / story points:** one person, a hard 48-hour cap, no historical KSLOC or team velocity. The controlling constraint is calendar time and ethical scope, not organisational productivity.

**Estimate:** 48 person-hours, 1 person, 48 hours duration.

| Package | Hours |
| --- | --- |
| Analysis and information architecture | 4 |
| Architecture, schema, security | 4 |
| Auth, donor and organisation flows | 8 |
| Matching, cases, review, audit, notifications | 8 |
| UI | 8 |
| Seed, tests, docs, deploy | 8 |
| Buffer | 8 |

**How it cut scope:** SMS, CMS, document upload, Playwright and bilingual UI were deferred so buffer could pay for state machines and the withdraw saga. Full justification: `docs/SRS.md` §8.

## 8. System analysis

Processes:

1. Donor records an intention → awaits verification → may be matched administratively → may withdraw.
2. Hospital registers → awaits verification → staff open cases.
3. Matching is a **filter**, not a decision.
4. Review is a human workflow with illegal transitions rejected.
5. Withdraw commits consent first, then compensates matches and notifications.

This is a modular monolith, not a set of microservices, because the examination budget cannot operate a distributed system honestly.

## 9. System design

Layers: UI → REST → services → Prisma/Neon, plus a `DomainEvent` outbox and compensating saga.

Design artefacts (use-case, sequences, activity, components, ER) are in `docs/ARCHITECTURE.md`.

Matching: `evaluatePreliminaryMatch` (organ, verified, not withdrawn, optional same region). Output label is always potential match pending clinical review.

## 10. Implementation

Stack: Next.js 15 App Router, React 19, Prisma, Neon Postgres, Zod, jose JWT, bcryptjs, Vitest, Vercel.

| Concern | Where |
| --- | --- |
| Front-end | `src/app/**`, `src/components/**` |
| Back-end API | `src/app/api/**` |
| Domain | `src/server/**`, `src/lib/matching.ts`, `src/lib/state-machine.ts` |
| Database | `prisma/schema.prisma` |
| Authentication | `src/lib/session.ts`, httpOnly cookie |
| Authorisation | `src/middleware.ts`, `src/lib/access-control.ts`, role checks in services |
| Validation | `src/lib/validations.ts` |
| Error handling | Typed HTTP helpers; `IllegalTransitionError` → 409 |
| Security | RBAC, rate limit, audit sanitisation, no public PII |
| Responsive UI | Mobile-first layout, Ghana palette |

The application is functional and deployed, not a mock-up.

## 11. Testing

`npm test`: **28 passed / 28** (14 August 2026). Live system tests on Vercel cover login for donor, Accra staff and admin, favicon replacement, and unauthenticated `/admin` redirect. Full cases: `docs/TESTING_REPORT.md`.

Deferred: Playwright, load tests (TD-03).

## 12. Technical debt

Documented as Debt → Cause → Impact → Priority → Resolution → Class (acceptable / scheduled / critical). No critical blockers for this academic deployment. Highest scheduled item: broader automated tests (TD-03). Matching simplicity (TD-02) is **kept on purpose**. Register: `docs/TECHNICAL_DEBT.md`.

## 13. Deployment

| Item | Value |
| --- | --- |
| Host | Vercel |
| Database | Neon Postgres |
| Live | https://hopebridge-ghana.vercel.app |
| Admin | https://hopebridge-ghana.vercel.app/admin |
| Repository | https://github.com/flexninja21/hopebridge-ghana |
| Demo password | `Hopebridge2026!` |
| Donor | `ama.mensah@hopebridge.demo` |
| Staff | `staff.accra@hopebridge.demo` |
| Admin | `admin@hopebridge.demo` |

The application must remain up for grading. GitHub is the source of truth for code; production is published with the Vercel CLI against team `edems-projects-a21e8d28`.

## 14. User manual

See `docs/USER_MANUAL.md`. Short path for the examiner: open the live URL → sign in as Ama (donor), Accra staff, then admin → confirm matches stay “clinical review required” until a human acts.

## 15. Maintenance strategy

| Type | After this examination |
| --- | --- |
| Corrective | Fix defects from viva or issue reports; watch Vercel/Neon logs |
| Adaptive | Node/Next/Prisma upgrades; Neon/Vercel platform changes |
| Perfective | CSV audit export (TD-07); clearer staff copy |
| Preventive | Expand Vitest + add Playwright (TD-03); dependency audit |
| Security updates | Rotate `SESSION_SECRET`; bcrypt cost; session revocation (TD-10) |
| Dependency updates | `npm audit` / Dependabot on the GitHub repo |
| Performance | Only if a hospital pilot produces real traffic (TD-06 Redis) |
| User feedback | Contact desk copy already points to Accra hours; log requests against MoSCoW |

## 16. Future evolution

1. **v1.1:** Playwright walkthrough, notification provider adapter (TD-01, TD-03), remove unused Cloudflare/OpenNext path (TD-11).
2. **v1.2:** Hospital document checklist (TD-04), Twi/Ewe/Dagbani message files (TD-08).
3. **Later, only with clinical authority:** additional matching factors (TD-02). Never marketplace or automatic allocation.
4. Technology: stay on the modular monolith until a real operations team exists; do not split microservices for their own sake.

Debt repayment schedule is in `docs/TECHNICAL_DEBT.md`.

## 17. Limitations

- In-app notifications only; no SMS.
- English UI; preferred language is stored but not used to render copy.
- Matching is administrative, not clinical.
- Demo accounts are shared; not suitable for real patient data.
- Automated tests do not drive the browser.
- Favicon cache-control is currently `must-revalidate` so examiners see the new icon.
- Demo accounts are shared teaching data, not real patient records.

## 18. Conclusion

Hopebridge Ghana is a scoped, deployed demonstration of the examination lifecycle: requirements and estimation first, then analysis and design, then a working system with authentication, RBAC, validation, a constrained matching filter, state machines, a compensating withdraw saga, tests, a debt register, and a live URL. The software is small on purpose. The engineering argument is that **under a 48-hour constraint, disciplined scope and explicit debt beat an unfinished “national platform.”**

## 19. References

1. Sommerville, I. *Software Engineering*. Pearson. Requirements, estimation, maintenance categories.
2. Pressman, R. S. and Maxim, B. R. *Software Engineering: A Practitioner’s Approach*. McGraw-Hill.
3. Fowler, M. “Technical Debt.” https://martinfowler.com/bliki/TechnicalDebt.html
4. Cunningham, W. “The WyCash Portfolio Management System.” OOPSLA 1992 (technical debt metaphor).
5. Boehm, B. *Software Engineering Economics* (COCOMO). Used here to **justify not** applying COCOMO without calibration.
6. Cohn, M. *Agile Estimating and Planning*. Story points; used to **justify** expert hours for a one-person exam.
7. World Health Organization. *WHO Guiding Principles on Human Cell, Tissue and Organ Transplantation*.
8. Next.js documentation. https://nextjs.org/docs
9. Prisma documentation. https://www.prisma.io/docs
10. Vercel documentation. https://vercel.com/docs
11. Neon documentation. https://neon.tech/docs
12. University of Ghana, Department of Computer Science. *CSCD602 Advanced Software Engineering: Individual Project-Based Examination*, 2025/2026.
