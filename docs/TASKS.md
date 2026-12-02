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
- [ ] **T43** · frontend · docs: QA-03, QA-05, QA-06 · *(proposed)* Wire Admin Users, My subscriptions and Support to their existing endpoints. **Done when:** each action calls the API and shows real success/error.
- [ ] **T44** · frontend · docs: QA-04, QA-15 · *(proposed)* Stop reporting success before the API answers; show error states instead of silent demo data. **Done when:** a failed call shows an error toast and does not change state.
- [ ] **T45** · frontend · docs: QA-10, QA-11 · *(proposed)* Role-based sidebar linking admin pages; remove dead code. 
- [ ] **T46** · frontend · docs: System_Design §8 · *(proposed)* Deployment setup (Vercel or Docker incl. `output: "standalone"`). **Done when:** a deployed URL works with production env vars.
- [ ] **T47** · frontend · docs: QA-14 · *(proposed)* Real app name/metadata per project.

## Phase 5: QA
- [ ] **T90** · QA find · walk every role journey and screen in the running app, log issues in `docs/QA_issues.md` (ID, flow, steps, expected vs actual, severity), fix nothing. **Done when:** every journey in `User_journey.md` and every screen in `Screen_by_screen.md` was tested. *(16 static findings are already logged but unverified.)*
- [ ] **T91** · QA fix · fix open issues by severity, re-test, mark closed. **Done when:** all issues closed and a final QA find is clean.
