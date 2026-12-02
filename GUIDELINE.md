# GUIDELINE (global: how-to conventions shared by all folders)

Created per New_Project_Workflow.pdf Step 7. Folder-specific how-tos live in `src/GUIDELINE.md`. Must/must-not rules are in `RULEBOOK.md`.

## Where things live
| Need | Place |
|---|---|
| What to build, acceptance criteria | `docs/PRD.md` |
| Who does what, step by step | `docs/User_journey.md` |
| Stack, schema, API, auth, env, deployment | `docs/System_Design.md` |
| What each screen shows and calls | `docs/Screen_by_screen.md` |
| Progress and next task | `docs/TASKS.md` |
| Bugs | `docs/QA_issues.md` |
| Workflow checklist | `docs/WORKFLOW_STATUS.md` |
| PDF process | `New_Project_Workflow.pdf` |

## Starting a task
1. Open `docs/TASKS.md`, take the first unchecked task (or the named one).
2. Read the docs the task lists, plus `RULEBOOK.md` and `GUIDELINE.md` here and in the task's folder.
3. Look at a comparable existing feature first and copy its structure.

## Changing a requirement
Update the doc first (PRD, then User_journey, then System_Design / Screen_by_screen as affected), add or adjust a task in `docs/TASKS.md`, then change the code.

## Writing a task
- Small enough to finish in one session. Fields: ID, folder, docs it depends on, "Done when". Order: foundation, auth, features (API hooks and types, then screen, then integration), polish, QA.

## Logging a bug
Add to `docs/QA_issues.md`: ID, Severity, Status, Flow, Steps, Expected, Actual. When closed add Fix and Re-test. Do not fix during "QA find".

## Commit message
`<ID>: <short title>`, for example `T24: admin notifications screen`. Describe in two lines what changed when reporting the task.

## Environment
Copy `.env.example` to `.env` (see `docs/System_Design.md` section 7 for variable names). Keep both files in sync and tracked.

## Writing docs
Short, factual, minimal edits; reference code as `path/to/file.ts:line`; unknowns go to "Open questions"; do not rewrite untouched sections.
