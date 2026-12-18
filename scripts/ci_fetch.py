#!/usr/bin/env python3
"""Download the latest CI-rendered video or storyboard artifact for an episode.

Finds the newest successful run of render-what-if.yml, picks the
`what-if-<slug>-video` (for video) or `what-if-<slug>-storyboard` (for storyboard)
artifact, and downloads it with aria2c (16 connections) when available, falling back
to curl. Extracts <slug>-final.mp4 into studio/out/<slug>/ci/ for video, or
storyboard images into studio/out/<slug>/ci/storyboard/ for storyboard.

Usage (from anywhere in the repo):
    python scripts/ci_fetch.py <slug> [--type video|storyboard] [--run <id>] [--out <dir>]

Needs: git credential for github.com (push access), aria2c on PATH for the
fast path (winget install aria2.aria2).
"""
import argparse
import json
import shutil
import subprocess
import sys
import urllib.error
import urllib.request
import zipfile
from pathlib import Path

API = "https://api.github.com"


def sh(cmd, **kw):
    return subprocess.run(cmd, capture_output=True, text=True, **kw)


def repo_root():
    r = sh(["git", "rev-parse", "--show-toplevel"])
    if r.returncode != 0:
        sys.exit("not inside a git repo")
    return Path(r.stdout.strip())


def github_repo(root):
    url = sh(["git", "remote", "get-url", "origin"], cwd=root).stdout.strip()
    # https://github.com/owner/repo(.git) or git@github.com:owner/repo
    url = url.replace("git@github.com:", "https://github.com/").rstrip("/")
    if url.endswith(".git"):
        url = url[:-4]
    return url.split("github.com/")[-1]


def token():
    r = subprocess.run(
        ["git", "credential", "fill"],
        input="protocol=https\nhost=github.com\n\n",
        capture_output=True, text=True,
    )
    for line in r.stdout.splitlines():
        if line.startswith("password="):
            return line.split("=", 1)[1]
    sys.exit("no github.com credential in git credential manager")


def api(tok, path):
    req = urllib.request.Request(
        f"{API}{path}", headers={"Authorization": f"Bearer {tok}",
                                 "Accept": "application/vnd.github+json"})
    with urllib.request.urlopen(req) as r:
        return json.load(r)


def find_artifact(tok, repo, slug, run_id, artifact_type="video"):
    if run_id is None:
        wf = api(tok, f"/repos/{repo}/actions/workflows")
        wf_id = next(w["id"] for w in wf["workflows"]
                     if w["path"].endswith("render-what-if.yml"))
        runs = api(tok, f"/repos/{repo}/actions/workflows/{wf_id}/runs"
                         "?status=success&per_page=10")["workflow_runs"]
        run = next((r for r in runs if r["head_branch"] == "main"), runs[0])
        run_id = run["id"]
        print(f"latest successful run: {run_id} ({run['head_sha'][:7]})")
    arts = api(tok, f"/repos/{repo}/actions/runs/{run_id}/artifacts")["artifacts"]
    if artifact_type == "storyboard":
        want = f"what-if-{slug}-storyboard"
    else:
        want = f"what-if-{slug}-video"
    art = next((a for a in arts if a["name"] == want), None)
    if art is None:
        sys.exit(f"artifact {want!r} not in run {run_id}; have: "
                 + ", ".join(a["name"] for a in arts if not a["name"].startswith("part-")))
    return art["id"], art["size_in_bytes"] // 2**20


def find_aria2():
    aria = shutil.which("aria2c")
    if aria:
        return aria
    # winget installs to Links/, which a shell started before the install won't have on PATH
    links = Path.home() / "AppData/Local/Microsoft/WinGet/Links/aria2c.exe"
    return str(links) if links.exists() else None


class _NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        return None


def signed_url(tok, repo, art_id):
    """Resolve the artifact zip endpoint to its Azure signed URL.

    The signed URL authorizes itself — sending the GitHub Bearer token to it
    makes Azure return 401 (aria2/curl forward headers across redirects).
    """
    req = urllib.request.Request(
        f"{API}/repos/{repo}/actions/artifacts/{art_id}/zip",
        headers={"Authorization": f"Bearer {tok}",
                 "Accept": "application/vnd.github+json"})
    opener = urllib.request.build_opener(_NoRedirect)
    try:
        opener.open(req)
    except urllib.error.HTTPError as e:
        loc = e.headers.get("Location")
        if loc:
            return loc
        raise
    sys.exit("artifact zip endpoint did not redirect")


def download(tok, repo, art_id, size_mb, dest_zip):
    url = signed_url(tok, repo, art_id)
    aria = find_aria2()
    if aria:
        cmd = [aria, "-x", "16", "-s", "16", "-k", "1M", "--file-allocation=none",
               "--summary-interval=10", "--console-log-level=warn",
               "--dir", str(dest_zip.parent), "--out", dest_zip.name, url]
    else:
        cmd = ["curl", "-sL", "-o", str(dest_zip), url]
    print(f"downloading {size_mb} MB via {'aria2c x16' if aria else 'curl'} ...")
    r = subprocess.run(cmd)
    if r.returncode != 0 or not dest_zip.exists():
        sys.exit("download failed")


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("slug")
    ap.add_argument("--type", choices=["video", "storyboard"], default="video",
                    help="artifact type to download (default: video)")
    ap.add_argument("--run", type=int, help="workflow run id (default: latest success)")
    ap.add_argument("--out", help="output dir (default: studio/out/<slug>/ci)")
    a = ap.parse_args()

    root = repo_root()
    repo = github_repo(root)
    tok = token()
    art_id, size_mb = find_artifact(tok, repo, a.slug, a.run, a.type)

    out = Path(a.out) if a.out else root / "studio" / "out" / a.slug / "ci"
    out.mkdir(parents=True, exist_ok=True)
    if a.type == "storyboard":
        dest_zip = out / f"{a.slug}-storyboard.zip"
    else:
        dest_zip = out / f"{a.slug}-video.zip"
    download(tok, repo, art_id, size_mb, dest_zip)

    with zipfile.ZipFile(dest_zip) as z:
        names = z.namelist()
        z.extractall(out)
    dest_zip.unlink()

    if a.type == "storyboard":
        storyboard_dir = out / "storyboard"
        if storyboard_dir.exists():
            print(f"done: storyboard images in {storyboard_dir}/")
        else:
            print(f"done: extracted to {out}/")
    else:
        mp4 = out / f"{a.slug}-final.mp4"
        print(f"done: {mp4} ({mp4.stat().st_size // 2**20} MB) from {names}")


if __name__ == "__main__":
    main()
