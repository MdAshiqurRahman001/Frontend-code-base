# Workflow Status (New_Project_Workflow.pdf: Deliverables tracker)

> Last synced: 2026-12-18 at HEAD `21a867f` (code; the docs sync is the next commit, "T50"). Previous: 2026-12-01 (baseline). This repo is the **starter**, not a client project, so Steps 1 and 4 have no client yet.
> Legend: ✅ done · 🟡 in progress / partial · ⬜ not started · 👤 needs owner (only a human can do it)

| # | PDF deliverable | State | Evidence / what is missing |
|---|---|---|---|
| 1 | Requirements collected and validated | 👤 ⬜ | Client chat/documents collection is a human step. Nothing collected for the starter. |
| 2 | `docs/PRD.md` read by a human | 🟡 👤 | `docs/PRD.md` generated from code (baseline). **Not read by a human yet.** |
| 3 | `docs/User_journey.md` every role covered | 🟡 | Written for Visitor, USER, ADMIN. MANAGER/CREATOR/CLIENT have no defined behaviour (listed as open). Match with PRD checked by the Sync Agent only. |
| 4 | Client approved PRD + User Journey | 👤 ⬜ | No client meeting/approval. |
| 5 | `docs/System_Design.md` theme, architecture, DB, API | 🟡 👤 | Written. Theme/architecture **not decided by owner**. DB schema **not applicable** (frontend-only repo, no database); API contract inferred from the frontend. |
| 6 | `docs/Screen_by_screen.md` | ✅ (baseline) | 21 pages + 4 shared components; every journey step maps to a screen (coverage table inside). Re-checked against the PDF fields (purpose, roles, content, actions, APIs, states, acceptance) on 2026-12-01: gaps filled; shared components C01-C04 only list content/APIs. |
| 7 | Root RULEBOOK, GUIDELINE, CLAUDE.md, AGENTS.md | ✅ | 2026-12-18: safe pull + safe commit-and-push rules added (`RULEBOOK.md` §10-11, commands in `GUIDELINE.md`, summary in `CLAUDE.md`); `AGENTS.md` now has "Read first: follow `CLAUDE.md`" plus its original rules. No backend, so no `backend/RULEBOOK.md`. |
| 8 | Folder RULEBOOK + GUIDELINE (frontend) | ✅ | 2026-12-18: frontend standard installed in `src/RULEBOOK.md` ("Structure", "Screen states") and `src/GUIDELINE.md` (server-data pattern); `.agents/rules/project-structure.md` aligned. Migration of all 22 screens + 3 layouts recorded in `docs/TASKS.md` (M01-M22, L01-L03). |
| 9 | `docs/TASKS.md` | ✅ (baseline) | Written; starter work ticked as "built" (not QA-passed); proposed polish tasks need owner approval. |
| 10 | Every task in TASKS.md ticked | 🟡 | Done 2026-12-18: T44, T48, T49, T50. Open: T16 (route guard), T42 (lint warnings), T43 (only Subscribe left: needs a payment decision), T45-T47 (proposed), T90, T91. |
| 11A | QA: issues found and logged | 🟡 | `docs/QA_issues.md` holds 17 **static** findings (QA-17 added 2026-12-18). **QA find was not run in a browser**; list not reviewed by a human. |
| 11B | QA: all issues fixed and closed | 🟡 | 2026-12-18: QA-03, 04, 06, 15, 17 Fixed (code re-test); QA-05, 07 partly fixed; 10 open; 0 closed (closing needs a browser re-test). |
| 12 | Project deployed and live | ⬜ | No deployment configuration in repo (Docker only as README text; no CI). |

## Summary
Steps 1-4 are mostly **needs owner** (human collection, read-through, client approval). Documents for Steps 2, 3, 5, 6, 9 and 11A exist as a **baseline reverse-engineered from code**. Steps 7 and 8 are complete (2026-12-18); 10, 11B and 12 are not.

## Baseline notes (important)
- This repo is frontend-only (the app is at the repo root). The REST API is external; API facts in the docs are inferred from `src/redux/api/*.ts` and `src/types/index.ts` and are not authoritative.

## Owner decisions
- 2026-12-18: owner pasted "Prompt 2: Maintenance", authorizing the frontend-standard migration (structure moves, server-data states, T43/T44 wiring) and the safe pull / commit-and-push rules. This also answers PRD open questions 4 and 5.
