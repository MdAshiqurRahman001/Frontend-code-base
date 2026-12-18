# Screen by Screen (as built)

> Baseline reverse-engineered from code on 2026-12-01. Journey references (J-…) are in `docs/User_journey.md`; API paths are in `docs/System_Design.md` §5; feature IDs (F…) in `docs/PRD.md`.
> **Roles column:** "Any" means the code does not restrict the route (no guard exists; QA-01/QA-02). "intended" roles are guesses marked as open questions.
> **States:** only states found in the code are listed. Since 2026-12-18 every API screen uses `components/shared/QueryState.tsx` (loading, empty, error + Retry). **[preview]** = the error state also offers "Show demo preview" (fixtures from `constants/demoData.tsx`, amber "Demo preview" banner, actions change local state only and say "not saved"); offered only where the API contract is unconfirmed (System_Design §5). States were checked by code trace, `tsc` and `next build`, **not in a browser**.
> Folder pattern for every page: `src/app/<route>/page.tsx` → `src/components/module/<Domain>/<Feature>/index.tsx` (sub-components in the same folder).

## Layouts / shared components
| ID | Component | Where | Notes |
|---|---|---|---|
| C01 | Dashboard sidebar | `components/shared/app-sidebar.tsx`, `nav-main.tsx` | Groups: CORE PLATFORM (Overview, User Directory, Projects, Packages), COMMERCE & BILLING (Payments, Payouts Review, Subscriptions), COMMUNICATIONS (Direct Messages, Notifications), SETTINGS & HELP (Profile Settings, Support & FAQ). Badges "NEW", "3", "2", "4" are hard-coded [demo]. Not role-filtered. No links to `/dashboard/admin*`. |
| C02 | Dashboard header | `components/shared/AppHeader.tsx`, `components/shared/NotificationBell.tsx` | Sidebar trigger, route title/breadcrumb, quick-search dialog (5 pages), quick-create menu (Projects, Packages, Users), notification bell (unread poll 30 s; list loading / empty / error + Retry; delete failures show the API error), user menu (Profile, Subscriptions, Support, Sign out). APIs: `GET /notifications/unread-noti`, `GET /notifications/get-noti`, `PATCH /notifications/read-noti`, `DELETE /notifications/delete-noti/:id`, `POST /auth/logout`. |
| C03 | Public Navbar + Footer | `components/shared/Navbar.tsx`, `components/shared/Footer.tsx` | Anchors to landing sections; links to `/auth/signin`, `/dashboard`, `/auth/signup`, `/dashboard/admin/users`. Footer social links point to generic `github.com` / `twitter.com`. |
| C04 | Auth layout | `app/(authLayout)/auth/layout.tsx` | Left branding panel (hidden below `lg`) + right form panel; brand text "AppPlatform". |

---
## Public / auth screens

### S01 Landing `/`
- **Purpose:** introduce the starter (F1) **[demo]**. **Roles:** Any. **Module:** `module/Home/{HeroSection,TechStackSection,FeaturesSection,QuickstartSection,CtaBanner}.tsx`.
- **Actions:** Navbar anchors, Sign in, Dashboard. **APIs:** none. **States:** static.
- **Acceptance:** all five sections render; links resolve (J-V1).

### S02 Sign up `/auth/signup`
- **Purpose:** create a USER account (F2). **Roles:** Visitor. **Module:** `module/Auth/SignUp/SignUpForm.tsx`.
- **Content:** full name (required), email (required, format), phone (optional), password (required, ≥6, show/hide), confirm (must match), link to sign in.
- **APIs:** `POST /users` (`role:"USER"`). **States:** submitting ("Creating account…", button disabled); field errors; error toast with API message.
- **Acceptance:** success → `/auth/verify-otp?email=<encoded>` (J-V2).

### S03 Verify OTP `/auth/verify-otp?email=`
- **Purpose:** confirm email (F3). **Roles:** Visitor (just registered or unverified). **Module:** `module/Auth/VerifyOtp/OtpInput.tsx`.
- **Content:** 4 digit boxes (auto-advance, paste), 5:00 countdown, Verify, Resend OTP.
- **APIs:** `POST /auth/verify-otp`, `POST /auth/resend-otp`. **States:** verifying/resending spinners; "Code expired" text; error toast.
- **Acceptance:** Verify disabled until 4 digits; success stores token and opens `/dashboard`; Resend disabled while timer > 0. Missing `email` query param is not handled (resend does nothing).

### S04 Sign in `/auth/signin`
- **Purpose:** authenticate (F4, F5). **Roles:** Visitor. **Module:** `module/Auth/SignIn/SignInForm.tsx`.
- **Content:** Google and Facebook buttons, email, password (≥6, show/hide), "Keep me signed in", "Forgot password?", "Create one".
- **APIs:** `POST /auth/login`; browser redirects to `<API>/auth/google?role=USER` and `<API>/auth/facebook`.
- **States:** "Signing in…"; error toast; unverified → warning toast + OTP page.
- **Acceptance:** see J-V3. Uses `?redirect=` as given (not validated; QA-12).

### S05 Forgot password `/auth/forgot-password`
- **Purpose:** request a reset OTP (F6). **Roles:** Visitor. **Module:** `module/Auth/ForgotPassword/ForgotPasswordForm.tsx`.
- **APIs:** `POST /auth/forgot-password`. **States:** loading; error toast. **Acceptance:** success → `/auth/reset-password?email=`.

### S06 Reset password `/auth/reset-password?email=`
- **Purpose:** set a new password with OTP (F6). **Roles:** Visitor. **Module:** `module/Auth/ResetPassword/ResetPasswordForm.tsx`.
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
- **Purpose:** summary (F9) **[mixed, preview]**. **Roles:** Any (intended: ?). **Module:** `module/Dashboard/DashbordOverview` (`WelcomeBanner, QuickAccessModules, MetricCards, RevenueChart, UserActivity, PendingPayouts`).
- **Actions:** quick-access links; "Refresh Queue" refetches `GET /payouts`.
- **APIs:** `GET /auth/profile`, `/analytics/overview`, `/analytics/revenue`, `/analytics/feed`, `/payouts`.
- **States:** each of the four sections (metrics, revenue, activity, payouts) has its own loading, error + Retry and empty state ("No revenue data yet.", "No recent activity.", "No payout requests waiting."); a missing metric shows "—". Demo preview fixtures: `DEMO_OVERVIEW_METRICS`, `DEMO_REVENUE_SERIES`, `DEMO_ACTIVITY_FEED`, `DEMO_PAYOUTS`.
- **Acceptance:** with API data, cards/chart/feed/payouts show only server values (first 3 payouts); a failed section shows its error and Retry and never substitutes demo numbers unless the user picks "Show demo preview".

### S10 Admin overview `/dashboard/admin`
- **Purpose:** admin counts and shortcuts (F11) **[real]**. **Roles:** ADMIN (intended; not enforced). **Module:** `module/Admin/Overview` (`AdminHeaderBanner, AdminStatsGrid, StatCard, RecentUsersList, QuickActions`).
- **APIs:** `GET /users` (3 variants), `/usersubscriptions?status=ACTIVE`, `/notifications/all-noti`.
- **States:** recent-users loading and "No users yet"; if any count query fails, the stats grid is replaced by an error + Retry (no misleading zeros); recent users have their own error + Retry.
- **Acceptance:** counts = `meta.total`; 5 newest users; four quick-action links ("Pending approvals" opens S11 filtered by `isApproved=false`).

### S11 User directory `/dashboard/admin/users`
- **Purpose:** manage users (F10) **[real]**. **Roles:** ADMIN (intended). **Module:** `module/Admin/Users` (`UsersHeader, UserStatsCards, UserTableFilters, UserTableColumns, UserProfileModal, types.ts`) with `NRTable` + `common/Pagination`.
- **Content:** stats cards (API totals: all, `role=CREATOR`, `role=CLIENT`), tabs All/Creators/Clients (server `role` filter), search (server `searchTerm`, 400 ms debounce), table (User/Creator, Role, Account Status, Member Since, Total Volume "—" (not in the API), Actions), 10 per page, profile modal.
- **Actions:** open profile; block/unblock (`PUT /users/toggle-block/:id`); delete after a browser confirm (`DELETE /users/delete/:id`). Approve/reject endpoints exist but the screen has no button for them (not requested).
- **APIs:** `GET /users`, `PUT /users/toggle-block/:id`, `DELETE /users/delete/:id`.
- **States:** loading, error + Retry, empty ("No users yet." / "No users match your search."), `?isApproved=false` banner with "Show all users".
- **Acceptance:** list, filters and pagination come from the API; block and delete show the API result as a toast and the list refetches; a failure shows the API error and changes nothing.

### S12 Admin subscriptions `/dashboard/admin/subscriptions`
- **Purpose:** manage plans and view subscriptions (F12) **[real]**. **Roles:** ADMIN (intended). **Module:** `module/Admin/Subscriptions` (`SubscriptionHeader, SubscriptionTabs, OffersTable, UserSubscriptionsTable, OfferFormModal`).
- **APIs:** `GET/POST /subscriptionoffers`, `PUT/DELETE /subscriptionoffers/:id`, `GET /usersubscriptions?limit=50`.
- **States:** loading, empty ("No plans created yet", "No user subscriptions yet"), error + Retry per tab, error toast (API message) on save/delete; delete uses browser `confirm()`.
- **Acceptance:** form validates required name/type/price≥0/duration≥1 (days); facilities split by commas; list refetches after changes.

### S13 Admin notifications `/dashboard/admin/notifications`
- **Purpose:** send and review notifications (F13) **[real]**. **Roles:** ADMIN (intended). **Module:** `module/Admin/Notifications` (`NotificationsHeader, NotificationTabs, SendNotificationPanel, NotificationHistoryList`).
- **APIs:** `GET /notifications/all-noti` (15/page), `GET /users?limit=100`, `POST /notifications/send-noti`, `/send-group-noti`, `DELETE /notifications/delete-noti/:id`.
- **States:** history loading, "No notifications sent yet" and error + Retry; user-picker load error + Retry on the send tab; success/error toasts.
- **Acceptance:** send individual and group work; history paginates; user picker limited to the first 100 users.

### S14 Projects `/dashboard/projects`
- **Purpose:** project progress (F16) **[mixed, preview]**. **Roles:** Any (no guard; intended roles are an open question). **Module:** `module/Dashboard/ProjectOverview` (`ProjectHeader, ProjectSwitcher, ProjectSummaryCards, Timeline, Deliverables, Cancellation`; `ProjectList, ProjectDetails, Participants, Metrics, Objectives` are not rendered).
- **Actions:** switch project, change milestone status, initiate cancellation. **APIs:** `GET /projects`, `PUT /projects/:id/milestones/:mid`, `POST /projects/:id/cancel`, `GET /auth/profile` (via `ProjectHeader`).
- **States:** loading, error + Retry, empty ("No projects yet."), demo preview (`DEMO_PROJECTS`).
- **Acceptance:** shows server projects; milestone and cancel changes show success only after the API answers and appear after the "Project" tag refetch; failures show the API error and change nothing.

### S15 Packages `/dashboard/packages`
- **Purpose:** pricing packages (F17) **[mixed, preview]**. **Roles:** Any (no guard; intended roles are an open question). **Module:** `module/Dashboard/Packages` (`PackagesHeader, PackagesGrid, CreatePackageModal, PackageDetailsModal`); schema `schema/package.schema.ts`.
- **Actions:** create (name ≥2 chars, price ≥1, monthly/yearly, features comma-separated ≥3 chars), view details, delete. **APIs:** `GET/POST /packages`, `DELETE /packages/:id`.
- **States:** loading, error + Retry, empty with "Create the first package", demo preview (`DEMO_PACKAGES`); no edit (`updatePackage` unused).
- **Acceptance:** an invalid create form shows the Zod messages and does not submit; a valid one calls `POST /packages`, then closes the modal and shows success; on failure the modal stays open with the typed values and shows the API error; delete calls `DELETE /packages/:id` and the grid refetches; clicking a card opens the details modal.

### S16 Payments `/dashboard/payments`
- **Purpose:** transaction list (F18) **[mixed, preview]**. **Roles:** Any (no guard; intended roles are an open question). **Module:** `module/Dashboard/Payments` (`PaymentsHeader, PaymentMetricsCards, PaymentsTable, PaymentReceiptModal`).
- **Content:** metric cards labelled "Sample figures (demo)" (static; no metrics endpoint), table (Transaction ID, Customer, Description/Plan, Amount, Payment Method, Status, Actions), receipt modal. **APIs:** `GET /payments/transactions`. **Actions:** open a row's receipt modal.
- **States:** loading, error + Retry, empty ("No transactions yet."), demo preview (`DEMO_TRANSACTIONS`).
- **Acceptance:** the table lists API transactions (array or `{meta, data}`); the action opens the receipt modal for that row.

### S17 Payouts `/dashboard/payouts`
- **Purpose:** review creator payout requests (F19) **[mixed, preview]**. **Roles:** Any (no guard; intended: admin; open question). **Module:** `module/Dashboard/Payouts` (`PayoutsHeader, PayoutMetricsCards, PayoutsTable, PayoutReviewModal`).
- **Content:** metric cards labelled "Sample figures (demo)"; table (Creator, Requested Amount, Bank Details, Date Requested, Status, Action). **Actions:** approve / reject. **APIs:** `GET /payouts`, `POST /payouts/:id/approve`, `/reject` (`reason:"Administrative review"`).
- **States:** loading, error + Retry, empty ("No payout requests yet."), demo preview (`DEMO_PAYOUTS`).
- **Acceptance:** opening a row shows the review modal; Approve/Reject call the API, close the modal and show success only after it answers; a failure keeps the modal open and shows the API error; the list refetches via the "Payout" tag.

### S18 My subscriptions `/dashboard/subscriptions`
- **Purpose:** choose a plan (F20) **[mixed]**. **Roles:** Any (intended: USER; open question). **Module:** `module/Dashboard/Subscriptions` (`SubscriptionsHeader, SubscriptionPlanCards, SubscriptionGuaranteeFooter, types.ts`).
- **Content:** plan cards from `GET /subscriptionoffers` (name, price, "every N days", facilities); the user's ACTIVE subscription from `GET /usersubscriptions/get/by/userId` is marked "Your Active Plan".
- **Actions:** Subscribe **[preview]**: shows "Checkout … is not set up yet. No payment was taken." (`POST /usersubscriptions/:id` needs a `paymentId`; PRD open question).
- **States:** loading, error + Retry, empty ("No subscription plans are available yet."); inline error + Retry when the current plan cannot be loaded.
- **Acceptance:** plans and the active plan come from the API; Subscribe never claims success.

### S19 Messages `/dashboard/messages`
- **Purpose:** direct messages (F15) **[mixed, preview]**. **Roles:** Any (intended: signed-in users; open question). **Module:** `module/Dashboard/Messages` (`MessagesHeader, ChatSidebar, ChatActiveHeader, ChatMessageList, ChatMessageInput`).
- **APIs:** `GET /chat/conversations`, `POST /chat/messages/send`. WebSocket **not used**. **States:** loading, error + Retry, empty ("No conversations yet."), demo preview (`DEMO_CHAT_CONTACTS`); no unread/online data from the server; the fake auto-reply was removed.
- **Acceptance:** choosing a contact shows that thread; sending a non-empty message calls `POST /chat/messages/send`, clears the input after success and the thread refetches via the "Chat" tag; on failure the text stays and the API error is shown; an empty message is ignored.

### S20 My notifications `/dashboard/notifications`
- **Purpose:** inbox (F14) **[real]**. **Roles:** Any (intended: signed-in users; open question). **Module:** `module/Dashboard/Notifications` (`NotificationsHeader, NotificationCategoryTabs, NotificationCardList, types.ts`).
- **Actions:** mark all read (API), delete (API), clear all and toggle read (**view only**: the API has no endpoint; the toast says so and a reload restores them). **APIs:** `GET /notifications/get-noti`, `PATCH /notifications/read-noti`, `DELETE /notifications/delete-noti/:id`.
- **States:** loading, error + Retry, empty "No notifications found…".
- **Acceptance:** a category tab filters the list; "mark all read" and delete show success only after the API answers and the list refetches; failures show the API error.

### S21 Profile `/dashboard/profile`
- **Purpose:** account settings (F21) **[real]**. **Roles:** Any (intended: signed-in users; open question). **Module:** `module/Dashboard/Profile` (`ProfileAvatarCard, ProfileTabs, ProfileDetailsForm, ChangePasswordForm`).
- **Content:** avatar + role, name/phone form, change-password form (current required; new + confirm validated by the form). **APIs:** `GET /auth/profile`, `PUT /users/profile`, `POST /users/upload-photo`, `PUT /auth/change-password`.
- **States:** loading (when no stored user), error + Retry (blocking when no stored user, inline notice otherwise), upload spinner, update/changing flags.
- **Acceptance:** saving name/phone, uploading a photo and changing the password update the shown profile and show success only after the API answers; any failure shows the API error and changes nothing.

### S22 Support `/dashboard/support`
- **Purpose:** help (F22) **[mixed]**. **Roles:** Any (intended: signed-in users; open question). **Module:** `module/Dashboard/Support` (`SupportHeader, SupportContactCards, FaqAccordion, SupportTicketForm`); schema `schema/supportTicket.schema.ts`.
- **Actions:** contact cards **[demo]** (toast only: live chat, copy email, API docs), FAQ toggle, ticket submit (subject, category, message) → `POST /users/support/message` with the signed-in user's name, email, phone and the message text `"[category] subject\n\nmessage"` (*inferred mapping*; the API has no subject/category fields).
- **States:** submit success/error toasts; the form keeps its values when sending fails.
- **Acceptance:** opening an FAQ closes the previously open one; a valid ticket is sent to the API and reports success only after it answers.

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
