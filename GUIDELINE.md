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

## Safe pull (rule: `RULEBOOK.md` section 10)
```bash
git remote -v; git status --short; git log --oneline @{u}..HEAD     # 1 preflight
git fetch origin <branch>                                            # 2 fetch only
git log --format='%h %an %ae %s' HEAD..origin/<branch>               # 3 incoming commits + authors
gh api repos/<owner>/<repo>/activity --jq '.[]|select(.activity_type=="force_push")'   # 3 force-pushes
gh run list --branch <branch> --limit 5                              # 3 CI / malware-check results
# 4 scan the local tree and the remote tip without running them:
git grep -nE 'runOn|allowAutomaticTasks|node init' HEAD -- . ':!package-lock.json'
git grep -nE 'runOn|allowAutomaticTasks|node init' origin/<branch> -- . ':!package-lock.json'
git grep -nE '^[[:space:]]{200,}[^[:space:]]' origin/<branch>        # long whitespace runs before code
git diff --stat HEAD...origin/<branch> -- .vscode init '*.env' package.json
git merge --no-commit --no-ff origin/<branch>                        # 5/6 merge, review, rescan, then commit
```

## Safe commit and push (rule: `RULEBOOK.md` section 11)
```bash
git remote -v; git status --short; git log --oneline @{u}..HEAD     # 1 preflight: what will be pushed
git fetch origin <branch>                                            # 2 fetch + hosting check as above
git grep -nE 'runOn|allowAutomaticTasks|node init' origin/<branch>   # 3 scan remote tip
git grep -nE 'runOn|allowAutomaticTasks|node init'; git status --short --untracked-files=all   # 3 scan local
git add <files> .env; git commit -m "<ID>: <short title>"            # 6 commit (never --no-verify)
git push origin <branch>                                             # 7 normal push only
git fetch origin <branch>; git rev-parse HEAD origin/<branch>        # 8 tips must match
```
