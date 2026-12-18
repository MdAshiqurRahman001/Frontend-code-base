# RULEBOOK: frontend (`src/`)

Only what is specific to the frontend. Global rules (docs as source of truth, structure, `.env`, security, Git, error handling) are in the root `RULEBOOK.md`. Theme and colours come from `docs/System_Design.md` section 1 (`src/app/globals.css`).

## Structure (frontend standard; applies to every existing and new screen)
- `src/app/**/page.tsx` MUST be a short route entry (5-10 lines) that only imports and renders one feature: `@/components/module/<Feature>` for a standalone screen (e.g. `module/Home`) or `@/components/module/<Domain>/<Feature>` for related screens (e.g. `module/Auth/SignIn`). MUST NOT contain layout JSX, forms, state or API logic. Layouts and route-level boundaries (`layout.tsx`, `not-found.tsx`) stay in `src/app`. Preserve existing URLs and layouts.
- The feature entry `index.tsx` composes the screen and wires its actions. Feature-specific UI, UI state, types (`types.ts`), helpers and optional hooks MUST live in that feature folder. Split substantial JSX into PascalCase sibling components that receive props. A screen-only component MUST NOT live in a shared folder (`components/auth`, `components/home` were moved into their features).
- Shared layout (sidebar, header, navbar, footer, loaders, query-state blocks) MUST go in `src/components/shared/`; UI primitives in `src/components/ui/`; shared form fields in `src/components/form/`; Zod form schemas in `src/schema/<name>.schema.ts`; shared helpers in `src/utils/`. Promote a feature component to shared code only when it has real reuse.
- New routes MUST use the existing route groups (`(commonLayout)`, `(authLayout)`, `(dashboardLayout)`) and be added to the sidebar/header navigation and to `docs/Screen_by_screen.md`. Add dashboard, admin, auth or sidebar UI only when the project requires it.

## Screen states (frontend standard)
- A screen that needs server data MUST read it from the RTK Query cache (the query hook's `data`), not copy it into `useState` with an effect. Filters, tabs, dialogs and form inputs stay in local state.
- Every API screen MUST cover: loading (`QueryLoading`), empty (`QueryEmpty`) and fetch error with a Retry button (`QueryError` calling `refetch`), all from `src/components/shared/QueryState.tsx`. A finished API screen renders the server result and never mixes demo values into it.
- Writes MUST await `.unwrap()`; show success only after the API answered, show the API error message on failure, and let tag invalidation refresh the list. MUST NOT change shown data before the API answers.
- Screens whose backend contract is unavailable or unconfirmed MAY offer a **demo preview** with local fixtures from `src/constants/demoData.tsx`, only behind the error state's "Show demo preview" button and under `DemoPreviewBanner`. Actions in a preview change local state only and say "Demo preview: not saved". Label such screens in `docs/Screen_by_screen.md`.

## Data and state
- MUST add endpoints by injecting into `baseApi` (`src/redux/api/<domain>Api.ts`) with the existing cache tags. MUST NOT create a second `createApi` or call `fetch` directly for API routes.
- MUST add shared types to `src/types/index.ts`. MUST update `docs/System_Design.md` section 5 when an endpoint is added or changed.
- Redux holds only `auth` (persisted) and the RTK Query cache. MUST NOT put server data in the persisted slice.
- MUST read the base URL only from env via `baseApi.ts` (names in `docs/System_Design.md` section 7). MUST NOT hard-code API hosts.
- Mock data lives only in `src/constants/demoData.tsx` and MUST be tagged demo in the docs.

## Auth
- MUST NOT store passwords or secrets anywhere. Token handling goes through `authSlice`, `baseApi.ts` and the existing cookie helpers only.
- New protected screens MUST state their allowed roles in `docs/Screen_by_screen.md`.

## UI
- MUST use the theme tokens (`bg-primary`, `text-foreground`, etc.) for new styling instead of new hard-coded colours.
- MUST use the shared form system (`NRForm`, `NRInput`, `NRSelect`, ...) with Zod for new forms and `NRTable` for new tables.
- MUST keep client components marked `"use client"` only where hooks/state are used.
- MUST NOT add new dependencies without owner approval; record them in `docs/System_Design.md` section 3.

## Testing and checks
- Before ticking a task: `npx tsc --noEmit` MUST pass and new/changed files MUST not add ESLint errors. No test runner exists yet; verify each "Done when" manually or add a test only if a task says so.
- MUST NOT add or edit `.vscode` tasks (root `RULEBOOK.md` section 4).
