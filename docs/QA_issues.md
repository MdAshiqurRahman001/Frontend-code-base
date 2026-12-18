# QA Issues

> **Step 11A ("QA find") has NOT been run.** The app was never opened in a browser for this log. The entries below come from the 2026-12-01 baseline code review plus two automated checks:
> `npx tsc --noEmit` → **passes (exit 0)**; `npx eslint` → **fails: 8 errors, 4 warnings** (QA-07).
> "Found by: static" means read from code, not reproduced. Severities are proposals; **needs owner** to review and adjust (PDF 11A checklist: "list reviewed by a human").
> 2026-12-18: the frontend-standard migration (T43, T44, T49) fixed QA-03, QA-04, QA-06, QA-15 and part of QA-05 / QA-07. Their status is **Fixed (code re-test)**: re-checked by code trace, `npx tsc --noEmit` (exit 0), `npx eslint src` and `npm run build` (pass), **not yet in a browser against an API**. They move to Closed after that browser re-test.

Format: ID · Severity · Status · Flow · Steps · Expected · Actual (+ Fix, Re-test when closed).

---

### QA-01 · Severity: High · Status: Open
- **Flow:** Visitor → any `/dashboard/*` route · **Found by:** static
- **Steps:** Without signing in, open `/dashboard`, `/dashboard/admin`, `/dashboard/payouts`.
- **Expected:** Redirect to `/auth/signin` (README §3 says `src/proxy.ts` guards `/dashboard/*`).
- **Actual:** `src/proxy.ts` returns `NextResponse.next()` for every request; no layout/page checks the token. Pages render with demo data.

### QA-02 · Severity: High · Status: Open
- **Flow:** USER → admin/finance screens · **Found by:** static
- **Steps:** Sign in as a `USER`; open `/dashboard/admin/*`, Payouts Review, Payments, User Directory.
- **Expected:** Only intended roles see these screens; sidebar shows role-appropriate items.
- **Actual:** No route or UI role check (`selectIsAdmin` is unused). The sidebar (`components/shared/app-sidebar.tsx`) is the same for everyone. Server-side enforcement unknown.

### QA-03 · Severity: Medium · Status: Fixed (code re-test)
- **Flow:** Admin → User directory · **Found by:** static
- **Steps:** Open `/dashboard/admin/users`; suspend or delete a user; reload. Or click "Pending approvals" on the admin overview.
- **Expected:** Changes persist via `userApi` (toggle-block, delete, approve/reject); the `?isApproved=false` link filters the list.
- **Actual:** `module/Admin/Users/index.tsx` runs on `DEMO_USERS` only; no API call; changes vanish on reload; the query param is ignored.
- **Fix (T43, 2026-12-18):** `module/Admin/Users` reads `GET /users` (search, role tabs, pagination, totals) and honours `?isApproved=false`; block/unblock → `PUT /users/toggle-block/:id`; delete (confirm) → `DELETE /users/delete/:id`.
- **Re-test (2026-12-18):** code trace + `tsc` + `next build`; browser re-test pending.

### QA-04 · Severity: High · Status: Fixed (code re-test)
- **Flow:** USER/ADMIN → Profile, Packages, Payouts, Projects, Notifications, Messages · **Found by:** static
- **Steps:** With the API failing/offline, change password, save profile, create a package, approve a payout, mark notifications read.
- **Expected:** The user is told when the action failed.
- **Actual:** Success toasts and local state changes happen first and `catch` blocks are empty ("Graceful fallback"). Worst case: `Profile/index.tsx` shows **"Password changed successfully! (Demo Mode)" when the API call fails**.
- **Fix (T44, 2026-12-18):** every write awaits `.unwrap()`; success toast and shown-data changes happen only after the API answers; failures show `error.data.message` (`utils/apiError.ts`). The "(Demo Mode)" password toast is gone.
- **Re-test (2026-12-18):** code trace + `tsc` + `next build`; browser re-test pending.

### QA-05 · Severity: Medium · Status: Partly fixed
- **Flow:** USER → My subscriptions · **Found by:** static
- **Steps:** Open `/dashboard/subscriptions`, click Subscribe.
- **Expected:** A real subscription via `POST /usersubscriptions/:offerId` after payment.
- **Actual:** Local state flips and a success toast appears; no API/payment; plans come from `DEMO_PACKAGES`.
- **Fix (T43, 2026-12-18):** plans come from `GET /subscriptionoffers`, the active plan from `GET /usersubscriptions/get/by/userId`.
- **Still open:** Subscribe cannot call `POST /usersubscriptions/:id` without a `paymentId`; it now says "Checkout is not set up yet. No payment was taken." Needs owner: payment flow (PRD open question 11).

### QA-06 · Severity: Low · Status: Fixed (code re-test)
- **Flow:** USER → Support · **Found by:** static
- **Steps:** Submit the ticket form.
- **Expected:** Message sent (`POST /users/support/message` exists).
- **Actual:** Toast with a random ticket number; nothing is sent. Contact cards are toast-only.
- **Fix (T43, 2026-12-18):** the ticket form calls `POST /users/support/message` (name/email/phone from the signed-in user; subject + category prefixed to `message`, inferred mapping). Contact cards remain toast-only demo actions.
- **Re-test (2026-12-18):** code trace + `tsc` + `next build`; browser re-test pending.

### QA-07 · Severity: Medium · Status: Partly fixed
- **Flow:** Developer → `npm run lint` · **Found by:** automated (run 2026-12-01)
- **Steps:** Run `npx eslint`.
- **Expected:** 0 errors, 0 warnings (README §7).
- **Actual:** 8 errors, 4 warnings:
  - `react-hooks/set-state-in-effect`: `Messages/index.tsx:30`, `Notifications/index.tsx:31`, `Packages/index.tsx:32`, `Payments/index.tsx:24`, `Payouts/index.tsx:31`, `ProjectOverview/index.tsx:35`
  - `react-hooks/preserve-manual-memoization`: `Admin/Users/index.tsx:59` (x2); warning `exhaustive-deps` at `:65`
  - warnings: `auth/SignInForm.tsx:13` unused var, `Profile/ChangePasswordForm.tsx:29` incompatible-library, `Support/index.tsx:13` unused `_data`.
- **Fix (T44/T43, 2026-12-18):** the six `set-state-in-effect` errors and the Admin Users memoization errors/warning are gone (screens read the query cache directly). `npx eslint src` now: **0 errors, 2 warnings**: `module/Auth/SignIn/SignInForm.tsx:13` unused `setToken`; `module/Dashboard/Profile/ChangePasswordForm.tsx:29` incompatible-library (`watch`). Remaining work: T42.

### QA-08 · Severity: Low · Status: Open
- **Flow:** USER → first screen after sign-in / OTP · **Found by:** static (not reproduced)
- **Steps:** Sign in; look at header/user menu before opening Profile. Or finish OTP verification.
- **Expected:** Real name/avatar.
- **Actual:** Sign-in stores a placeholder user (`fullName: null`, `status: "ACTIVE"`, `isApproved: false`, dates = now); OTP and Google callback store only token/partial user. Real data arrives only on pages that call `/auth/profile`.

### QA-09 · Severity: Medium · Status: Open
- **Flow:** Security hardening · **Found by:** static
- **Steps:** Inspect storage after sign-in.
- **Expected:** Tokens not readable by page scripts (httpOnly cookie) or an explicit decision to accept it.
- **Actual:** Access + refresh tokens persisted in `localStorage` (redux-persist, whitelist `auth`) and in JS-readable cookies (js-cookie); no CSP/guard documented. **Needs owner** decision.

### QA-10 · Severity: Low · Status: Open
- **Flow:** Navigation · **Found by:** static
- **Steps:** Open the dashboard as ADMIN; look for admin pages.
- **Expected:** Links to `/dashboard/admin`, `/admin/subscriptions`, `/admin/notifications`; real badge counts.
- **Actual:** Not in the sidebar (reachable only via quick actions/URL); badges "NEW", "3", "2", "4" are hard-coded.

### QA-11 · Severity: Low · Status: Open
- **Flow:** Maintainability · **Found by:** static
- **Actual:** Unused/duplicate code: `components/dashboardLayout/{AppSidebar,NavMain,NavUser,TeamSwitch}.tsx`, `components/dashboard/SubscriptionCard.tsx`, `components/shared/nav-user.tsx` (only caller of `utils/cookies`), `components/providers/WebSocketProvider.tsx` + `hooks/useWebSocket.ts`, `hooks/useFileUpload.ts`, `redux/features/authSlice.ts` (re-export), `schema/signUp.schema.ts`, `components/form/example.tsx`, `components/ui/core/NRTable/example.tsx`, `module/Dashboard/ProjectOverview/{ProjectList,ProjectDetails,Participants,Metrics,Objectives}.tsx`, duplicate RTK endpoints (`login`/`loginUser`, `getMe`/`getMyProfile`), many ⚪ endpoints (System_Design §5).

### QA-12 · Severity: Low · Status: Open
- **Flow:** Visitor → Sign in with `?redirect=` · **Found by:** static (not reproduced)
- **Steps:** Open `/auth/signin?redirect=<other-origin URL>` and sign in as a non-admin.
- **Expected:** Only same-site paths are accepted.
- **Actual:** `router.push(redirect)` uses the raw query value (`SignInForm.tsx`).

### QA-13 · Severity: Low · Status: Open
- **Flow:** Sign up / Sign in / Reset · **Found by:** static
- **Actual:** Password minimum differs: forms use 6; `schema/signUp.schema.ts` (unused) says 8 for sign-up and 4 for login. The sign-up form has no terms checkbox; the schema expects one.

### QA-14 · Severity: Low · Status: Open
- **Flow:** Branding/SEO · **Found by:** static
- **Actual:** Root metadata is `"Create Next App"` / `"Generated by create next app"` (`app/layout.tsx`); the product is called "NextStarter" (sidebar), "AppPlatform" (auth layout) and "Create Next App" (title).

### QA-15 · Severity: Medium · Status: Fixed (code re-test)
- **Flow:** Overview, Projects, Packages, Payments, Payouts, Messages, Notifications · **Found by:** static
- **Steps:** Make the API unreachable and open each page.
- **Expected:** Visible error/empty state (or demo data clearly labelled).
- **Actual:** Demo data is shown as if real; Overview even substitutes demo numbers inside individual metrics. README presents this as a feature; risky for a production project. **Needs owner** decision.
- **Fix (T44, 2026-12-18):** API screens show loading / empty / error + Retry (`components/shared/QueryState.tsx`) and never mix demo values into server data. Screens on unconfirmed contracts (Overview, Projects, Packages, Payments, Payouts, Messages) offer an opt-in "Show demo preview" under an amber "Demo preview" banner; static metric cards are labelled "Sample figures (demo)".
- **Re-test (2026-12-18):** code trace + `tsc` + `next build`; browser re-test pending.

### QA-16 · Severity: Low · Status: Open
- **Flow:** Config · **Found by:** static
- **Actual:** `SignInForm.tsx:24` and `hooks/useWebSocket.ts:11` hard-code a hosted demo host as the fallback when env vars are missing, so a project with missing env could send social-login traffic to that host. `baseApi.ts` falls back to `localhost:5000` instead (inconsistent).

### QA-17 · Severity: Medium · Status: Fixed (code re-test)
- **Flow:** USER → Packages create / Support ticket · **Found by:** static (2026-12-18, during T43)
- **Steps:** Submit the create-package or support form while the API rejects it.
- **Expected:** The form keeps what the user typed so they can retry.
- **Actual:** `components/form/NRForm.tsx` called `onSubmit(data)` without awaiting it and reset the form at once, so a failed save wiped the input.
- **Fix:** `NRForm` awaits the handler and resets only when it does not resolve to `false`; both handlers return `false` on failure.
- **Re-test (2026-12-18):** code trace + `tsc` + `next build`; browser re-test pending.

---
## Closed issues
None yet.

## Final QA find
Not run. **Needs owner:** run "QA find" against the running app + API to confirm or discard the static findings above.
