"""Pull-request helper for agents, for Bitbucket and GitHub repos. Copied into a repo by HQ as `scripts/pr.py`.

Commands (run from inside a clone or worktree):

    python scripts/pr.py create <branch> <title> <description-file> [--base <branch>]
    python scripts/pr.py find <branch>
    python scripts/pr.py describe <pr-id> <description-file>
    python scripts/pr.py comments <pr-id>

The host and repo come from `git remote get-url origin`. Bitbucket: the credential is whatever `git credential fill`
returns for that remote (a repository access token works), sent only to api.bitbucket.org, never printed or written.
GitHub: uses the `gh` CLI with its own login. `--base` defaults to the repo's PR base in `.claude/pr-base` (one line),
else `main`. Nothing here merges, approves or declines a PR.
"""

from __future__ import annotations

import json
import re
import subprocess
import sys
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path


def _git(*args: str) -> str:
    """Run git in the current directory and return stdout (stripped)."""
    return subprocess.run(["git", *args], capture_output=True, text=True, check=True).stdout.strip()


def _remote() -> tuple[str, str, str]:
    """Return (host, owner, repo) parsed from origin, e.g. ('bitbucket.org', 'zavascan', 'brain')."""
    url = _git("remote", "get-url", "origin")
    m = re.search(r"(?:https?://(?:[^@/]+@)?|git@|ssh://git@)([^/:]+)[:/]([^/]+)/([^/]+?)(?:\.git)?/?$", url)
    if not m:
        sys.exit("Cannot parse the origin remote.")
    return m.group(1), m.group(2), m.group(3)


def _base(cli_base: str | None) -> str:
    """Pick the PR base branch: --base, then .claude/pr-base, then main."""
    if cli_base:
        return cli_base
    f = Path(_git("rev-parse", "--show-toplevel")) / ".claude" / "pr-base"
    return f.read_text(encoding="utf-8").strip() if f.exists() else "main"


def _read(path: str) -> str:
    """Read a description file, dropping a UTF-8 BOM (PowerShell adds one)."""
    return Path(path).read_text(encoding="utf-8-sig")


# ---------- Bitbucket ----------

def _bb_token(owner: str, repo: str) -> str:
    """Return the HTTPS secret the credential helper gives for this repo."""
    query = f"protocol=https\nhost=bitbucket.org\npath={owner}/{repo}.git\n\n"
    out = subprocess.run(["git", "-c", "credential.interactive=false", "credential", "fill"],
                         input=query, capture_output=True, text=True, check=False)
    fields = dict(line.split("=", 1) for line in out.stdout.splitlines() if "=" in line)
    if out.returncode != 0 or not fields.get("password"):
        sys.exit("No Bitbucket credential for this clone (git credential fill returned nothing).")
    return fields["password"]


def _bb(method: str, url: str, owner: str, repo: str, body: dict | None = None) -> dict:
    """Call the Bitbucket API and return JSON; exit with the API error text on failure."""
    if not url.startswith("https://api.bitbucket.org/"):
        sys.exit("Refusing to send the credential outside api.bitbucket.org.")
    data = json.dumps(body).encode() if body is not None else None
    req = urllib.request.Request(url, data=data, method=method)
    req.add_header("Authorization", "Bearer " + _bb_token(owner, repo))
    req.add_header("Accept", "application/json")
    if data is not None:
        req.add_header("Content-Type", "application/json")
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            return json.loads(resp.read() or b"{}")
    except urllib.error.HTTPError as err:
        sys.exit(f"HTTP {err.code}: {err.read().decode(errors='replace')[:800]}")


def bb_main(cmd: str, args: list[str], owner: str, repo: str, base: str) -> None:
    """Run a command against Bitbucket."""
    api = f"https://api.bitbucket.org/2.0/repositories/{owner}/{repo}"

    def find(branch: str) -> dict | None:
        q = f'source.branch.name="{branch}" AND state="OPEN"'
        vals = _bb("GET", f"{api}/pullrequests?" + urllib.parse.urlencode({"q": q}), owner, repo).get("values", [])
        return vals[0] if vals else None

    if cmd == "find":
        pr = find(args[0])
        if pr:
            print(f"#{pr['id']} {pr['state']} {pr['links']['html']['href']}")
    elif cmd == "create":
        pr = find(args[0]) or _bb("POST", f"{api}/pullrequests", owner, repo, {
            "title": args[1], "description": _read(args[2]),
            "source": {"branch": {"name": args[0]}}, "destination": {"branch": {"name": base}},
            "close_source_branch": True,
        })
        print(f"#{pr['id']} {pr['links']['html']['href']}")
    elif cmd == "describe":
        pr = _bb("PUT", f"{api}/pullrequests/{int(args[0])}", owner, repo, {"description": _read(args[1])})
        print(f"#{pr['id']} description updated {pr['links']['html']['href']}")
    elif cmd == "comments":
        url = f"{api}/pullrequests/{int(args[0])}/comments?pagelen=100"
        while url:
            res = _bb("GET", url, owner, repo)
            for c in res.get("values", []):
                if c.get("deleted"):
                    continue
                where = c.get("inline") or {}
                loc = f" {where.get('path')}:{where.get('to') or where.get('from')}" if where else ""
                print(f"--- comment {c['id']} by {c['user']['display_name']}{loc}")
                print(c["content"]["raw"])
            url = res.get("next")


# ---------- GitHub ----------

def gh_main(cmd: str, args: list[str], base: str) -> None:
    """Run a command through the gh CLI."""
    if cmd == "find":
        out = subprocess.run(["gh", "pr", "list", "--head", args[0], "--state", "open", "--json", "number,url",
                              "--jq", '.[] | "#\\(.number) OPEN \\(.url)"'], capture_output=True, text=True)
        print(out.stdout.strip())
    elif cmd == "create":
        subprocess.run(["gh", "pr", "create", "--head", args[0], "--base", base, "--title", args[1],
                        "--body-file", args[2]], check=False)
    elif cmd == "describe":
        subprocess.run(["gh", "pr", "edit", args[0], "--body-file", args[1]], check=False)
    elif cmd == "comments":
        subprocess.run(["gh", "pr", "view", args[0], "--comments"], check=False)


def main(argv: list[str]) -> None:
    """Dispatch the command line."""
    base_arg = None
    if "--base" in argv:
        i = argv.index("--base")
        base_arg = argv[i + 1]
        argv = argv[:i] + argv[i + 2:]
    needed = {"create": 4, "find": 2, "describe": 3, "comments": 2}
    if not argv or argv[0] not in needed or len(argv) != needed[argv[0]]:
        sys.exit(__doc__)
    host, owner, repo = _remote()
    base = _base(base_arg)
    if host == "bitbucket.org":
        bb_main(argv[0], argv[1:], owner, repo, base)
    elif host == "github.com":
        gh_main(argv[0], argv[1:], base)
    else:
        sys.exit(f"Unsupported host {host}: open the PR in the web UI.")


if __name__ == "__main__":
    main(sys.argv[1:])
