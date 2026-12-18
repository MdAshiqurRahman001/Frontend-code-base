# User Journeys (as built)

> Baseline reverse-engineered from code on 2026-12-01. Screen IDs (S01…) refer to `docs/Screen_by_screen.md`. Feature IDs (F1…) refer to `docs/PRD.md`.
> Roles covered: **Visitor, USER, ADMIN**. `MANAGER`, `CREATOR`, `CLIENT` exist only as types and have no journey (see end).
> Not walked through in a running browser; everything below comes from reading the code.

---
## Role 1: Visitor (not signed in)

**Entry:** opens `/` (S01) or any URL. Because no route guard exists, a visitor can also open `/dashboard/*` directly and see the shell with demo data (QA-01).

### J-V1 Explore the starter
| # | Step | Sees / can do | Screen |
|---|---|---|---|
| 1 | Open `/` | Hero, tech stack, features, quickstart, CTA, Navbar, Footer | S01 |
| 2 | Use Navbar anchors | Scrolls to `#stack`, `#features`, `#quickstart` | S01 |
| 3 | Click Sign in / Dashboard | `/auth/signin` or `/dashboard` | S04 / S09 |
| 4 | Open unknown URL | 404 page | S08 |

### J-V2 Register and verify (→ becomes USER)
| # | Step | Sees / can do | Success | Error | Screen |
|---|---|---|---|---|---|
| 1 | Open `/auth/signup` | Form: full name, email, phone, password, confirm | – | – | S02 |
| 2 | Submit | Button shows "Creating account…" | Toast "Account created! Check your email for an OTP." → `/auth/verify-otp?email=` | Field errors (required, email format, password ≥6, mismatch) or API message toast | S02 |
| 3 | Enter 4-digit OTP (type or paste) | Countdown 5:00, Verify disabled until 4 digits | Token stored, toast, → `/dashboard` | Toast with API message; "Code expired" after 0:00 | S03 |
| 4 | Optionally "Resend OTP" | Enabled only at 0:00 | New code, timer reset | Toast with API message | S03 |

### J-V3 Sign in
| # | Step | Sees / can do | Success | Error | Screen |
|---|---|---|---|---|---|
| 1 | Open `/auth/signin` (optional `?redirect=`) | Google, Facebook, email/password, "Keep me signed in" (on by default), "Forgot password?", "Create one" | – | – | S04 |
| 2 | Submit credentials | "Signing in…" | USER → `?redirect=` or `/dashboard`; ADMIN → `/dashboard/admin` | Toast with API message; unverified email → warning + `/auth/verify-otp?email=` | S04 |
| 2b | Continue with Google | Browser leaves to the API `/auth/google?role=USER`, returns to `/auth/google/callback?token=` | Toast "Signed in with Google", → dashboard (ADMIN → admin) | No/invalid token → error toast → `/auth/signin` | S04 → S07 |
| 2c | Continue with Facebook | Browser leaves to the API `/auth/facebook` | **Return route unknown** (open question) | – | S04 |

### J-V4 Reset a forgotten password
| # | Step | Sees / can do | Success | Error | Screen |
|---|---|---|---|---|---|
| 1 | "Forgot password?" → `/auth/forgot-password` | Email field | Toast "OTP sent!" → `/auth/reset-password?email=` | API message toast | S05 |
| 2 | Enter OTP + new password + confirm | 4-digit OTP, password ≥6, match check | Toast "Password reset successfully!" → `/auth/signin` | API message toast ("Reset failed…") | S06 |

---
## Role 2: USER (signed in, role `USER`)

**Entry:** J-V2 (after OTP), J-V3 (sign-in), or Google callback. Lands on `/dashboard` (S09) or the `?redirect=` target. Navigation: sidebar (all 11 links are shown to everyone), header (search, quick-create, bell, user menu).

> The sidebar and routes are **not role-filtered**: a USER sees admin-style pages such as User Directory, Payouts Review, Packages, Payments (QA-02). The journeys below list what the code lets a USER do; which of these are *intended* for USER is an open question.

### J-U1 Overview
| # | Step | Sees / can do | Screen |
|---|---|---|---|
| 1 | Land on `/dashboard` | Welcome banner (profile name), quick-access cards, 4 metrics, revenue chart, activity feed, 3 pending payouts. A failed section shows its error + Retry and offers "Show demo preview" (labelled) | S09 |
| 2 | "Refresh Queue" | Refetches pending payouts | S09 |
| 3 | Click a quick-access card | Goes to Users / Projects / Packages / Payments / Messages / Subscriptions | various |

### J-U2 Notifications
| # | Step | Sees / can do | Screen |
|---|---|---|---|
| 1 | Header bell | Unread count (polled every 30 s), recent items, mark read, delete (error toast on failure), error + Retry, link to full list | C02 (bell) |
| 2 | `/dashboard/notifications` | Category tabs; mark all read (API); clear all and toggle read (view only, toast says so); delete (API) | S20 |
| Error case | API fails | Load: error + Retry. Action: API error toast, nothing changes | S20 |

### J-U3 Messages
| # | Step | Sees / can do | Screen |
|---|---|---|---|
| 1 | `/dashboard/messages` | Contacts from the API (empty state if none), pick one, read the thread | S19 |
| 2 | Type and send | API call; the box clears and the thread refetches on success | S19 |
| Error case | API fails | Load: error + Retry (+ opt-in demo preview). Send: API error toast, text kept | S19 |

### J-U4 Profile
| # | Step | Sees / can do | Success | Error | Screen |
|---|---|---|---|---|---|
| 1 | `/dashboard/profile` | Avatar, tabs "profile" / "password" | – | – | S21 |
| 2 | Change photo | Upload spinner | Photo saved via `/users/upload-photo`, then shown + toast | API error toast, photo unchanged | S21 |
| 3 | Edit name/phone and save | Saving flag | `/users/profile` answers, then Redux updated + toast | API error toast, nothing changes | S21 |
| 4 | Change password | Current, new (min length per form), confirm | Success toast | API error toast | S21 |

### J-U5 Subscriptions
| # | Step | Sees / can do | Screen |
|---|---|---|---|
| 1 | `/dashboard/subscriptions` | Plan cards from `/subscriptionoffers`, own active plan marked, guarantee footer (loading / empty / error + Retry) | S18 |
| 2 | Click Subscribe | **Preview:** toast "Checkout is not set up yet. No payment was taken." (payment flow is an open question) | S18 |

### J-U6 Support
| # | Step | Sees / can do | Screen |
|---|---|---|---|
| 1 | `/dashboard/support` | Contact cards (toast-only, demo), FAQ accordion | S22 |
| 2 | Submit ticket (subject, category, message) | Sent to `POST /users/support/message`; success toast after the API answers, or the API error with the form values kept | S22 |

### J-U7 Other shared dashboard pages reachable by a USER
Projects (S14: switch project, change milestone status, cancel), Packages (S15: create/delete/view), Payments (S16: view/receipt), Payouts (S17: approve/reject), Users directory (S11). Whether a USER should access these is an open question.

### J-U8 Sign out
Header user menu → "Sign out": `POST /auth/logout` (errors ignored), Redux + cookies cleared, toast "Signed out successfully.", → `/auth/signin`.

---
## Role 3: ADMIN (role `ADMIN`)

**Entry:** sign-in or Google callback → `/dashboard/admin` (S10). The admin pages are not in the sidebar; they are reached through Admin quick actions, the footer link (users) or by URL.

### J-A1 Admin overview
| # | Step | Sees / can do | Screen |
|---|---|---|---|
| 1 | `/dashboard/admin` | Header banner, 4 counts (users, pending approvals, active subscriptions, notifications), 5 recent users, quick actions | S10 |
| 2 | Quick actions | Users, Subscription plans, Send notification, Pending approvals (`/dashboard/admin/users?isApproved=false`; **the filter param is ignored by the page**) | S10 → S11/S12/S13 |

### J-A2 Manage subscription plans
| # | Step | Sees / can do | Success | Error | Screen |
|---|---|---|---|---|---|
| 1 | `/dashboard/admin/subscriptions` | Tabs: Plans / User subscriptions; loading and empty states ("No plans created yet") | – | – | S12 |
| 2 | "New plan" → fill name, type, price, duration, facilities (comma-separated), details | Modal | Toast "Subscription plan created!" and list refresh | API message toast | S12 |
| 3 | Edit / Delete (browser `confirm`) | Modal / confirm | Toast, refresh | Toast "Failed to save/delete" | S12 |
| 4 | Tab "User subscriptions" | Table of up to 50 | – | – | S12 |

### J-A3 Send and review notifications
| # | Step | Sees / can do | Success | Error | Screen |
|---|---|---|---|---|---|
| 1 | `/dashboard/admin/notifications`, tab "send" | Choose individual (user picker, up to 100 users) or group (optional role); title + body | "Notification sent successfully!" / "Group notification sent!" | API message toast | S13 |
| 2 | Tab "history" | Paginated list (15/page), delete | "Notification deleted." | "Failed to delete notification." | S13 |

### J-A4 Review users
| # | Step | Sees / can do | Screen |
|---|---|---|---|
| 1 | `/dashboard/admin/users` (or "Pending approvals" → `?isApproved=false`) | User table from `GET /users` with role tabs All/Creators/Clients, search, pagination, API totals, profile modal | S11 |
| 2 | Block/unblock or delete (after confirm) a user | API call; toast with the API result; list refetches. Failure: API error, nothing changes | S11 |

### J-A5 Financial and content pages
Payouts review (S17: open a request → approve/reject via the API; result reported after it answers), Payments (S16), Packages (S15), Projects (S14), Dashboard overview (S09), plus everything in the USER journeys.

---
## Unclear or contradictory points
1. **No access control**: README says the proxy protects `/dashboard/*`; the code does not (QA-01). Which roles may see which pages is undefined.
2. **Admin pages unreachable from the sidebar** (`/dashboard/admin`, `/admin/subscriptions`, `/admin/notifications`), and the sidebar badges ("3", "2", "4", "NEW") are fixed text.
3. ~~Admin Users is demo-only~~ Resolved 2026-12-18 (T43): list, block, delete and the `isApproved=false` filter use the API. Approve/reject endpoints exist but have no button (not requested).
4. ~~Success toasts before the server answers~~ Resolved 2026-12-18 (T44): success is shown only after the API answers.
5. **Facebook sign-in** has no known return route.
6. **Roles MANAGER/CREATOR/CLIENT**: no journey is defined; demo data speaks of "Creators" and "Clients" while real roles are USER/ADMIN.
7. **Email-verified user without profile**: after OTP verify only the token is stored (no user object) and after sign-in a placeholder user is stored (name null); the real profile is loaded only on pages that call `/auth/profile`. Header/user menu may show empty names until then (not verified in a browser).
8. **Sign-up has no terms/privacy checkbox**, but the unused `signUp.schema.ts` expects one.
