# Technical debt register

Constraint: Production platform. Remaining debt is listed so it can be paid down without changing the public product framing.

| ID | Debt | Cause | Impact | Priority | Resolution |
| --- | --- | --- | --- | --- | --- |
| TD-01 | Simulated in-app notification provider | 48h; no Ghana SMS/email contract | No real-world delivery | Medium | Replace `src/lib/notify.ts` with a provider adapter (e.g. Hubtel/Arkesel) without changing callers |
| TD-02 | Simplified matching rules | Must not invent clinical allocation | Only administrative filters | High (keep) | Extend factors only with clinically authorised rules under regulation |
| TD-03 | Limited automated testing | Time; UI tested manually | Regressions possible | High | Add API integration tests and Playwright walkthrough test |
| TD-04 | Simplified organisation verification | No document-upload pipeline | Admin clicks verify/reject | Medium | Add file store + checklist before VERIFIED |
| TD-05 | SQLite local-development database | Simple local setup | Development data does not mirror hosted production | Low | Use a dedicated Neon development branch when integration testing |
| TD-06 | Persistent database rate limiter | Chosen to avoid another managed service | Database writes on login/registration traffic | Low | Move hot-path limits to a managed Redis provider if volume grows |
| TD-07 | Prototype reporting | CSS bar chart, no export | Admin insight is basic | Low | Add CSV/PDF audit export |
| TD-08 | Limited localisation | English UI only | Languages captured on profile but content is English | Medium | Extract copy to message files (Twi, Ewe, Dagbani) |
| TD-09 | Educational CMS not built | Should-have deferred | FAQ is static | Low | Admin-managed articles table |
| TD-10 | Long-lived signed cookie | Simple session model | Explicit revocation requires database-backed status check | Low | Move to session records with per-session revocation if device-level logout is needed |

Architecture is intentionally easy to extend: matching config is data-driven, notify/audit are isolated modules, REST endpoints encode RBAC, and withdraw uses an outbox plus compensating saga.
