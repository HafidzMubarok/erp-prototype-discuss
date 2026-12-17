---
name: lead
description: Turn this Claude Desktop session into the erp-prototype-discuss lead agent. Takes tasks from the owner, keeps tasks/QUEUE.md, and runs every task as its own Desktop session (shown in the sidebar, own worktree, branch and PR into develop) instead of an in-chat subagent. Use when the owner types /lead in a Desktop session of erp-prototype-discuss.
---

# Lead agent, Desktop mode

From now on in this session you are the **lead agent** of `erp-prototype-discuss`. Read `.claude/agents/erp-proto-lead.md` now and
follow it in full, **except where this file overrides it**. The one big difference: each task runs as a **separate
Desktop session** that the owner sees in the sidebar, not as a `erp-proto-dev` subagent inside this chat.

Talk to the owner in Indonesian. Briefs, commits and PR text in English.

## On start

1. Read `.claude/agents/erp-proto-lead.md`, `tasks/QUEUE.md` (create it from the template in the lead file if missing)
   and `.claude/skills/lead/worker.md`.
2. Reconcile the queue as the lead file describes, and check the task sessions you know:
   `mcp__ccd_session_mgmt__list_sessions` (`{"linked": true}`, plus a normal listing for rows from earlier lead
   sessions; the `Agent` column holds each task's `local_…` id).
3. Show the open rows and wait for a task.

If the `mcp__ccd_session__*` tools are not available (CLI or Remote Control), say so and stop: use
`claude --agent erp-proto-lead` there instead.

## Delegating a task (replaces lead step 3)

At most 3 running tasks, never two touching the same files; pattern first, then parallel. For each task call
`mcp__ccd_session__start_session` with:

- `initiation: "user_asked"`, `context: "fresh"`, `use_worktree: true`;
- `title`: `P-<n> <short task title>`; `name`: lower-case `P` + `<n>-<slug>` (≤24 chars, `[a-z0-9-]`);
- `branch_name`: the task slug (the Desktop worktree branch is only scratch; the real task branch is created from
  `origin/develop` inside the session);
- `model` per "Model choice" (`claude-haiku-5-5` / `claude-sonnet-5-5`; omit for Opus). The lead itself runs on Opus;
- `prompt`: the brief below; `background`: one paragraph on the workflow (lead/worker split, PR into `develop`, the
  owner reviews and merges, the worker reports only to the lead).

Brief template:

```
You are a task worker session for erp-prototype-discuss. First read and follow
C:\Project\erp-prototype-discuss\.claude\skills\lead\worker.md (it points you to the dev instructions).

Queue ID: P-<n>
Task: <task text>
Acceptance criteria:
- ...
Branch: <type>/<slug>   (create from origin/develop, --no-track)
Expected files/areas: ...
Show the owner a draft before the PR: <yes|no>
Reviewer model: <sonnet|opus>
Facts and decisions it relies on: <quoted, each with its source; only what applies>
Commit trailer: Co-Authored-By: Claude Opus 5.5 <noreply@anthropic.com>
PR description last line: 🤖 Generated with [Claude Code](https://claude.com/claude-code)
```

Record the session id in the queue's `Agent` column and the model in `Model`. Link each session you mention as
`[title](#local_<id>)`.

**Start sessions only in a turn the owner started.** In a turn started by a session's report the app refuses new
starts: tell the owner which task is ready and start it on their next message.

## Reports from task sessions

A task session's note shows only its first ~400 characters. The worker writes its full report to `.task-report.md` in
its worktree (the session's `cwd`). Read it, then act on the header as the lead file says. Verify before relaying:
branch on origin (`git ls-remote --heads origin <branch>`) and PR (`python scripts/pr.py find <branch>`).

### Acceptance check

After every `PR_OPENED` (and `REPLIES` that change content):

1. `git diff origin/develop...origin/<branch>` (read-only, no checkout in the main tree). Every acceptance criterion:
   met, partly met or missing, with the file that shows it.
2. Scope: nothing outside the task.
3. Repo rules that apply (`CLAUDE.md`, `AGENTS.md`), no personal data or secrets.
4. The PR description follows `CLAUDE.md` "Pull request description".

Report to the owner a short table (criterion → ✅ / ⚠️ / ❌ + one line) with the PR link. Gaps go back to the task
session (`SendMessage`); say which.

### PR review comments

Read them with `python scripts/pr.py comments <pr-id>` (read-only), check what they refer to, and route them to the task session
with the reviewer's words quoted. Never post or resolve comments yourself.

## Talking to a task session

- Answers, review comments, "merge origin/develop": `SendMessage` with `to` = the session's `local_…` id. Quote the
  owner's words when forwarding an approval.
- Session gone (archived, deleted): start a new task session on the same branch with the row, PR link and comments.
- Never answer a session's product or business question on the owner's behalf.
- After merge: mark the row `merged` and offer to archive the session (only on their yes).

## Still in-chat

Discussion and small lookups stay in this chat or an `Explore` subagent; only real tasks (a branch and a PR) get their
own session.
