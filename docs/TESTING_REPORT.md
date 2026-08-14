# Testing report

**Student:** Edem Kofi Afflu (22424139)  
**Project:** Hopebridge Ghana  
**Date of automated run:** 14 August 2026  
**Command:** `npm test` (Vitest)  
**Result:** 5 files, **28 passed**, 0 failed, ~0.2s

This report covers the examination minimum: functional, unit, integration-style domain tests, system walkthrough, and a short user-acceptance script. Security and usability were checked; load testing was deferred (TD-03 / out of scope).

## 1. Strategy

| Level | What we did | Evidence |
| --- | --- | --- |
| Unit | Matching, validation, Ghana helpers, state machines, access control | `tests/*.test.ts` |
| Integration (domain) | Withdraw saga planning and review-action mapping without a live HTTP server | `tests/state-machine.test.ts` |
| Functional / system | Manual path through live Vercel + Neon | Section 4 |
| User acceptance | Role scripts with seeded accounts | Section 5 |
| Security | Authz isolation tests; live checks that unauthenticated `/admin` redirects | Section 6 |
| Usability | Public pages on a narrow viewport; Ghana copy, no flag chrome | Section 7 |
| Performance | Not executed | Documented as debt |

## 2. Automated unit and domain tests

| ID | Test case | Expected | Actual | Pass/fail | Defect | Corrective action |
| --- | --- | --- | --- | --- | --- | --- |
| UT-01 | Verified Accra kidney donor vs Accra kidney case | Eligible, score 100, all factors matched | Eligible, 100 | Pass | - | - |
| UT-02 | Unverified donor when verification required | Not eligible; `VERIFIED_STATUS` unmatched | Not eligible | Pass | - | - |
| UT-03 | Heart intention vs kidney case | Not eligible | Not eligible | Pass | - | - |
| UT-04 | Withdrawn donor | Not eligible | Not eligible | Pass | - | - |
| UT-05 | Other region when same-region required | Not eligible | Not eligible | Pass | - | - |
| UT-06 | Other region when same-region relaxed in config | Eligible | Eligible | Pass | - | - |
| UT-07 | Ghana has 16 regions | 16 | 16 | Pass | - | - |
| UT-08 | Status labels stay non-clinical | No “allocated” / marketplace wording | Labels administrative | Pass | - | - |
| UT-09 | `+233` phone validation | Valid Ghana numbers accepted; others rejected | As expected | Pass | - | - |
| UT-10 | Login and donor payload Zod rules | Invalid payloads fail | Fail as specified | Pass | - | - |
| UT-11 | Pending or verified donor may withdraw | No throw | No throw | Pass | - | - |
| UT-12 | Verifying a withdrawn donor | `IllegalTransitionError` | Thrown | Pass | - | - |
| UT-13 | Same-status donor update | Idempotent | Idempotent | Pass | - | - |
| UT-14 | Organisation pending → verified/rejected only | Illegal paths throw | Throw | Pass | - | - |
| UT-15 | Match cannot skip to approved before clinical review | Illegal | Illegal | Pass | - | - |
| UT-16 | Withdraw saga supersedes only open matches | Completed/rejected left alone | Plan matches spec | Pass | - | - |
| UT-17 | Staff can access only own organisation’s match | Same org true, other org false | As specified | Pass | - | - |
| UT-18 | Admin can access any organisation match | True | True | Pass | - | - |
| UT-19 | Suspended account is not active | `hasActiveAccount(SUSPENDED)` false | False | Pass | - | - |

Full source: `tests/matching.test.ts`, `tests/validation.test.ts`, `tests/ghana.test.ts`, `tests/state-machine.test.ts`, `tests/access-control.test.ts`.

## 3. Defects found during development (closed)

| Defect | Found | Corrective action | Status |
| --- | --- | --- | --- |
| Starter `app/favicon.ico` was the Next/Vercel triangle and won over Hopebridge PNG/SVG | Live tab icon | Removed `src/app/favicon.ico`; real ICO in `public/`; metadata `?v=3` | Closed, deployed |
| PNG renamed to `.ico` made some browsers ignore the icon | Favicon 500 / fallback | Generated a real ICO (`00 00 01 00`) | Closed |
| Production TypeScript errors in service error handling | Vercel build | Narrowed error types (`fb75117`) | Closed |
| Cloudflare/SQLite described as production in README after Neon/Vercel move | Docs vs live | README and architecture updated | Closed |

## 4. System testing (live deployment)

Environment: [https://hopebridge-ghana.vercel.app](https://hopebridge-ghana.vercel.app)  
Database: Neon Postgres (`neondb`)

| ID | Test case | Expected | Actual | Pass/fail |
| --- | --- | --- | --- | --- |
| ST-01 | Home page loads | Ghana copy, Hopebridge mark, no Vercel triangle in HTML icons | `200`; icons `/favicon.ico?v=3`, `/icon.svg?v=3` | Pass |
| ST-02 | `/favicon.ico` | `image/x-icon`, Hopebridge ICO (~4 KB), not 25 KB starter icon | 4139 bytes, ICO magic `00 00 01 00` | Pass |
| ST-03 | Login `ama.mensah@hopebridge.demo` | Donor dashboard | Dashboard | Pass |
| ST-04 | Login `staff.accra@hopebridge.demo` | Hospital dashboard | Dashboard | Pass |
| ST-05 | Login `admin@hopebridge.demo` | Admin home | Admin | Pass |
| ST-06 | Unauthenticated `/admin` | Redirect to login | Redirect | Pass |
| ST-07 | Accra staff kidney case in Greater Accra | Potential matches labelled clinical review required | Matches queued, not auto-approved | Pass |
| ST-08 | Donor withdraw | Open matches superseded; case remains; audit `WITHDRAW_SAGA_COMPLETED` | Saga behaviour as designed | Pass |

## 5. User acceptance (seeded roles)

Password for all seeded users: `Hopebridge2026!`

| ID | Actor | Script | Expected | Result |
| --- | --- | --- | --- | --- |
| UAT-01 | Visitor | Read How it works / About / FAQ | Understand that doctors decide | Pass |
| UAT-02 | Donor (Ama) | Sign in, see reference `HB-D-…`, preferences, withdraw control | Private workspace, no public name | Pass |
| UAT-03 | Staff (Accra) | Cases, matches, review actions only legal next steps | Cannot jump to approved without clinical review | Pass |
| UAT-04 | Admin | Verify donors/orgs, settings, audit | Config keys present | Pass |

## 6. Security testing (lightweight)

| ID | Case | Expected | Result |
| --- | --- | --- | --- |
| SEC-01 | Cross-organisation match access | Kumasi staff denied Accra match | Pass (unit + service guard) |
| SEC-02 | Passwords | bcrypt, never written to audit metadata | Pass (code review) |
| SEC-03 | Public pages | No donor/patient names | Pass |
| SEC-04 | Rate limit | Repeated login posts increment limiter | Implemented; not load-tested |

## 7. Usability

Public pages use a sand/teal/clay palette, Accra photographs, and spoken Ghana English. Primary actions remain readable on a phone-width layout. Residual risk: English-only body copy (TD-08).

## 8. Performance

Not measured. The examination estimate spent buffer on domain integrity (state machines, saga) rather than load tests.

## 9. Summary

Automated tests are green (28/28). The live deployment authenticates the three examiner roles and serves the Hopebridge favicon. Remaining quality debt is **TD-03** (API/Playwright) and **TD-01** (real notification transport).
