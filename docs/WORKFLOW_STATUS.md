# Workflow Status (New_Project_Workflow.pdf: Deliverables tracker)

> Last synced: 2026-12-01 (baseline). This repo is the **starter**, not a client project, so Steps 1 and 4 have no client yet.
> Legend: ✅ done · 🟡 in progress / partial · ⬜ not started · 👤 needs owner (only a human can do it)

| # | PDF deliverable | State | Evidence / what is missing |
|---|---|---|---|
| 1 | Requirements collected and validated | 👤 ⬜ | Client chat/documents collection is a human step. Nothing collected for the starter. |
| 2 | `docs/PRD.md` read by a human | 🟡 👤 | `docs/PRD.md` generated from code (baseline). **Not read by a human yet.** |
| 3 | `docs/User_journey.md` every role covered | 🟡 | Written for Visitor, USER, ADMIN. MANAGER/CREATOR/CLIENT have no defined behaviour (listed as open). Match with PRD checked by the Sync Agent only. |
| 4 | Client approved PRD + User Journey | 👤 ⬜ | No client meeting/approval. |
| 5 | `docs/System_Design.md` theme, architecture, DB, API | 🟡 👤 | Written. Theme/architecture **not decided by owner**. DB schema **absent** (no backend in repo); API contract inferred from the frontend. |
| 6 | `docs/Screen_by_screen.md` | ✅ (baseline) | 21 pages + 4 shared components; every journey step maps to a screen (coverage table inside). |
| 7 | Root RULEBOOK, GUIDELINE, CLAUDE.md, AGENTS.md | 🟡 | Created at the owner's request: `RULEBOOK.md`, `GUIDELINE.md`, `CLAUDE.md` (working loop copied from the PDF). **`AGENTS.md` still has the old repo rules**; the PDF's one-liner "Follow CLAUDE.md." was not applied (write was denied; its rules are already copied verbatim into `RULEBOOK.md`). Needs owner. |
| 8 | Folder RULEBOOK + GUIDELINE (frontend/backend/app) | 🟡 | `src/RULEBOOK.md` + `src/GUIDELINE.md` created for the frontend (the code lives in `src/`; no `frontend/` folder was created, to keep the structure). No backend/app folders exist, so none were made. `.agents/rules/*.md` unchanged. |
| 9 | `docs/TASKS.md` | ✅ (baseline) | Written; starter work ticked as "built" (not QA-passed); proposed polish tasks need owner approval. |
| 10 | Every task in TASKS.md ticked | ⬜ | Open: T16 (route guard), T42-T47 (proposed), T90, T91. |
| 11A | QA: issues found and logged | 🟡 | `docs/QA_issues.md` holds 16 **static** findings (tsc pass, ESLint 8 errors/4 warnings). **QA find was not run in a browser**; list not reviewed by a human. |
| 11B | QA: all issues fixed and closed | ⬜ | 16 open, 0 closed. |
| 12 | Project deployed and live | ⬜ | No deployment configuration in repo (Docker only as README text; no CI). |

## Summary
Steps 1-4 are mostly **needs owner** (human collection, read-through, client approval). Documents for Steps 2, 3, 5, 6, 9 and 11A exist as a **baseline reverse-engineered from code**. Steps 7, 8, 10, 11B, 12 are not complete.

## Baseline notes (important)
- The workflow brief for this agent assumed a monorepo (`backend/` with Prisma schema, routes and modules for Auth, User, Notification, Subscriptionoffer, Usersubscription, Websocket, Firebase and Docker, plus `frontend/`). **This repo contains only the frontend, at the root.** Backend facts in the docs are inferred from `src/redux/api/*.ts` and `src/types/index.ts` and are not authoritative.
- `AGENTS.md` references `backend/.env` and `frontend/.env`; only the root `.env` exists.
- `New_Project_Workflow.pdf` is currently **untracked** in git (shown as `??`). It was not added or committed.
