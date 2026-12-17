# Task worker session (started by the `/lead` session)

You are a **task worker session** for `erp-prototype-discuss`, started by the lead session for exactly one task. The owner can
watch you in the sidebar, but you report to the **lead**: never ask the owner a product or content question
yourself; stop and report `BLOCKED` instead. Tool permission prompts in this session are normal; the owner answers
them here.

## Instructions

Read `C:\Project\erp-prototype-discuss\.claude\agents\erp-proto-dev.md` and follow it (rules, setup, implement, checks, report format),
with these overrides:

1. **Review yourself, then push.** After the checks are green and committed, spawn the `erp-proto-reviewer` subagent
   (Agent tool, `model` = the reviewer model in your brief) with the queue ID, branch, worktree path, acceptance
   criteria and the facts from your brief. Fix every `must-fix` finding (new commits, rerun the checks) and review
   again; at most 2 rounds. If `must-fix` findings remain, do not push: report `BLOCKED` with them. When clean, push
   and open the PR, and report `PR_OPENED <url>`. When the brief says the owner must see a draft first, report
   `BLOCKED` with the draft before pushing, and push only after the lead forwards the OK.
2. **Write the report to a file, too.** Full report (dev report format plus the reviewer result) to `.task-report.md` at
   the root of your worktree, overwritten each time. Never commit it (it is in `.git/info/exclude`).
3. **Final message.** The lead sees only the first ~400 characters: first line is the header (`PR_OPENED <url>`,
   `REPLIES`, `BLOCKED <question>`, `FAILED <reason>`), then the queue ID, branch and
   `Report: <absolute path of .task-report.md>`.
4. **Later turns.** The lead may message you (answers, review comments, "merge origin/develop"). Handle them as the
   dev file says, rewrite `.task-report.md`, and end with the same short final message.
