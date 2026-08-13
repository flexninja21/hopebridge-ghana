# Technical debt register

Constraint: Production platform. Remaining debt is listed so it can be paid down without changing the public product framing.

| ID | Debt | Cause | Impact | Priority | Resolution |
| --- | --- | --- | --- | --- | --- |
| TD-01 | Simulated in-app notification provider | 48h; no Ghana SMS/email contract | No real-world delivery | Medium | Replace `src/lib/notify.ts` with a provider adapter (e.g. Hubtel/Arkesel) without changing callers |
| TD-02 | Simplified matching rules | Must not invent clinical allocation | Only administrative filters | High (keep) | Extend factors only with clinically authorised rules under regulation |
| TD-03 | Limited automated testing | Time; UI tested manually | Regressions possible | High | Add API integration tests and Playwright walkthrough test |
| TD-04 | Simplified organisation verification | No document-upload pipeline | Admin clicks verify/reject | Medium | Add file store + checklist before VERIFIED |
| TD-05 | SQLite + local file | Fastest local database | Weak for multi-instance deploy | High | Switch Prisma datasource to PostgreSQL |
| TD-06 | In-memory rate limiter | No Redis in 48h | Resets on restart; not shared | Low | Shared store in production |
| TD-07 | Prototype reporting | CSS bar chart, no export | Admin insight is basic | Low | Add CSV/PDF audit export |
| TD-08 | Limited localisation | English UI only | Languages captured on profile but content is English | Medium | Extract copy to message files (Twi, Ewe, Dagbani) |
| TD-09 | Educational CMS not built | Should-have deferred | FAQ is static | Low | Admin-managed articles table |
| TD-10 | Session secret in local `.env` | Local convenience | Unsafe if copied to production | High | Generate per-environment secret; never commit |

Architecture is intentionally easy to extend: matching config is data-driven, notify/audit are isolated modules, REST endpoints encode RBAC, and withdraw uses an outbox plus compensating saga.
