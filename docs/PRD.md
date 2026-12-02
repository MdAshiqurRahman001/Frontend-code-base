# PRD: Frontend Starter ("NextStarter") as it exists today

> Baseline reverse-engineered from code on 2026-12-01. This describes **what the starter does now**, not a client's requirements.
> **Not read/approved by a human yet** (PDF Step 2 checklist) and **no client approval** (Step 4). Both are **needs owner**.
> Legend: **[real]** = calls the API and works from it; **[demo]** = runs on mock data in `src/constants/demoData.tsx` or fake actions; **[mixed]** = calls the API but silently falls back to demo data / ignores API errors.

## 1. Overview and goals
- A reusable Next.js 16 frontend starter (auth, dashboard shell, admin pages) that the owner clones for each new project and then adapts to a client's requirements.
- Goals visible in the code/README: get a working UI instantly with demo data; connect to a real REST API by setting env vars; keep a strict, repeatable structure (`page.tsx` renders a module; features live in `src/components/module/`).
- Client / product owner, target market, success metrics: **unknown** (see Open questions).

## 2. User roles
| Role | Evidence in code | Behaviour today |
|---|---|---|
| Visitor (not signed in) | Public layout, auth pages | Sees landing page and auth screens |
| `USER` | Sign-up always sends `role: "USER"` | Signs in, lands on `/dashboard` (or `?redirect=`) |
| `ADMIN` | Sign-in / Google callback redirect to `/dashboard/admin` | Admin overview, subscriptions, notifications pages |
| `MANAGER`, `CREATOR`, `CLIENT` | Only in the `UserRole` type and demo labels ("Creator", "Client") | **No behaviour defined** |

No code enforces role access: every dashboard route is reachable by any visitor (see NFR and QA-01/QA-02).

## 3. Features
Each feature lists "Done when…" as the **current observed behaviour** (candidate acceptance criteria; to be confirmed by the owner/client).

### F1 Landing page `/` [demo]
Marketing page for the starter itself (hero with dashboard preview, tech stack, features, quickstart, CTA) with Navbar/Footer.
**Done when:** `/` renders all five sections; Navbar links jump to `#stack`, `#features`, `#quickstart`, and to `/auth/signin` and `/dashboard`.

### F2 Registration with email OTP [real]
**Done when:** a visitor submits full name, email, phone (optional), password (≥6) and matching confirmation; the app calls `POST /users` with `role: "USER"`, shows a success toast and opens `/auth/verify-otp?email=…`; on API error the API message is shown as a toast.

### F3 OTP verification [real]
**Done when:** the user enters a 4-digit code (paste supported); `POST /auth/verify-otp` success stores the returned token (cookie + Redux), shows a toast and goes to `/dashboard`; "Resend OTP" is enabled only after the 5-minute countdown reaches 0 and calls `POST /auth/resend-otp`; wrong/expired code shows the API message.

### F4 Sign-in [real]
**Done when:** valid email + password (≥6) call `POST /auth/login`; unverified accounts (response `emailVerified` false, or error code `EMAIL_NOT_VERIFIED`) are sent to OTP verification; verified `ADMIN` goes to `/dashboard/admin`, others to `?redirect=` or `/dashboard`; "Keep me signed in" sets 60/90-day cookies, otherwise session cookies; failures toast the API message.

### F5 Social sign-in (Google, Facebook) [real, depends on the API]
**Done when:** the buttons navigate to `<API>/auth/google?role=USER` / `<API>/auth/facebook`; `/auth/google/callback?token=…` stores the token, reads `email`/`role` from the JWT payload and redirects (ADMIN → `/dashboard/admin`, else `/dashboard`); missing/invalid token toasts an error and returns to sign-in.

### F6 Forgot / reset password [real]
**Done when:** email → `POST /auth/forgot-password` → `/auth/reset-password?email=…`; the user enters a 4-digit OTP + new password (≥6) + matching confirmation; the app calls `verify-otp` then `reset-password`, toasts success and goes to `/auth/signin`.

### F7 Session handling [real]
**Done when:** every API call carries `Authorization: Bearer`; a 401 triggers one shared token refresh and a retry; failed refresh clears the session; the header "Sign out" calls `POST /auth/logout` (errors ignored), clears Redux + cookies and opens `/auth/signin`.

### F8 Dashboard shell [mixed]
Sidebar (4 groups, 11 links, collapsible), header (page title/breadcrumb, quick-search dialog over 5 pages, quick-create menu, notification bell polling every 30 s, user menu with Profile/Subscriptions/Support/Sign out).
**Done when:** all sidebar links open their pages; the bell shows the unread count and recent notifications. *Note:* sidebar badge numbers ("NEW", "3", "2", "4") are hard-coded [demo].

### F9 Dashboard overview `/dashboard` [mixed]
Welcome banner (profile name), quick-access cards, 4 metric cards, 8-month revenue chart, activity feed, 3 pending payouts.
**Done when:** with the API reachable the figures come from `/analytics/*` and `/payouts`; otherwise demo values show (no error state).

### F10 User directory `/dashboard/admin/users` [demo]
Search, role tabs (All/Creators/Clients), stats cards, table, profile modal, suspend/activate and delete.
**Done when (today):** actions change local state only and show toasts; **no API calls** (despite `userApi` endpoints existing).

### F11 Admin overview `/dashboard/admin` [real]
Counts (total users, pending approvals, active subscriptions, total notifications), 5 most recent users, quick-action links.
**Done when:** counts come from `meta.total` of `/users`, `/users?isApproved=false`, `/usersubscriptions?status=ACTIVE`, `/notifications/all-noti`.

### F12 Admin subscription plans `/dashboard/admin/subscriptions` [real]
Tabs: plans and user subscriptions. Create/edit/delete a plan (name, type, price ≥0, duration ≥1, comma-separated facilities, details).
**Done when:** create, edit and delete call `/subscriptionoffers`, the list refreshes, errors toast; the user-subscriptions tab lists `/usersubscriptions` (limit 50).

### F13 Admin notifications `/dashboard/admin/notifications` [real]
Send to one user (picker of up to 100 users) or a group (optional role), and a paginated history (15/page) with delete.
**Done when:** send/delete call `/notifications/*`, success/failure toasts appear, history refetches.

### F14 My notifications `/dashboard/notifications` [mixed]
Category tabs, mark all read, clear all, per-item toggle/delete.
**Done when (today):** API data replaces demo data when an array is returned; UI changes are applied locally first and API failures are ignored; "Clear all" and per-item "toggle read" are **local only**.

### F15 Messages `/dashboard/messages` [mixed]
Contact list, active conversation, send box.
**Done when (today):** conversations load from `/chat/conversations` if non-empty, otherwise demo contacts; sending appends locally then calls `/chat/messages/send`; if the call fails a **simulated auto-reply** is shown. WebSocket hook exists but is not used.

### F16 Projects `/dashboard/projects` [mixed]
Project switcher, summary cards, milestone timeline (change status), deliverables, cancel project.
**Done when (today):** loads `/projects` (demo fallback); milestone status and cancel apply locally and call the API, ignoring failures. Deliverables/creating projects are not wired.

### F17 Packages `/dashboard/packages` [mixed]
Grid of pricing packages, create (name, price, monthly/yearly, features), details modal, delete.
**Done when (today):** loads `/packages` (demo fallback); create/delete apply locally and call the API, ignoring failures.

### F18 Payments `/dashboard/payments` [mixed]
Metric cards (static), transactions table, receipt modal.
**Done when (today):** table loads `/payments/transactions` (demo fallback); metric cards are static demo values.

### F19 Payouts `/dashboard/payouts` [mixed]
Metric cards (static), requests table, review modal with approve/reject.
**Done when (today):** approve/reject update local state and call the API, ignoring failures; reject sends the fixed reason "Administrative review".

### F20 My subscriptions `/dashboard/subscriptions` [demo]
Plan cards and guarantee footer; "Subscribe" marks a plan active locally with a success toast. **No API call, no payment.**

### F21 Profile `/dashboard/profile` [mixed]
Avatar upload, name/phone edit, change password (tabs).
**Done when (today):** edits update Redux immediately and call `/users/profile`, `/users/upload-photo`, `/auth/change-password`; **a failed password change still shows a success toast ("Demo Mode")** (QA-04).

### F22 Support `/dashboard/support` [demo]
FAQ accordion (demo FAQs), contact cards (toast-only actions), ticket form (subject, category, message). Submitting shows a random ticket number; **no API call**.

## 4. Non-functional requirements (observed, not stated by anyone)
- Responsive layout (sidebar collapses; mobile drawer via `use-mobile` hook) - not verified on devices.
- Type safety: `npx tsc --noEmit` passes (verified 2026-12-01). Lint: **fails** (8 errors, 4 warnings; QA-07), README claims 0.
- Structure rule: `page.tsx` files are 5-10 lines and only render a module (`.agents/rules/project-structure.md`).
- Security: **no route/role protection** in the frontend; tokens in localStorage + JS-readable cookies (QA-01, QA-02, QA-09). Server-side enforcement unknown.
- Accessibility, SEO (root `<title>` is still "Create Next App"), i18n, performance targets, browser support: **not defined**.

## 5. Out of scope (as of today)
Mobile app, any server or database implementation (frontend-only repo), payments processing (no payment UI exists beyond demo), file/deliverable upload UI, Firebase/push notifications (only an `fcmToken` field in a type), real-time chat over WebSocket (hook only).

## 6. Assumptions
- A separate REST API exists and implements the endpoints in `System_Design.md` §5 (auth/users/notifications/subscriptions are likely real; analytics/packages/projects/payments/payouts/chat look like starter placeholders).
- The starter is cloned per project; "Done when" lines here become the baseline to diff against new client requirements.

## 7. Open questions
1. Where are the API docs (the API lives outside this repo)? Which of the "[mixed]" endpoints actually exist?
2. Which roles must a real project support? What should `MANAGER`, `CREATOR`, `CLIENT` do?
3. Should unauthenticated visitors and non-admin users be blocked from dashboard/admin routes (and where is that enforced)?
4. Should demo-data fallbacks stay in production, or should errors be shown? (README presents them as a feature.)
5. Should "Admin Users", "My subscriptions" and "Support" be wired to the existing `userApi`, `subscriptionApi` and `/users/support/message` endpoints?
6. Should the sidebar be role-based (an unused role-aware sidebar exists) and should it link the three admin pages?
7. Facebook login: what is the callback route?
8. Password rules: sign-up/sign-in forms use ≥6, the unused `signUp.schema.ts` says ≥8 (sign-up) and ≥4 (login). Which is right?
9. Branding: the app name varies ("NextStarter", "AppPlatform", "Create Next App").
10. Step 1 (requirement collection) and Step 4 (client approval) for the **next** project: **needs owner**.
