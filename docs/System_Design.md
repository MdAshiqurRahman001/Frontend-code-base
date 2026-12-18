# System Design (as built)

> Status: **baseline reverse-engineered from code on 2026-12-01.** Docs follow the code. Where the code and README disagree, both are listed under "Drift / open questions" at the end.
> Scope of this repo: **frontend only** (Next.js app at the repo root). It calls an external REST API through `NEXT_PUBLIC_BASE_URL`. This repo contains no server code, database schema, Docker files or CI config.

## 1. Theme and colours
Source: `src/app/globals.css` (CSS variables, Tailwind v4 `@theme`). This is the **starter default ("Electric Indigo")**, not a client-approved theme. **Needs owner** for each new project (PDF Step 5).

| Token | Light | Dark (`.dark`) |
|---|---|---|
| `--primary` | `#4f46e5` | `#6366f1` |
| `--primary-foreground` | `#ffffff` | `#ffffff` |
| `--background` | `#f8fafc` | `#090d16` |
| `--foreground` | `#0f172a` | `#f8fafc` |
| `--secondary` / `--muted` | `#f1f5f9` | `#1f2937` |
| `--muted-foreground` | `#64748b` | `#94a3b8` |
| `--accent` / `--accent-foreground` | `#eef2ff` / `#4338ca` | `#1e1b4b` / `#818cf8` |
| `--destructive` | `#ef4444` | `#f87171` |
| `--ring` | `#6366f1` | (see file) |
| `--radius` | `0.75rem` | |

- Dark-mode CSS exists (`globals.css:84`) but **no theme toggle** was found in `src/`.
- Auth and dashboard screens also use hard-coded Tailwind colour classes (indigo/purple/slate gradients) rather than only the tokens, so changing the theme means editing `globals.css` **and** component classes.
- Fonts loaded in the root layout (`src/fonts/Fonts.tsx`, `src/app/layout.tsx`): Open Sans, Playfair, Bitcount, Lobster, Roboto, Gravitas, Rowdies.

## 2. Architecture
Single Next.js 16 App Router application, rendered mostly client-side (`"use client"` modules), talking to an external REST API and (optionally) a WebSocket server.

```
Browser ─ Next.js App Router (route groups)
           ├─ (commonLayout)    "/"                      Navbar + Footer
           ├─ (authLayout)      "/auth/*"                split branding/form layout
           └─ (dashboardLayout) "/dashboard/*"           Sidebar + AppHeader
              │
   page.tsx (5-10 lines)  →  src/components/module/<Domain>/<Feature>/index.tsx (orchestrator)
              │
   Redux store (redux-persist, whitelist: auth) + RTK Query `baseApi`
              │  Authorization: Bearer <token>, credentials: include, 401 → refresh-token + retry
              ▼
   External REST API  (NEXT_PUBLIC_BASE_URL / NEXT_PUBLIC_DEV_BASE_URL)
   WebSocket server   (NEXT_PUBLIC_WS_URL)  ← hook exists, NOT mounted (see §9)
```

Conventions (from `.agents/rules/project-structure.md`): `page.tsx` only renders a module; feature code lives in `src/components/module/<Domain>/<Feature>/`; shared layout in `components/shared/`; primitives in `components/ui/`; form inputs in `components/form/`.

**Server-data pattern** (since 2026-12-18; replaces the old README "Offline Demo Fallback" where demo data stayed on screen with no error): screens read RTK Query data directly and use `components/shared/QueryState.tsx` for loading, empty and error + Retry. Writes show success only after the API answers (`utils/apiError.ts` reads `error.data.message`); list payloads are normalised by `utils/apiList.ts`. Screens on unconfirmed contracts (🔵 in §5) offer an opt-in, labelled demo preview from `src/constants/demoData.tsx`. Rules: `src/RULEBOOK.md` "Screen states".

Architecture options comparison (PDF Step 5): not applicable to the starter baseline. **Needs owner** per new project.

## 3. Tech stack (from `package.json`)
Next.js ^16.0.10 (React Compiler on, `next.config.ts:5`), React ^19.2.3, TypeScript ^5, Tailwind CSS ^4 (+ `tw-animate-css`), shadcn-style UI on Radix (`radix-ui`, `@radix-ui/*`), Redux Toolkit ^2.9.2 + RTK Query, react-redux ^9.2, redux-persist ^6, react-hook-form ^7.71 + zod ^3.25 (+ `@hookform/resolvers`), TanStack Table ^8.21, sonner (toasts), lucide-react + react-icons, motion, swiper, sweetalert2, js-cookie (and `js-cookies`), jwt-decode, date-fns, react-day-picker ^10, `@lottiefiles/dotlottie-react`. Lint: ESLint 9 + `eslint-config-next`. Scripts: `dev` = `next dev --webpack`, `build`, `start`, `lint`. No test runner is configured.

## 4. Database schema
**Out of scope: this repo is frontend-only and has no database or schema.** The frontend's view of the data (not authoritative; confirm against the real API) is in `src/types/index.ts`:

- Enums: `UserRole` = ADMIN | USER | MANAGER | CREATOR | CLIENT; `UserStatus` = ACTIVE | INACTIVE | SUSPENDED | BLOCKED | PENDING | DELETED | REJECTED; `SocialProvider` = GOOGLE | FACEBOOK; `SubscriptionStatus` = PENDING | ACTIVE | EXPIRED | CANCELLED; `PaymentStatus` = PENDING | AUTHORIZED | PAID | CANCELLED | FAILED | COMPLETED; `ConnectionRequestStatus` (unused).
- `User`: id, fullName, userName, email, phoneNumber, profileImage, coverImage, role, status, isSocialLogin, emailVerified, isBlocked, isDeleted, isApproved, isProfileComplete, lat, lon, suspendedUntil, lastLoginAt, onBoarding, fcmToken, createdAt, updatedAt.
- `SubscriptionOffer`: id, createdBy, planName, planType, facilities[], price, duration, details, status, isDeleted. `UserSubscription`: id, userId, subscriptionOfferId, startDate, endDate, paymentId, duration, paymentStatus, status, subscriptionOffer.
- `AppNotification`: id, userId, title, body, data, read, category, createdAt. `Room` / `Chat` (senderId, receiverId, roomId, message, imageUrl, isRead).
- Mock-style models with **string amounts / non-DB shapes** (likely not real tables): `Project`/`Milestone`/`Deliverable`, `PackagePlan`, `PaymentTransaction`, `PayoutRequest`, `ChatContact`/`ChatMessage`, `DashboardOverviewStats`.

## 5. API contract (as called by the frontend)
Base URL resolution (`src/redux/api/baseApi.ts:32-36`): if `NEXT_PUBLIC_ENV === "production"` use `NEXT_PUBLIC_BASE_URL`, else `NEXT_PUBLIC_DEV_BASE_URL || NEXT_PUBLIC_BASE_URL`; final fallback `http://localhost:5000/api/v1`.

Envelope (`types/index.ts`): `ApiResponse<T> = { success, statusCode, message, data }`; lists: `data = { meta: { page, limit, total }, data: T[] }`.
Errors read by the UI: `error.data.message` (toast) and `error.data.errorCode` (only `EMAIL_NOT_VERIFIED` is handled, `SignInForm.tsx`). The exact API error contract is **unknown** (open question).

**Errors (PDF Step 5 asks for them per endpoint): only the client-side handling is documented; per-endpoint status codes and error codes are not.**
- `401` on any call except login/refresh: one shared `POST /auth/refresh-token`, then retry; refresh failure clears the session (no redirect is done by `baseApi`).
- `403` is not handled specially. Any other error: toast with `error.data.message` or a screen-specific fallback text.
- Login error `errorCode: "EMAIL_NOT_VERIFIED"` sends the user to OTP verification.
- Validation errors (e.g. duplicate email on `POST /users`, wrong OTP) are shown only as the API `message`; their status codes are unknown.
- **Needs owner / API docs** to fill a per-endpoint error table.

**Status key:** ✅ wired to a screen (loading / empty / error + Retry; writes report after the API answers) · 🔵 wired; contract unconfirmed, so the error state also offers a labelled demo preview · ⚪ defined, not used by any screen. *(Updated 2026-12-18; before that 🟡 meant "UI keeps demo data on failure".)*

### Auth (`authApi.ts`)
| Method + path | Request | Response | Used by | |
|---|---|---|---|---|
| POST `/auth/login` | `{email, password}` | `{userId, email, fullName?, emailVerified?, role, token, accessToken?, refreshToken?}` | Sign in | ✅ |
| POST `/auth/register` | any | any | – | ⚪ (duplicate of `/users` below) |
| POST `/auth/social-login` | any | any | – | ⚪ |
| POST `/auth/logout` | – | null | Header user menu | ✅ |
| GET `/auth/profile` | – | `User` | Overview, Profile, Projects header/list | ✅ |
| PUT `/auth/change-password` | `{currentPassword, newPassword}` | `{message}` | Profile | ✅ |
| POST `/auth/forgot-password` | `{email}` | `{message}` | Forgot password | ✅ |
| POST `/auth/resend-otp` | `{email}` | `{message}` | Verify OTP | ✅ |
| POST `/auth/verify-otp` | `{email, otp:number}` | `{message, Token, token?, refreshToken?}` | Verify OTP, Reset password | ✅ |
| POST `/auth/reset-password` | `{email, password}` (no OTP sent) | null | Reset password | ✅ |
| POST `/auth/refresh-token` | `{refreshToken?}` | `{token|accessToken, refreshToken?}` | `baseApi` auto-refresh (inline, not via the hook) | ✅ |
| PUT `/users/update-profile` | any | any | – | ⚪ (Profile uses `/users/profile`) |
| GET `/auth/google?role=USER`, GET `/auth/facebook` | browser redirect (not RTK) | redirects back with `?token=` | Sign in buttons | ✅ (Facebook callback screen: see open questions) |

### Users (`userApi.ts`)
| Method + path | Request | Used by | |
|---|---|---|---|
| POST `/users` | `{fullName, email, password, phoneNumber?, role?, lat?, lon?}` | Sign up (`role: "USER"`) | ✅ |
| GET `/users` | query `page, limit, searchTerm, role, status, isBlocked, isApproved, sortBy, sortOrder` | Admin overview, Admin notifications (user picker), User directory | ✅ |
| GET `/users/:id` | – | – | ⚪ |
| PUT `/users/profile` | `FormData` (`fullName`, `phoneNumber`) | Profile | ✅ |
| POST `/users/upload-photo` | `FormData` (`file`) → `data: string` (URL) | Profile | ✅ |
| DELETE `/users/delete/:id` | – | User directory | ✅ |
| PUT `/users/toggle-block/:id` | `{blockDays?}` (sent empty) | User directory | ✅ |
| PUT `/users/approve-users/:id`, PUT `/users/reject-users/:id` | – | – | ⚪ |
| POST `/users/support/message` | `{name,email,phone,message}` (message = `[category] subject` + body; inferred mapping) | Support | ✅ |

### Notifications (`notificationApi.ts`)
| Method + path | Request | Used by | |
|---|---|---|---|
| GET `/notifications/all-noti` | `page, limit` | Admin overview + Admin notifications | ✅ |
| GET `/notifications/get-noti` | `page, limit` | User notifications, bell | ✅ |
| GET `/notifications/unread-noti` | – (polled every 30 s) | Bell | ✅ |
| PATCH `/notifications/read-noti` | – | Notifications page, bell | ✅ |
| POST `/notifications/send-noti` | `{userId, title, body, data?}` | Admin notifications | ✅ |
| POST `/notifications/send-group-noti` | `{title, body, role?, data?}` | Admin notifications | ✅ |
| DELETE `/notifications/delete-noti/:id` | – | Admin notifications, user notifications, bell | ✅ |

### Subscriptions (`subscriptionApi.ts`)
| Method + path | Request | Used by | |
|---|---|---|---|
| GET `/subscriptionoffers` | `page, limit, searchTerm, planType` | Admin subscriptions, My subscriptions | ✅ |
| POST `/subscriptionoffers` | `{planName, planType, price, duration, facilities[], details?}` | Admin subscriptions | ✅ |
| PUT `/subscriptionoffers/:id` | same fields, partial | Admin subscriptions | ✅ |
| DELETE `/subscriptionoffers/:id` | – | Admin subscriptions | ✅ |
| GET `/subscriptionoffers/get/by/userId` | – | – | ⚪ |
| GET `/usersubscriptions` | `page, limit, status` | Admin overview + Admin subscriptions | ✅ |
| GET `/usersubscriptions/get/by/userId` | – | My subscriptions (active plan) | ✅ |
| POST `/usersubscriptions/:subscriptionOfferId` | `{paymentId}` | – (My subscriptions "Subscribe" is a preview: no payment flow yet) | ⚪ |
| PUT `/usersubscriptions/cancel/:id` | – | – | ⚪ |

### Dashboard feature endpoints (shapes look like mock/starter, **not confirmed to exist on the API**)
| Method + path | Request / response (type) | Used by | |
|---|---|---|---|
| GET `/analytics/overview` | `DashboardOverviewStats` | Overview | 🔵 |
| GET `/analytics/revenue` | `RevenuePoint[]` | Overview | 🔵 |
| GET `/analytics/feed` | `PlatformActivity[]` | Overview | 🔵 |
| GET `/packages`, `/packages/:id`; POST `/packages`; PUT/DELETE `/packages/:id` | `PackagePlan` | Packages (list/create/delete only) | 🔵 |
| GET `/projects`, `/projects/:id`; POST `/projects`; PUT `/projects/:id/milestones/:mid`; POST `/projects/:id/deliverables`; POST `/projects/:id/cancel` | `Project` | Projects (list, milestone status, cancel only) | 🔵 |
| GET `/payments/transactions`, `/payments/transactions/:id`; POST `/payments/create-intent` | `PaymentTransaction` | Payments (list only) | 🔵 |
| GET `/payouts`; POST `/payouts/:id/approve`, `/payouts/:id/reject` `{reason?}`; POST `/payouts/request` | `PayoutRequest` | Payouts (list/approve/reject), Overview (list) | 🔵 |
| GET `/chat/conversations`, `/chat/conversations/:id/messages`; POST `/chat/messages/send` `{receiverId,text,imageUrl?}`; PATCH `/chat/conversations/:id/read` | `ChatContact` / `ChatMessage` | Messages (list + send only) | 🔵 |
| POST `/upload` | `FormData` → `{success, data: string[]}` | `useFileUpload` hook (hook itself unused) | ⚪ |

Duplicates in `authApi.ts`: `login`/`loginUser` (same endpoint), `getMe`/`getMyProfile` (same endpoint). Cache tags: Auth, User, Notification, Subscription, UserSubscription, Events, Upload, Project, Package, Payment, Payout, Chat, Analytics.

### WebSocket (`hooks/useWebSocket.ts`)
Client sends `{event:"authenticate", token}` on open; events: `message`, `fetchChats`, `onlineUsers`, `unReadMessages`, `userStatus`, `typing`, `stopTyping`; reconnect after 3 s. **Not mounted** anywhere (see §9).

## 6. Authentication
- JWT bearer. Access token in Redux (`state.auth.token`), persisted by redux-persist to `localStorage` (key `root`, whitelist `auth`). Also written to JS-readable cookies `auth-token` / `refresh-token` (js-cookie, `sameSite=lax`; expiry 60 / 90 days when "Keep me signed in", else session). `credentials: "include"` lets an httpOnly cookie set by the API work too.
- Refresh: on 401 (except `/auth/login|refresh|refresh-token`) a mutex-guarded `POST /auth/refresh-token` runs, new tokens are stored, the request is retried; on failure Redux `logout()` + cookies removed (`baseApi.ts`). The README claim "auto-logout on 401/403" is only half true (refresh failure → logout; 403 is not handled).
- Sign-up → OTP (4 digits, 5-min client-side countdown) → token set → `/dashboard`. Sign-in with unverified email → redirected to `/auth/verify-otp?email=`.
- Social: Google/Facebook buttons navigate to the API; `/auth/google/callback?token=` decodes the JWT payload client-side (`email`, `role`) and signs the user in.
- Redirect after login: role `ADMIN` → `/dashboard/admin`; otherwise `?redirect=` value or `/dashboard` (`SignInForm.tsx:108`).
- **Route protection: none.** `src/proxy.ts` only calls `NextResponse.next()`; no page or layout checks auth or role. `selectIsAdmin` / `selectIsAuthenticated` exist but are not used. See QA-01/QA-02.
- Server-action cookie helpers (`src/utils/cookies.ts`) set `auth-token`, `token`, `refresh-token`; only an unused component (`components/shared/nav-user.tsx`) calls them.

## 7. Environment variables (names only)
Both `.env` and `.env.example` at the repo root define:

| Name | Used in | Purpose |
|---|---|---|
| `NEXT_PUBLIC_ENV` | `baseApi.ts` | `production` switches to `NEXT_PUBLIC_BASE_URL` |
| `NEXT_PUBLIC_BASE_URL` | `baseApi.ts` | REST API base URL (production) |
| `NEXT_PUBLIC_DEV_BASE_URL` | `baseApi.ts`, `SignInForm.tsx` (social-login redirect), `useWebSocket.ts` (fallback) | REST API base URL (development) |
| `NEXT_PUBLIC_WS_URL` | `useWebSocket.ts` | WebSocket server URL |
| `NEXT_PUBLIC_PORT` | **no reference in `src/`** | documented as dev port; appears unused |

`NEXT_PUBLIC_*` values are bundled into the browser by design, so no secrets belong in them. Per `AGENTS.md`, `.env` stays tracked in git.

## 8. Deployment target
- Recommended in README: **Vercel** (set `NEXT_PUBLIC_ENV`, `NEXT_PUBLIC_BASE_URL`). Not verified by a deploy.
- Docker: README contains a Dockerfile snippet, but **no Dockerfile exists in the repo**, and the snippet copies `.next/standalone` while `next.config.ts` does not set `output: "standalone"`, so it would fail as written.
- No CI/CD (`.github/` absent), no `docker-compose*.yml`.
- Target for a real project: **needs owner** (PDF Step 12).

## 9. Drift / open questions
1. **API source** — the API is not in this repo (no server code, Prisma schema, Firebase, Docker or WebSocket server). Provide its docs (or repo) so §4-§5 can be made authoritative.
2. `src/proxy.ts` does not guard routes although README §3 says it does.
3. README says dev uses Turbopack; `package.json` script is `next dev --webpack`. README badge says Next 16.1.6; `package.json` says ^16.0.10.
4. README env example and `SignInForm.tsx:24` / `useWebSocket.ts:11` embed a hard-coded hosted demo host as fallback (README says the fallback is `localhost:5000`; `baseApi.ts` does use localhost).
5. WebSocket hook + `WebSocketProvider` are never mounted; Messages uses REST (demo data only behind the opt-in preview).
6. Two sidebars/header sets exist: used `components/shared/{app-sidebar,nav-main,nav-user}.tsx` + `components/shared/AppHeader.tsx`; unused `components/dashboardLayout/{AppSidebar,NavMain,NavUser,TeamSwitch}.tsx` (the unused one is role-aware).
7. Two auth-slice files: `redux/features/authSlice.ts` re-exports `redux/features/auth/authSlice.ts`.
8. Facebook login redirects to `/auth/facebook` but no Facebook callback page exists (only `/auth/google/callback`). Does the API redirect Facebook back to that Google callback URL?
9. Reset-password flow calls `verify-otp` then `reset-password` with only `{email, password}`; does the API tie the reset to the verified OTP? (security question for the API).
10. Which roles really exist? Types list five; code handles only ADMIN and USER; the User directory tabs filter by `role=CREATOR` / `role=CLIENT`.
11. My subscriptions: how is a subscription paid for? `POST /usersubscriptions/:id` needs a `paymentId`, and `POST /payments/create-intent` is unconfirmed; Subscribe stays a preview until the owner picks the payment flow.
12. Support: `POST /users/support/message` has no subject/category fields; the screen prefixes them to `message` (inferred). Confirm or extend the API.
