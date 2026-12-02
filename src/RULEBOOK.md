# RULEBOOK: frontend (`src/`)

Only what is specific to the frontend. Global rules (docs as source of truth, structure, `.env`, security, Git, error handling) are in the root `RULEBOOK.md`. Theme and colours come from `docs/System_Design.md` section 1 (`src/app/globals.css`).

## Structure (from `.agents/rules/project-structure.md`)
- `src/app/**/page.tsx` MUST be 5-10 lines and only import and render the matching module from `@/components/module/<Domain>/<Feature>`. MUST NOT contain layout JSX, forms, state or API logic.
- All feature code (state, RTK Query hooks, mock data, UI logic) MUST live in `src/components/module/<Domain>/<Feature>/`; `index.tsx` is the orchestrator; split cards, tables, charts, modals into sibling files.
- Shared layout (sidebar, header, loaders, wrappers) MUST go in `src/components/shared/`; UI primitives in `src/components/ui/`; reusable form inputs in `src/components/form/`.
- New routes MUST use the existing route groups (`(commonLayout)`, `(authLayout)`, `(dashboardLayout)`) and be added to the sidebar/header navigation and to `docs/Screen_by_screen.md`.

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
