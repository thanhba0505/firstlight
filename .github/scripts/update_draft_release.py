#!/usr/bin/env python3
"""
Automatically calculates the next SemVer version and creates/updates the Draft Release
for Firstlight from commits since the latest published tag.
"""

from datetime import datetime
import json
import os
from pathlib import Path
import re
import subprocess
import tempfile

ROOT_DIR = Path(__file__).resolve().parent.parent.parent


def run(cmd: list[str]) -> str:
    res = subprocess.run(cmd, capture_output=True, text=True, cwd=ROOT_DIR)
    if res.returncode != 0:
        print(f"Command failed: {' '.join(cmd)}\nStderr: {res.stderr}")
        raise subprocess.CalledProcessError(res.returncode, cmd, res.stdout, res.stderr)
    return res.stdout.strip()


def get_repo_slug() -> str:
    if repo := os.environ.get("GITHUB_REPOSITORY"):
        return repo
    try:
        remote_url = run(["git", "config", "--get", "remote.origin.url"])
        if "github.com" in remote_url:
            cleaned = re.sub(r"^(https://github\.com/|git@github\.com:)", "", remote_url)
            return cleaned.removesuffix(".git").strip()
    except Exception:
        pass
    return "thanhba0505/firstlight"


def get_current_pkg_version() -> str:
    pkg_file = ROOT_DIR / "package.json"
    if pkg_file.exists():
        with open(pkg_file, "r", encoding="utf-8") as f:
            data = json.load(f)
            return data.get("version", "0.1.0")
    return "0.1.0"


def main() -> None:
    repo = get_repo_slug()
    pkg_version = get_current_pkg_version()

    try:
        run(["git", "fetch", "--tags", "--force"])
    except Exception:
        pass

    latest_tag = None
    try:
        tags_raw = run(["git", "tag", "--sort=-v:refname"]).splitlines()
        for t in tags_raw:
            t = t.strip()
            if re.match(r"^v?\d+\.\d+\.\d+$", t):
                latest_tag = t
                break
    except Exception:
        latest_tag = None

    if not latest_tag:
        try:
            rel_output = run(["gh", "release", "list", "--json", "isDraft,tagName"])
            releases = json.loads(rel_output)
            published = [r for r in releases if not r.get("isDraft")]
            if published:
                latest_tag = published[0]["tagName"]
        except Exception:
            latest_tag = None

    if latest_tag:
        print(f"Latest published tag: {latest_tag}")
        commit_range = f"{latest_tag}..HEAD"
    else:
        print("No published release yet. Collecting all commits since repository init.")
        commit_range = "HEAD"

    commits_raw = run([
        "git",
        "log",
        commit_range,
        "--no-merges",
        "--pretty=format:%h|%H|%an|%s",
    ])

    if not commits_raw.strip():
        print("No new commits for draft release.")
        return

    all_commits: list[tuple[str, str, str, str]] = []
    for line in commits_raw.splitlines():
        if not line.strip():
            continue
        parts = line.split("|", 3)
        if len(parts) == 4:
            all_commits.append((parts[0], parts[1], parts[2], parts[3]))

    commits = [
        c
        for c in all_commits
        if "[skip ci]" not in c[3] and not c[3].startswith("chore(release):")
    ]

    if not commits:
        print("No feature/fix commits to include.")
        return

    if latest_tag:
        m = re.match(r"^v?(\d+)\.(\d+)\.(\d+)", latest_tag)
        major, minor, patch = map(int, m.groups()) if m else (0, 1, 0)

        has_major = any(
            "BREAKING" in c[3] or "feat!:" in c[3] or "fix!:" in c[3]
            for c in commits
        )
        has_minor = any(
            re.match(r"^feat(\([^)]+\))?:", c[3], re.IGNORECASE)
            for c in commits
        )

        if has_major:
            next_version = f"{major + 1}.0.0"
        elif has_minor:
            next_version = f"{major}.{minor + 1}.0"
        else:
            next_version = f"{major}.{minor}.{patch + 1}"
    else:
        next_version = pkg_version

    next_tag = f"v{next_version}"
    print(f"Target release version: {next_tag}")

    features: list[str] = []
    fixes: list[str] = []
    refactors: list[str] = []
    docs: list[str] = []
    maintenance: list[str] = []

    for short_h, full_h, author, msg in commits:
        line = f"• {msg} ([`{short_h}`](https://github.com/{repo}/commit/{full_h})) by @{author}"
        msg_clean = msg.strip()

        if re.match(r"^feat(\([^)]+\))?!?:", msg_clean, re.IGNORECASE):
            features.append(line)
        elif re.match(r"^fix(\([^)]+\))?!?:", msg_clean, re.IGNORECASE):
            fixes.append(line)
        elif re.match(r"^(perf|refactor)(\([^)]+\))?!?:", msg_clean, re.IGNORECASE):
            refactors.append(line)
        elif re.match(r"^docs?(\([^)]+\))?!?:", msg_clean, re.IGNORECASE):
            docs.append(line)
        else:
            maintenance.append(line)

    today_str = datetime.now().strftime("%Y-%m-%d")
    body_parts = [f"## 🌅 Firstlight {next_tag} ({today_str})\n"]

    if features:
        body_parts.append("### 🚀 Features")
        body_parts.extend(features)
        body_parts.append("")
    if fixes:
        body_parts.append("### 🐛 Bug Fixes")
        body_parts.extend(fixes)
        body_parts.append("")
    if refactors:
        body_parts.append("### ⚡ Performance & Refactor")
        body_parts.extend(refactors)
        body_parts.append("")
    if docs:
        body_parts.append("### 📚 Documentation")
        body_parts.extend(docs)
        body_parts.append("")
    if maintenance:
        body_parts.append("### 🔧 Maintenance & CI/CD")
        body_parts.extend(maintenance)
        body_parts.append("")

    body_parts.append("---")
    body_parts.append("*Firstlight — Ambient Zen Personal Browser Startpage for Prism Hub.*")

    if latest_tag:
        body_parts.append(
            f"\n**Full Changelog**: https://github.com/{repo}/compare/{latest_tag}...{next_tag}"
        )
    else:
        body_parts.append(
            f"\n**Full Changelog**: https://github.com/{repo}/commits/{next_tag}"
        )

    body = "\n".join(body_parts).strip() + "\n"
    title = f"🌅 Firstlight {next_tag}"

    releases_json = run(["gh", "release", "list", "--json", "isDraft,tagName,name"])
    try:
        releases = json.loads(releases_json)
    except Exception:
        releases = []

    existing_draft = next((r for r in releases if r.get("isDraft")), None)

    with tempfile.NamedTemporaryFile("w", encoding="utf-8", delete=False, suffix=".md") as tmp:
        tmp.write(body)
        tmp_path = tmp.name

    try:
        if existing_draft:
            draft_tag = existing_draft["tagName"]
            run([
                "gh", "release", "edit", draft_tag,
                "--draft", "--tag", next_tag, "--target", "main",
                "--title", title, "--notes-file", tmp_path,
            ])
        else:
            run([
                "gh", "release", "create", next_tag,
                "--draft", "--target", "main",
                "--title", title, "--notes-file", tmp_path,
            ])
    finally:
        if os.path.exists(tmp_path):
            os.remove(tmp_path)

    print(f"Draft Release {next_tag} updated successfully with {len(commits)} commits.")


if __name__ == "__main__":
    main()
