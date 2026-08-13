# Test plan

## Automated (implemented)

| Suite | File | What it proves |
| --- | --- | --- |
| Matching | `tests/matching.test.ts` | Verified same-region organ intention is eligible; unverified, wrong organ, withdrawn, and other-region donors are not, unless config relaxes region |
| Validation | `tests/validation.test.ts` | +233 phones; login and donor payload rules |
| Ghana helpers | `tests/ghana.test.ts` | 16 regions; status labels stay non-clinical |

Run: `npm test`

## Manual walkthrough

1. Visitor opens homepage
2. Register a donor intention (or sign in as a pending donor)
3. Donor dashboard shows Awaiting Verification
4. Admin verifies donor
5. Hospital organisation pending → admin verifies
6. Staff creates a kidney case in Greater Accra
7. Potential match appears as **Clinical Review Required**
8. Staff records “Start Clinical Review”
9. Audit log contains the action
10. Donor notification centre shows the review update

## Out of scope for this version

- Load/performance testing
- Real SMS delivery
