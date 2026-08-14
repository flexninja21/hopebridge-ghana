# User manual

**Student:** Edem Kofi Afflu (22424139)  
**Application:** Hopebridge Ghana  
**Live URL:** https://hopebridge-ghana.vercel.app  
**Roles:** Visitor, Donor, Healthcare staff, System administrator

Seeded password for every demo account: `Hopebridge2026!`

## 1. Visitors (no account)

1. Open https://hopebridge-ghana.vercel.app
2. Read **How it works**, **About donation**, and **FAQ**
3. To record an intention, choose **Record my intention**
4. Hospital staff who need an organisation record choose **For hospitals** in the footer (`/hospital/register`)

The site will not list donor names publicly and will not allocate an organ.

## 2. Record a donor intention

1. Go to `/register-donor`
2. Enter name, email, `+233` phone, password, date of birth, region and city
3. Name a next of kin (person the hospital can call)
4. Tick the organs/tissues you mean
5. Read the consent statements and accept
6. Submit

You land on the donor dashboard. Status starts as **awaiting verification**. An administrator must verify the record before it can appear as a potential match.

### Examiner donor

- Email: `ama.mensah@hopebridge.demo`
- After login: `/dashboard`

## 3. Donor workspace

From `/dashboard` you can:

- See your registration reference (`HB-D-#####`)
- Update organ preferences (`/donor-preferences`)
- Read notifications (`/notifications`)
- Withdraw the intention (`/settings`). This is permanent in the state machine.

After withdraw, open potential matches become **Superseded**. The hospital case is not closed by your withdraw.

## 4. Hospital registration and cases

1. Register the facility at `/hospital/register` (or use the Accra demo staff account)
2. Wait until an administrator sets the organisation to **Verified**
3. Sign in and open `/hospital/dashboard`
4. Create a case: organ, region, notes. The recipient is stored as `HB-R-#####`, not a name
5. Open **Matches**. Each row is a **potential match: clinical review required**
6. Open a match. Legal actions depend on status (start clinical review before approval)

### Examiner staff

- Email: `staff.accra@hopebridge.demo` (Harbourview Teaching Hospital, Accra)
- After login: `/hospital/dashboard`

Kumasi staff: `staff.kumasi@hopebridge.demo`. They must not see Accra-only cases as their own.

## 5. Administrator

Sign in as `admin@hopebridge.demo` → `/admin`

| Page | What to do |
| --- | --- |
| `/admin` | Counts and a simple regional chart |
| `/admin/donors` | Verify a pending donor |
| `/admin/organisations` | Verify or reject a hospital |
| `/admin/matches` | Oversight of match references |
| `/admin/users` | Suspend or restore an account |
| `/admin/settings` | Matching factors (verified, same region, preference, not withdrawn) |
| `/admin/audit-logs` | Who did what, without passwords |

## 6. Sign in and out

- Sign in: `/login`
- Sign out: use the workspace control that posts `/api/auth/logout` (session cookie is httpOnly)

If you are sent to `/login?next=...`, sign in and you return to the protected page.

## 7. What the software will not do

- Pick a recipient for the surgeon
- Pay anyone, or let anyone pay, for an organ
- Put a donor name on a public list
- Send SMS; notifications stay in the app in this version

## 8. Trouble

| Symptom | What to try |
| --- | --- |
| Old Vercel triangle in the tab | Hard-refresh (favicon caches). Live icon is `/favicon.ico?v=3` |
| “Illegal transition” | You asked for a status the state machine forbids (e.g. approve before clinical review) |
| Staff cannot create a case | Organisation still pending verification |
| Donor never appears in matches | Not verified, withdrawn, wrong organ, or different region while same-region is on |
