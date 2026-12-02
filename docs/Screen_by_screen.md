# Screen by Screen (as built)

> Baseline reverse-engineered from code on 2026-12-01. Journey references (J-…) are in `docs/User_journey.md`; API paths are in `docs/System_Design.md` §5; feature IDs (F…) in `docs/PRD.md`.
> **Roles column:** "Any" means the code does not restrict the route (no guard exists; QA-01/QA-02). "intended" roles are guesses marked as open questions.
> **States:** only states found in the code are listed. "No loading/error state" means the screen shows demo data or nothing special while loading or failing.
> Folder pattern for every page: `src/app/<route>/page.tsx` → `src/components/module/<Domain>/<Feature>/index.tsx` (sub-components in the same folder).

## Layouts / shared components
| ID | Component | Where | Notes |
|---|---|---|---|
| C01 | Dashboard sidebar | `components/shared/app-sidebar.tsx`, `nav-main.tsx` | Groups: CORE PLATFORM (Overview, User Directory, Projects, Packages), COMMERCE & BILLING (Payments, Payouts Review, Subscriptions), COMMUNICATIONS (Direct Messages, Notifications), SETTINGS & HELP (Profile Settings, Support & FAQ). Badges "NEW", "3", "2", "4" are hard-coded [demo]. Not role-filtered. No links to `/dashboard/admin*`. |
| C02 | Dashboard header | `components/dashboardLayout/AppHeader.tsx`, `components/dashboard/NotificationBell.tsx` | Sidebar trigger, route title/breadcrumb, quick-search dialog (5 pages), quick-create menu (Projects, Packages, Users), notification bell (unread poll 30 s), user menu (Profile, Subscriptions, Support, Sign out). APIs: `GET /notifications/unread-noti`, `GET /notifications/get-noti`, `PATCH /notifications/read-noti`, `DELETE /notifications/delete-noti/:id`, `POST /auth/logout`. |
| C03 | Public Navbar + Footer | `components/common/Navbar/Navbar.tsx`, `Footer/Footer.tsx` | Anchors to landing sections; links to `/auth/signin`, `/dashboard`, `/auth/signup`, `/dashboard/admin/users`. Footer social links point to generic `github.com` / `twitter.com`. |
| C04 | Auth layout | `app/(authLayout)/auth/layout.tsx` | Left branding panel (hidden below `lg`) + right form panel; brand text "AppPlatform". |

---
## Public / auth screens

### S01 Landing `/`
- **Purpose:** introduce the starter (F1) **[demo]**. **Roles:** Any. **Module:** `module/Home` → `components/home/{HeroSection,TechStackSection,FeaturesSection,QuickstartSection,CtaBanner}.tsx`.
- **Actions:** Navbar anchors, Sign in, Dashboard. **APIs:** none. **States:** static.
- **Acceptance:** all five sections render; links resolve (J-V1).

### S02 Sign up `/auth/signup`
- **Purpose:** create a USER account (F2). **Roles:** Visitor. **Module:** `module/Auth/SignUp` → `components/auth/SignUpForm.tsx`.
- **Content:** full name (required), email (required, format), phone (optional), password (required, ≥6, show/hide), confirm (must match), link to sign in.
- **APIs:** `POST /users` (`role:"USER"`). **States:** submitting ("Creating account…", button disabled); field errors; error toast with API message.
- **Acceptance:** success → `/auth/verify-otp?email=<encoded>` (J-V2).

### S03 Verify OTP `/auth/verify-otp?email=`
- **Purpose:** confirm email (F3). **Roles:** Visitor (just registered or unverified). **Module:** `module/Auth/VerifyOtp` → `components/auth/OtpInput.tsx`.
- **Content:** 4 digit boxes (auto-advance, paste), 5:00 countdown, Verify, Resend OTP.
- **APIs:** `POST /auth/verify-otp`, `POST /auth/resend-otp`. **States:** verifying/resending spinners; "Code expired" text; error toast.
- **Acceptance:** Verify disabled until 4 digits; success stores token and opens `/dashboard`; Resend disabled while timer > 0. Missing `email` query param is not handled (resend does nothing).

### S04 Sign in `/auth/signin`
- **Purpose:** authenticate (F4, F5). **Roles:** Visitor. **Module:** `module/Auth/SignIn` → `components/auth/SignInForm.tsx`.
- **Content:** Google and Facebook buttons, email, password (≥6, show/hide), "Keep me signed in", "Forgot password?", "Create one".
- **APIs:** `POST /auth/login`; browser redirects to `<API>/auth/google?role=USER` and `<API>/auth/facebook`.
- **States:** "Signing in…"; error toast; unverified → warning toast + OTP page.
- **Acceptance:** see J-V3. Uses `?redirect=` as given (not validated; QA-12).

### S05 Forgot password `/auth/forgot-password`
- **Purpose:** request a reset OTP (F6). **Roles:** Visitor. **Module:** `module/Auth/ForgotPassword` → `components/auth/ForgotPasswordForm.tsx`.
- **APIs:** `POST /auth/forgot-password`. **States:** loading; error toast. **Acceptance:** success → `/auth/reset-password?email=`.

### S06 Reset password `/auth/reset-password?email=`
- **Purpose:** set a new password with OTP (F6). **Roles:** Visitor. **Module:** `module/Auth/ResetPassword` → `components/auth/ResetPasswordForm.tsx`.
- **Content:** OTP (exactly 4 digits), new password (≥6), confirm (match), back link.
- **APIs:** `POST /auth/verify-otp` then `POST /auth/reset-password`. **States:** loading; error toast.
- **Acceptance:** success → toast + `/auth/signin`.

### S07 Google callback `/auth/google/callback?token=`
- **Purpose:** finish social login (F5). **Roles:** Visitor arriving from the provider. **Module:** `module/Auth/GoogleCallback`.
- **Actions (automatic):** read `token`, decode JWT payload, set cookie + Redux, redirect. **APIs:** none. **States:** error toast + redirect to sign-in when token missing/invalid.
- **Acceptance:** ADMIN → `/dashboard/admin`, others → `/dashboard`.

### S08 Not found
- **Purpose:** 404 (`app/not-found.tsx` → `components/Others/PageNotFound`). **Roles:** Any. **Content:** "page not found" heading and text. **Actions:** not checked at sub-component level. **APIs:** none. **States:** static (no loading/empty/error).
- **Acceptance:** an unknown URL renders this page instead of a Next.js default error.

---
## Dashboard screens (all under shell C01 + C02)

### S09 Overview `/dashboard`
- **Purpose:** summary (F9) **[mixed]**. **Roles:** Any (intended: ?). **Module:** `module/Dashboard/DashbordOverview` (`WelcomeBanner, QuickAccessModules, MetricCards, RevenueChart, UserActivity, PendingPayouts`).
- **Actions:** quick-access links; "Refresh Queue" (toast only).
- **APIs:** `GET /auth/profile`, `/analytics/overview`, `/analytics/revenue`, `/analytics/feed`, `/payouts`.
- **States:** no loading/error state; hard-coded demo values whenever data is missing (also inside individual metric values, e.g. `|| "$124,580"`).
- **Acceptance:** with API data, cards/chart/feed/payouts show it; first 3 payouts only.

### S10 Admin overview `/dashboard/admin`
- **Purpose:** admin counts and shortcuts (F11) **[real]**. **Roles:** ADMIN (intended; not enforced). **Module:** `module/Admin/Overview` (`AdminHeaderBanner, AdminStatsGrid, RecentUsersList, QuickActions`).
- **APIs:** `GET /users` (3 variants), `/usersubscriptions?status=ACTIVE`, `/notifications/all-noti`.
- **States:** recent-users loading and "No users yet"; counts default to 0.
- **Acceptance:** counts = `meta.total`; 5 newest users; four quick-action links (one carries an ignored `isApproved=false` param).

### S11 User directory `/dashboard/admin/users`
- **Purpose:** manage users (F10) **[demo]**. **Roles:** ADMIN (intended). **Module:** `module/Admin/Users` (`UsersHeader, UserStatsCards, UserTableFilters, UserTableColumns, UserProfileModal`) with `NRTable`.
- **Content:** stats cards, tabs All/Creators/Clients, search (name/email), table (User/Creator, Role, Account Status, Member Since, Total Volume, Actions), profile modal.
- **Actions:** open profile, toggle Active/Suspended, delete (local only). **APIs:** none.
- **States:** table empty message from `NRTable` default; no loading/error.
- **Acceptance (today):** filter + search work on `DEMO_USERS`; changes vanish on reload.

### S12 Admin subscriptions `/dashboard/admin/subscriptions`
- **Purpose:** manage plans and view subscriptions (F12) **[real]**. **Roles:** ADMIN (intended). **Module:** `module/Admin/Subscriptions` (`SubscriptionHeader, SubscriptionTabs, OffersTable, UserSubscriptionsTable, OfferFormModal`).
- **APIs:** `GET/POST /subscriptionoffers`, `PUT/DELETE /subscriptionoffers/:id`, `GET /usersubscriptions?limit=50`.
- **States:** loading, empty ("No plans created yet", "No user subscriptions yet"), error toast on save/delete; delete uses browser `confirm()`.
- **Acceptance:** form validates required name/type/price≥0/duration≥1; facilities split by commas; list refetches after changes.

### S13 Admin notifications `/dashboard/admin/notifications`
- **Purpose:** send and review notifications (F13) **[real]**. **Roles:** ADMIN (intended). **Module:** `module/Admin/Notifications` (`NotificationsHeader, NotificationTabs, SendNotificationPanel, NotificationHistoryList`).
- **APIs:** `GET /notifications/all-noti` (15/page), `GET /users?limit=100`, `POST /notifications/send-noti`, `/send-group-noti`, `DELETE /notifications/delete-noti/:id`.
- **States:** history loading and "No notifications sent yet"; success/error toasts.
- **Acceptance:** send individual and group work; history paginates; user picker limited to the first 100 users.

### S14 Projects `/dashboard/projects`
- **Purpose:** project progress (F16) **[mixed]**. **Roles:** Any (no guard; intended roles are an open question). **Module:** `module/Dashboard/ProjectOverview` (`ProjectHeader, ProjectSwitcher, ProjectSummaryCards, Timeline, Deliverables, Cancellation, ProjectList, ProjectDetails, Participants, Metrics, Objectives`; the last five are not rendered by `index.tsx`).
- **Actions:** switch project, change milestone status, initiate cancellation. **APIs:** `GET /projects`, `PUT /projects/:id/milestones/:mid`, `POST /projects/:id/cancel`, `GET /auth/profile` (via `ProjectHeader`).
- **States:** demo fallback; list table "No projects available"; API failures ignored.
- **Acceptance (today):** status/cancel change local state immediately.

### S15 Packages `/dashboard/packages`
- **Purpose:** pricing packages (F17) **[mixed]**. **Roles:** Any (no guard; intended roles are an open question). **Module:** `module/Dashboard/Packages` (`PackagesHeader, PackagesGrid, CreatePackageModal, PackageDetailsModal`).
- **Actions:** create (name ≥2 chars, price ≥1, monthly/yearly, features comma-separated ≥3 chars), view details, delete. **APIs:** `GET/POST /packages`, `DELETE /packages/:id`.
- **States:** demo fallback; API failures ignored; no edit (`updatePackage` unused).
- **Acceptance (today):** an invalid create form shows the Zod messages and does not submit; a valid one adds a card, closes the modal and calls `POST /packages`; delete removes the card and calls `DELETE /packages/:id`; clicking a card opens the details modal.

### S16 Payments `/dashboard/payments`
- **Purpose:** transaction list (F18) **[mixed]**. **Roles:** Any (no guard; intended roles are an open question). **Module:** `module/Dashboard/Payments` (`PaymentsHeader, PaymentMetricsCards, PaymentsTable, PaymentReceiptModal`).
- **Content:** metric cards (static), table (Transaction ID, Customer, Description/Plan, Amount, Payment Method, Status, Actions), receipt modal. **APIs:** `GET /payments/transactions`. **States:** demo fallback; no loading/error state. **Actions:** open a row's receipt modal.
- **Acceptance (today):** the table lists API transactions when an array is returned (else demo rows); the action opens the receipt modal for that row; metric cards never change.

### S17 Payouts `/dashboard/payouts`
- **Purpose:** review creator payout requests (F19) **[mixed]**. **Roles:** Any (no guard; intended: admin; open question). **Module:** `module/Dashboard/Payouts` (`PayoutsHeader, PayoutMetricsCards, PayoutsTable, PayoutReviewModal`).
- **Content:** static metric cards; table (Creator, Requested Amount, Bank Details, Date Requested, Status, Action). **Actions:** approve / reject. **APIs:** `GET /payouts`, `POST /payouts/:id/approve`, `/reject` (`reason:"Administrative review"`).
- **States:** demo fallback; status updated locally before the API answers; failures ignored.
- **Acceptance (today):** opening a row shows the review modal; Approve sets status "Approved" and calls `POST /payouts/:id/approve`; Reject sets "Rejected" and calls `POST /payouts/:id/reject`; the modal closes after either.

### S18 My subscriptions `/dashboard/subscriptions`
- **Purpose:** choose a plan (F20) **[demo]**. **Roles:** Any (intended: USER; open question). **Module:** `module/Dashboard/Subscriptions` (`SubscriptionsHeader, SubscriptionPlanCards, SubscriptionGuaranteeFooter`).
- **Actions:** Subscribe. **APIs:** none (uses `DEMO_PACKAGES`). **States:** none (static demo; no loading/empty/error). **Acceptance (today):** toast + local active plan.

### S19 Messages `/dashboard/messages`
- **Purpose:** direct messages (F15) **[mixed]**. **Roles:** Any (intended: signed-in users; open question). **Module:** `module/Dashboard/Messages` (`MessagesHeader, ChatSidebar, ChatActiveHeader, ChatMessageList, ChatMessageInput`).
- **APIs:** `GET /chat/conversations`, `POST /chat/messages/send`. WebSocket **not used**. **States:** demo fallback; fake auto-reply when send fails; no unread/online data from the server.
- **Acceptance (today):** choosing a contact shows that thread; sending a non-empty message appends it immediately and calls `POST /chat/messages/send`; an empty message is ignored.

### S20 My notifications `/dashboard/notifications`
- **Purpose:** inbox (F14) **[mixed]**. **Roles:** Any (intended: signed-in users; open question). **Module:** `module/Dashboard/Notifications` (`NotificationsHeader, NotificationCategoryTabs, NotificationCardList`).
- **Actions:** mark all read, clear all (local), toggle read (local), delete. **APIs:** `GET /notifications/get-noti`, `PATCH /notifications/read-noti`, `DELETE /notifications/delete-noti/:id`.
- **States:** empty state "No notifications found…"; demo fallback; failures ignored.
- **Acceptance (today):** a category tab filters the list; "mark all read" marks every item read and calls `PATCH /notifications/read-noti`; delete removes the item and calls `DELETE /notifications/delete-noti/:id`; "clear all" and "toggle read" change local state only.

### S21 Profile `/dashboard/profile`
- **Purpose:** account settings (F21) **[mixed]**. **Roles:** Any (intended: signed-in users; open question). **Module:** `module/Dashboard/Profile` (`ProfileAvatarCard, ProfileTabs, ProfileDetailsForm, ChangePasswordForm`).
- **Content:** avatar + role, name/phone form, change-password form (current required; new + confirm validated by the form). **APIs:** `GET /auth/profile`, `PUT /users/profile`, `POST /users/upload-photo`, `PUT /auth/change-password`.
- **States:** upload spinner, update/changing flags; **password failure still shows success** (QA-04).
- **Acceptance (today):** saving name/phone updates the shown profile at once and calls `PUT /users/profile`; choosing a photo shows a local preview and uploads it; the password form requires the current password and calls `PUT /auth/change-password`. Intended behaviour on API failure (error shown) is **not met** today.

### S22 Support `/dashboard/support`
- **Purpose:** help (F22) **[demo]**. **Roles:** Any (intended: signed-in users; open question). **Module:** `module/Dashboard/Support` (`SupportHeader, SupportContactCards, FaqAccordion, SupportTicketForm`).
- **Actions:** contact cards (toast only: live chat, copy email, API docs), FAQ toggle, ticket submit (subject, category, message). **APIs:** none (`POST /users/support/message` exists but is not called). **States:** static; the ticket form is validated by `ticketSchema` (rules not reviewed); no loading/empty/error state.
- **Acceptance (today):** opening an FAQ closes the previously open one; a valid ticket submit shows a toast with a random number; contact cards only show toasts / copy the email.

---
## Coverage check
| Journey | Screens | Status |
|---|---|---|
| J-V1 | S01, S08, C03 | covered |
| J-V2 | S02, S03 | covered |
| J-V3 | S04, S07 | covered (Facebook return route unknown) |
| J-V4 | S05, S06 | covered |
| J-U1 | S09 | covered |
| J-U2 | C02, S20 | covered |
| J-U3 | S19 | covered |
| J-U4 | S21 | covered |
| J-U5 | S18 | covered |
| J-U6 | S22 | covered |
| J-U7 | S14, S15, S16, S17, S11 | covered |
| J-U8 | C02 | covered |
| J-A1 | S10 | covered |
| J-A2 | S12 | covered |
| J-A3 | S13 | covered |
| J-A4 | S11 | covered |
| J-A5 | S17, S16, S15, S14, S09 | covered |

APIs used by screens that are missing from `System_Design.md` §5: none found. APIs in §5 marked ⚪ are used by no screen.
