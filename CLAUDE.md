# CLAUDE.md

## Project summary
NextStarter: a reusable **frontend** starter (Next.js 16 App Router, TypeScript, Redux Toolkit + RTK Query, Tailwind v4, shadcn/Radix, React Hook Form + Zod). It is cloned for each new project. It talks to an external REST API (`NEXT_PUBLIC_BASE_URL`); this repo is frontend-only. The frontend code is at the repo root (`src/`).

## Where each doc lives
| File | Purpose |
|---|---|
| `docs/PRD.md` | What to build, acceptance criteria ("Done when…") |
| `docs/User_journey.md` | Journey of every role |
| `docs/System_Design.md` | Theme, architecture, stack, DB, API, auth, env names, deployment |
| `docs/Screen_by_screen.md` | Every screen: purpose, roles, APIs, states, criteria |
| `docs/TASKS.md` | Ordered tasks and all progress |
| `docs/QA_issues.md` | QA issues log |
| `docs/WORKFLOW_STATUS.md` | PDF deliverables tracker |
| `RULEBOOK.md`, `GUIDELINE.md` | Global rules and conventions (includes the mandatory `.env` and security rules) |
| `src/RULEBOOK.md`, `src/GUIDELINE.md` | Frontend-specific rules and conventions |
| `New_Project_Workflow.pdf` | The process this repo follows |

Read order for a task: CLAUDE.md, then `docs/TASKS.md`, then the docs that task references, then the RULEBOOK and GUIDELINE of that task's folder.

## Commands
Frontend (repo root):
- Install: `npm install`
- Run (dev): `npm run dev` (`next dev --webpack`, http://localhost:3000)
- Build / start: `npm run build` / `npm run start`
- Type-check: `npx tsc --noEmit`
- Lint: `npm run lint` (currently failing, see `docs/QA_issues.md` QA-07)
- Test: no test runner is configured yet.
- Env: copy `.env.example` to `.env` (variable names in `docs/System_Design.md` section 7).

## Working loop
Progress lives in docs/TASKS.md. Always read it first.

For each task:
1. Take the first unchecked task (or the one named).
2. Read the docs it references and its folder's RULEBOOK/GUIDELINE.
3. Implement it. Do not skip, reorder or merge tasks.
4. Verify every "Done when" item.
5. Tick it in TASKS.md, commit as "<ID>: <short title>",

     give a two-line summary.

Commands:

- "Next task"     -> do one task, then stop.

- "Do T05 to T09" -> do that range in order, then stop.

- "Run phase N" -> do every task in phase N, then stop.

- "Run all tasks" -> continue until done or a stop condition.

- "QA find"       -> walk every role journey and screen, log issues

                  in docs/QA_issues.md (ID, flow, steps, expected
                  vs actual, severity). Do not fix anything.

- "QA fix"        -> fix open issues by severity, re-test each,
                  mark closed. Stop at the end of the list.

Stop and ask me when:
- a task fails its "Done when" check,
- a doc is unclear or contradicts the code (propose the doc change first),
- you need a decision,
- a phase is finished.

## Rules to read before editing
- Root `RULEBOOK.md` + `GUIDELINE.md` for every change; `src/RULEBOOK.md` + `src/GUIDELINE.md` before any frontend edit (feature-entry layout, RTK Query cache, loading/empty/error states, demo previews).
- There is no backend in this repo, so there is no `backend/RULEBOOK.md`.

## Git safety (full rules: `RULEBOOK.md` sections 10-11, commands: `GUIDELINE.md`)
- **Pull:** never run a plain `git pull`. Preflight, fetch only, check the hosting side, scan the local tree and the fetched tip without running them, drop malware and any unasked `.env` change, merge only when both scans are clean, then report.
- **Commit and push:** never run a plain push. Preflight, fetch and scan both sides, clean the remote first, commit as `<ID>: <short title>`, normal push only (no force-push unless the owner says "force push"), confirm the remote tip equals `HEAD`, then report.
