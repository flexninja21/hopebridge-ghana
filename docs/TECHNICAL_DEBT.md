# Technical debt plan

**Student:** Edem Kofi Afflu (22424139)  
**Project:** Hopebridge Ghana

Constraint: 48-hour individual examination. Remaining debt is listed so it can be paid down without changing the public product framing.

Classification used in this plan:

- **Acceptable temporarily:** known shortcut; safe for the examination deployment
- **Scheduled:** should be repaid in a named later version
- **Critical:** would block a real national rollout; none of the current items are treated as production-blocking for this academic MVP, but TD-02 is kept as **High (keep)** because “fixing” it into clinical allocation would be the wrong product

For each item: **Debt → Cause → Impact → Priority → Proposed resolution → Class**.

| ID | Debt | Cause | Impact | Priority | Proposed resolution | Class |
| --- | --- | --- | --- | --- | --- | --- |
| TD-01 | Simulated in-app notification provider | 48h; no Ghana SMS/email contract | No real-world delivery | Medium | Replace `src/lib/notify.ts` with a Hubtel/Arkesel adapter without changing callers | Scheduled (v1.1) |
| TD-02 | Simplified matching rules | Must not invent clinical allocation | Only administrative filters | High (keep) | Extend factors only with clinically authorised rules under regulation | Acceptable temporarily: **do not “fix” into allocation** |
| TD-03 | Limited automated testing | Time; UI tested manually | Regressions possible | High | Add API integration tests and Playwright walkthrough | Scheduled (v1.1) |
| TD-04 | Simplified organisation verification | No document-upload pipeline | Admin clicks verify/reject | Medium | Add file store + checklist before `VERIFIED` | Scheduled (v1.2) |
| TD-05 | Local Postgres may differ from production Neon | Simple local setup | Dev data does not always mirror hosted production | Low | Use a dedicated Neon development branch for integration testing | Acceptable temporarily |
| TD-06 | Persistent database rate limiter | Chosen to avoid another managed service | Database writes on login/registration traffic | Low | Move hot-path limits to Redis if volume grows | Acceptable temporarily |
| TD-07 | Prototype reporting | CSS bar chart, no export | Admin insight is basic | Low | Add CSV/PDF audit export | Scheduled (v1.2) |
| TD-08 | Limited localisation | English UI only | Languages captured on profile but content is English | Medium | Extract copy to message files (Twi, Ewe, Dagbani) | Scheduled (v1.2) |
| TD-09 | Educational CMS not built | Should-have deferred | FAQ is static | Low | Admin-managed articles table | Acceptable temporarily |
| TD-10 | Long-lived signed cookie | Simple session model | Explicit device-level revocation is limited | Low | Session records with per-session revocation | Acceptable temporarily |
| TD-11 | OpenNext/Cloudflare files remain in the repo | Earlier hosting spike | Two deploy stories can confuse maintainers | Low | Remove unused Wrangler/OpenNext path or document it as unused | Scheduled (v1.1) |
| TD-12 | Favicon cache headers set to revalidate | Browsers cached the starter Vercel icon | Extra origin hits for `/favicon.ico` | Low | After examiners have seen the new icon, raise `max-age` | Acceptable temporarily |

## Critical items requiring immediate attention

None for this examination deployment. The live site authenticates, records intentions, matches administratively, and audits. TD-02 is high priority in the sense that it must **stay** a filter, not become a clinical engine.

## Repayment plan (see also maintenance)

| Version | Debt to repay | Trigger |
| --- | --- | --- |
| v1.1 | TD-03, TD-01, TD-11 | After viva; first maintenance sprint |
| v1.2 | TD-04, TD-07, TD-08 | If a teaching hospital pilots the registry |
| Keep | TD-02 | Until a regulator publishes allocation rules this app is allowed to encode |

Architecture is intentionally easy to extend: matching config is data-driven, notify/audit are isolated modules, REST endpoints encode RBAC, and withdraw uses an outbox plus compensating saga.
