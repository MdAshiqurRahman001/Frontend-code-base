# TASKS

> Baseline created 2026-12-01 from the existing code. Progress for the starter lives here.
> **Tick rule used for the baseline:** `[x]` = the "Done when" is satisfied **in code** (confirmed by reading the code; `npx tsc --noEmit` passes). **Nothing was exercised in a browser or against an API**, so treat ticks as "built", not "QA-passed" (that is the QA section).
> `[demo]` = built as a UI on mock data only (not a real feature yet). `[ ]` = not done.
> Phase 4 items marked *(proposed)* are derived from baseline findings; the owner has **not** requested them: **needs owner approval** before anyone works on them.
> Folders: `frontend` is the whole repo root (`src/…`). This repo is frontend-only.

---
## Phase 1: Foundation
- [x] **T01** · frontend · docs: System_Design §3 · Project scaffold: Next.js 16 App Router, TypeScript, Tailwind v4, shadcn/Radix. **Done when:** `npx tsc --noEmit` passes and `package.json` scripts `dev/build/start/lint` exist. *(tsc verified; build not run)*
- [x] **T02** · frontend · docs: System_Design §1 · Theme tokens and fonts. **Done when:** `globals.css` defines light + dark tokens and the root layout loads the fonts.
- [x] **T03** · frontend · docs: System_Design §7 · Environment config. **Done when:** `.env` and `.env.example` define `NEXT_PUBLIC_ENV`, `_BASE_URL`, `_DEV_BASE_URL`, `_WS_URL`, `_PORT` and `baseApi.ts` selects the URL from them.
- [x] **T04** · frontend · docs: System_Design §2, §6 · Redux store + persisted auth slice + typed hooks. **Done when:** `store.ts` persists only `auth`; `authSlice` has set/clear/selectors.
- [x] **T05** · frontend · docs: System_Design §5, §6 · RTK Query `baseApi` with bearer header, 401 refresh + retry (mutex), cache tags. **Done when:** `baseApi.ts` implements all three and 11 API slices inject into it.
- [x] **T06** · frontend · docs: System_Design §4 · Shared types and response envelopes (`src/types/index.ts`).
- [x] **T07** · frontend · docs: Screen_by_screen · Reusable UI kit: `components/ui/*`, form system (`NRForm`, `NRInput`, `NRSelect`, …), `NRTable`, `DeleteModal`, `Pagination`, loaders. **Done when:** components exist and are used by modules.
- [x] **T08** · frontend · docs: Screen_by_screen · Layout shells and route groups: `(commonLayout)`, `(authLayout)`, `(dashboardLayout)` + sidebar/header; root `Toaster`, `ReduxProvider`. **Done when:** every `page.tsx` renders inside the right layout.
- [x] **T09** · frontend · docs: AGENTS.md · Repo rules: root `AGENTS.md` + `.agents/rules/*` (env file, project structure, workspace boundaries).

## Phase 2: Authentication
- [x] **T10** · frontend · docs: PRD F2, Screen S02 · Sign-up screen → `POST /users`. **Done when:** valid submit opens `/auth/verify-otp?email=`.
- [x] **T11** · frontend · docs: PRD F3, Screen S03 · OTP verify + resend with countdown.
- [x] **T12** · frontend · docs: PRD F4, Screen S04 · Sign-in with remember-me, unverified-email redirect, ADMIN redirect.
- [x] **T13** · frontend · docs: PRD F5, Screen S07 · Google sign-in + callback. *(Facebook button exists; its callback route is undefined: see PRD open question 7)*
- [x] **T14** · frontend · docs: PRD F6, Screens S05, S06 · Forgot / reset password.
- [x] **T15** · frontend · docs: PRD F7 · Logout (header user menu) and automatic token refresh.
- [ ] **T16** · frontend · docs: PRD §4 · Route guard for `/dashboard/*` and role-based access. **Done when:** an unauthenticated visit redirects to `/auth/signin`; roles see only their screens. *(Not built: `src/proxy.ts` is a no-op; QA-01, QA-02. Requirement unconfirmed by owner.)*

## Phase 3: Features
- [x] **T20** · frontend · docs: PRD F8, Screens C01, C02 · Dashboard sidebar + header (search, quick-create, bell, user menu).
- [x] **T21** · frontend · docs: PRD F9, S09 · Dashboard overview with demo fallback. *(mixed)*
- [x] **T22** · frontend · docs: PRD F11, S10 · Admin overview with real counts.
- [x] **T23** · frontend · docs: PRD F12, S12 · Admin subscription plans CRUD + user subscriptions list.
- [x] **T24** · frontend · docs: PRD F13, S13 · Admin notifications (send individual/group, history, delete).
- [x] **T25** · frontend · docs: PRD F14, S20, C02 · My notifications + bell (polling). *(mixed; some actions local-only)*
- [x] **T26** · frontend · docs: PRD F21, S21 · Profile: edit, avatar, change password. *(mixed; see QA-04)*
- [x] **T27** · frontend · docs: PRD F16, S14 · Projects timeline/cancel. *(mixed)*
- [x] **T28** · frontend · docs: PRD F17, S15 · Packages grid/create/delete. *(mixed)*
- [x] **T29** · frontend · docs: PRD F18, S16 · Payments table + receipt. *(mixed; static metrics)*
- [x] **T30** · frontend · docs: PRD F19, S17 · Payouts review approve/reject. *(mixed; static metrics)*
- [x] **T31** · frontend · docs: PRD F15, S19 · Messages UI over REST + demo. *(mixed; WebSocket not mounted)*
- [x] **T32** · frontend · docs: PRD F10, S11 · User directory UI **[demo]** (no API).
- [x] **T33** · frontend · docs: PRD F20, S18 · My subscriptions UI **[demo]** (no API, no payment).
- [x] **T34** · frontend · docs: PRD F22, S22 · Support page UI **[demo]** (no API).

## Phase 4: Polish
- [x] **T40** · frontend · docs: PRD F1, S01, C03 · Landing page, Navbar, Footer **[demo content]**.
- [x] **T41** · frontend · docs: S08 · 404 page.
- [ ] **T42** · frontend · docs: QA-07 · *(proposed)* Make `npm run lint` pass. **Done when:** 0 errors, 0 warnings.
- [ ] **T43** · frontend · docs: QA-03, QA-05, QA-06, S11, S18, S22 · *(authorized 2026-12-18 by the frontend-standard migration; rows M11, M18, M22)* Wire Admin Users, My subscriptions and Support to their existing endpoints. **Done when:** each action calls the API and shows real success/error. *(2026-12-18: Admin Users (list, search, role tabs, `?isApproved=false`, block/unblock, delete) and Support (`POST /users/support/message`) done; My subscriptions reads `GET /subscriptionoffers` + `GET /usersubscriptions/get/by/userId`. **Open:** Subscribe cannot call `POST /usersubscriptions/:id` without a payment step; it shows "Checkout is not set up yet".)*
- [x] **T44** · frontend · docs: QA-04, QA-15 · *(authorized 2026-12-18 by the frontend-standard migration; rows M09-M21)* Stop reporting success before the API answers; show error states instead of silent demo data. **Done when:** a failed call shows an error toast and does not change state. *(Verified 2026-12-18 by code trace + `tsc`; no API was available to exercise it.)*
- [ ] **T45** · frontend · docs: QA-10, QA-11 · *(proposed)* Role-based sidebar linking admin pages; remove dead code. 
- [ ] **T46** · frontend · docs: System_Design §8 · *(proposed)* Deployment setup (Vercel or Docker incl. `output: "standalone"`). **Done when:** a deployed URL works with production env vars.
- [ ] **T47** · frontend · docs: QA-14 · *(proposed)* Real app name/metadata per project.

## Frontend standard migration (owner request 2026-12-18, "Prompt 2: Maintenance")
Scope: every existing page, layout, feature entry and live API call. No backend exists, so the REST-module migration does not apply. Rules: `src/RULEBOOK.md` "Structure" + "Screen states".
- [x] **T48** · frontend · docs: RULEBOOK §10-11, src/RULEBOOK · Install rules: safe pull + safe commit-and-push (root RULEBOOK/GUIDELINE/CLAUDE.md/AGENTS.md) and the frontend standard (src/RULEBOOK, src/GUIDELINE). **Done when:** all six files carry the rules and the checklist below exists.
- [x] **T49** · frontend · docs: src/RULEBOOK "Structure" · Move screen-only UI into feature folders and shared layout into `components/shared`; Zod schemas to `src/schema`; add `QueryState` blocks and `utils/apiError.ts`, `utils/apiList.ts`. **Done when:** no feature imports `components/auth`, `components/home`, `components/dashboardLayout/AppHeader` or `components/dashboard/*`; `tsc` passes.
- T44 and T43 (Phase 4 above) carry the screen-state and wiring work in rows M09-M22.
- [x] **T50** · frontend · docs: Screen_by_screen, QA_issues · Verify and sync. **Done when:** `tsc` passes, lint shows no new problems, every M/L row is ticked or has a named blocker, Screen_by_screen states updated, QA-03/04/05/06/07/15 re-checked.

### Inventory (page → feature entry → live API → gap → action)
| ID | Route (page.tsx lines) | Feature entry | Live API | Gap found 2026-12-18 | Action | Done |
|---|---|---|---|---|---|---|
| M01 | `/` (7) | `module/Home` | none | sections live in `components/home` | move sections into `module/Home` | [x] |
| M02 | `/auth/signup` (7) | `module/Auth/SignUp` | POST /users | form in `components/auth` | move `SignUpForm` into feature | [x] |
| M03 | `/auth/verify-otp` (7) | `module/Auth/VerifyOtp` | verify/resend OTP | `OtpInput` in `components/auth` | move into feature | [x] |
| M04 | `/auth/signin` (7) | `module/Auth/SignIn` | POST /auth/login | form in `components/auth` | move into feature | [x] |
| M05 | `/auth/forgot-password` (7) | `module/Auth/ForgotPassword` | POST /auth/forgot-password | form in `components/auth` | move into feature | [x] |
| M06 | `/auth/reset-password` (7) | `module/Auth/ResetPassword` | verify-otp, reset-password | form in `components/auth` | move into feature | [x] |
| M07 | `/auth/google/callback` (7) | `module/Auth/GoogleCallback` | GET /auth/profile | conforms | none | [x] |
| M08 | `not-found.tsx` | `Others/PageNotFound` | none | route boundary, conforms | none | [x] |
| M09 | `/dashboard` (6) | `module/Dashboard/DashbordOverview` | profile, analytics ×3, payouts | demo values mixed into server metrics; no loading/error; "Refresh Queue" toast-only | per-section loading/error+retry, labelled demo preview, real refetch | [x] |
| M10 | `/dashboard/admin` (7) | `module/Admin/Overview` | GET /users ×3, usersubscriptions, all-noti | no fetch-error state (counts show 0) | error + retry | [x] |
| M11 | `/dashboard/admin/users` (7) | `module/Admin/Users` | none (demo) | `DEMO_USERS` only; `?isApproved` ignored | T43: GET /users, toggle-block, delete; read `isApproved` | [x] |
| M12 | `/dashboard/admin/subscriptions` (7) | `module/Admin/Subscriptions` | offers CRUD, usersubscriptions | no fetch-error state | error + retry | [x] |
| M13 | `/dashboard/admin/notifications` (7) | `module/Admin/Notifications` | all-noti, users, send, delete | no fetch-error state | error + retry | [x] |
| M14 | `/dashboard/projects` (7) | `module/Dashboard/ProjectOverview` | GET /projects, milestone PUT, cancel POST | effect copies data; success before API; silent demo | T44: cache + states + preview | [x] |
| M15 | `/dashboard/packages` (7) | `module/Dashboard/Packages` | GET/POST /packages, DELETE | as M14; schema inline | T44 + schema to `src/schema` | [x] |
| M16 | `/dashboard/payments` (7) | `module/Dashboard/Payments` | GET /payments/transactions | effect copies data; silent demo; static metrics | T44; label metrics demo | [x] |
| M17 | `/dashboard/payouts` (7) | `module/Dashboard/Payouts` | GET /payouts, approve, reject | as M14; static metrics | T44; label metrics demo | [x] |
| M18 | `/dashboard/subscriptions` (7) | `module/Dashboard/Subscriptions` | none (demo) | `DEMO_PACKAGES`; fake subscribe | T43: GET /subscriptionoffers + my subscription; Subscribe stays preview (needs payment; open question) | [~] plans + current plan wired; **blocked:** Subscribe needs a `paymentId` and no payment flow exists (PRD open question) |
| M19 | `/dashboard/messages` (7) | `module/Dashboard/Messages` | GET /chat/conversations, POST send | effect copies data; optimistic send; fake reply | T44 | [x] |
| M20 | `/dashboard/notifications` (7) | `module/Dashboard/Notifications` | get-noti, read-noti, delete | effect copies data; success before API | T44; local-only actions labelled | [x] |
| M21 | `/dashboard/profile` (7) | `module/Dashboard/Profile` | profile, update, upload-photo, change-password | success before API; password failure shows success | T44 | [x] |
| M22 | `/dashboard/support` (7) | `module/Dashboard/Support` | none (demo) | ticket not sent; schema inline | T43: POST /users/support/message; schema to `src/schema` | [x] |
| L01 | `(dashboardLayout)/dashboard/layout.tsx` | shell | – | header in `components/dashboardLayout`, bell in `components/dashboard` | move to `components/shared` | [x] |
| L02 | `(commonLayout)/layout.tsx` | shell | – | Navbar/Footer in `components/common` | move to `components/shared` | [x] |
| L03 | `(authLayout)/auth/layout.tsx`, `app/layout.tsx` | shell | – | conforms | none | [x] |

**Verification 2026-12-18 (T50):** all 21 `page.tsx` files are ≤ 7 lines and URLs are unchanged (`next build` lists the same 22 routes); no imports of `components/auth`, `components/home`, `components/dashboard/*`, `dashboardLayout/AppHeader`, `common/Navbar|Footer`; no feature copies query data into state with an effect; no empty `catch` in feature or shared code (the intentional one in logout excepted); Zod schemas only in `src/schema` (plus the unused `form/example.tsx`). `npx tsc --noEmit` exit 0; `npx eslint src` 0 errors / 2 warnings (was 8 / 4; the rest is T42); `npm run build` passes. **Not done:** no browser or live-API run (no API and no browser tool in this environment); UI flows were verified by code trace only. Open: M18 Subscribe (payment flow, owner decision).

## Phase 5: QA
- [ ] **T90** · QA find · walk every role journey and screen in the running app, log issues in `docs/QA_issues.md` (ID, flow, steps, expected vs actual, severity), fix nothing. **Done when:** every journey in `User_journey.md` and every screen in `Screen_by_screen.md` was tested. *(16 static findings are already logged but unverified.)*
- [ ] **T91** · QA fix · fix open issues by severity, re-test, mark closed. **Done when:** all issues closed and a final QA find is clean.
