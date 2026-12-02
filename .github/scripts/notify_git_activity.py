#!/usr/bin/env python3
import json
import os
import sys
import urllib.error
import urllib.request

gateway_url = os.environ.get("GATEWAY_URL", "https://central-gateway-server.vercel.app/api/v1")
gateway_secret = os.environ.get("GATEWAY_SECRET_KEY")

event_name = os.environ.get("EVENT_NAME", "")
actor = os.environ.get("ACTOR", "")
ref_name = os.environ.get("REF_NAME", "")
head_commit = os.environ.get("HEAD_COMMIT", "")
short_sha = head_commit[:7] if head_commit else ""
repo_slug = os.environ.get("REPO", "thanhba0505/firstlight")

payload = None

if event_name == "create":
    ref_type = os.environ.get("REF_TYPE", "")
    if ref_type == "branch":
        base_branch = os.environ.get("BASE_BRANCH", "develop")
        compare_url = f"https://github.com/{repo_slug}/compare/{base_branch}...{ref_name}"
        project_name = repo_slug.split("/")[-1] if "/" in repo_slug else "firstlight"
        payload = {
            "project": project_name,
            "eventType": "branch_created",
            "actor": actor,
            "refName": ref_name,
            "baseBranch": base_branch,
            "compareUrl": compare_url,
        }

elif event_name == "pull_request":
    project_name = repo_slug.split("/")[-1] if "/" in repo_slug else "firstlight"
    payload = {
        "project": project_name,
        "eventType": "pull_request",
        "actor": actor,
        "prNumber": os.environ.get("PR_NUMBER", ""),
        "prTitle": os.environ.get("PR_TITLE", ""),
        "prUrl": os.environ.get("PR_URL", ""),
        "prAction": os.environ.get("PR_ACTION", ""),
        "prMerged": os.environ.get("PR_MERGED", "false") == "true",
        "prHeadRef": os.environ.get("PR_HEAD_REF", ""),
        "prBaseRef": os.environ.get("PR_BASE_REF", ""),
    }

elif event_name == "push":
    compare_url = os.environ.get("COMPARE_URL", "")
    commits_raw = os.environ.get("COMMITS_JSON", "[]")
    try:
        commits = json.loads(commits_raw) if commits_raw else []
    except Exception:
        commits = []

    lines = []
    if isinstance(commits, list):
        for c in commits[:5]:
            c_sha = c.get("id", "")[:7]
            msg = c.get("message", "").split("\n")[0].strip()
            lines.append(f"• {c_sha}: {msg}")
        if len(commits) > 5:
            lines.append(f"... and {len(commits) - 5} more commit(s)")

    if not lines:
        lines.append(f"• {short_sha}: Update {ref_name}")

    project_name = repo_slug.split("/")[-1] if "/" in repo_slug else "firstlight"
    payload = {
        "project": project_name,
        "eventType": "push",
        "actor": actor,
        "refName": ref_name,
        "headCommit": head_commit,
        "commitCount": str(len(commits) if isinstance(commits, list) and commits else 1),
        "commitLines": lines,
        "compareUrl": compare_url,
    }

if payload:
    if not gateway_secret:
        print("GATEWAY_SECRET_KEY not configured; skipping git activity notification.")
        sys.exit(0)

    target_endpoint = f"{gateway_url}/notifications/slack/git"
    headers = {
        "Content-Type": "application/json",
        "Accept": "application/json",
        "Authorization": f"Bearer {gateway_secret}",
    }

    req = urllib.request.Request(
        target_endpoint,
        data=json.dumps(payload).encode("utf-8"),
        headers=headers,
        method="POST",
    )

    try:
        with urllib.request.urlopen(req, timeout=10) as resp:
            resp_body = resp.read().decode("utf-8")
            print(f"Git activity alert dispatched: {resp.status} {resp_body}")
    except urllib.error.HTTPError as e:
        error_content = e.read().decode("utf-8")
        print(f"Failed to dispatch git activity alert: HTTP {e.code} {e.reason}\n{error_content}", file=sys.stderr)
    except Exception as e:
        print(f"Unexpected error notifying Central Gateway: {e}", file=sys.stderr)
else:
    print(f"Skipping notification for unhandled event: {event_name}")
