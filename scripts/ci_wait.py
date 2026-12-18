#!/usr/bin/env python3
"""Wait for the render-what-if.yml run of the current HEAD to finish, then download the video.

    python scripts/ci_wait.py <slug> [--interval 60] [--timeout 7200]

Polls the Actions API until the run for HEAD on main completes; on success it shells out to
ci_fetch.py <slug> (aria2/curl artifact download into studio/out/<slug>/ci/).
Exit 0 = video downloaded, 1 = run failed/cancelled, 2 = timeout waiting.
"""
import subprocess
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
from ci_fetch import token, github_repo, repo_root, api  # noqa: E402

slug = sys.argv[1]


def chime() -> None:
    """Task-done beep (scripts/BipBipBip.py) so the user knows to come check."""
    try:
        subprocess.run([sys.executable, str(Path(__file__).parent / 'BipBipBip.py')],
                       capture_output=True, timeout=10)
    except Exception:
        pass


interval = 60
if '--interval' in sys.argv:
    interval = int(sys.argv[sys.argv.index('--interval') + 1])
timeout = 7200
if '--timeout' in sys.argv:
    timeout = int(sys.argv[sys.argv.index('--timeout') + 1])

root = repo_root()
repo = github_repo(root)
tok = token()
head = subprocess.run(['git', 'rev-parse', 'HEAD'], cwd=root,
                      capture_output=True, text=True).stdout.strip()

wf = api(tok, f"/repos/{repo}/actions/workflows")
wf_id = next(w['id'] for w in wf['workflows'] if w['path'].endswith('render-what-if.yml'))

deadline = time.time() + timeout
rid = None
print(f'waiting for a render-what-if run of {head[:7]} on main ...', flush=True)
while rid is None:
    runs = api(tok, f"/repos/{repo}/actions/workflows/{wf_id}/runs?branch=main&per_page=10")["workflow_runs"]
    run = next((r for r in runs if r['head_sha'].startswith(head[:12])), None)
    if run:
        rid = run['id']
        print(f"run {rid} found: status={run['status']}", flush=True)
    elif time.time() > deadline:
        chime()
        sys.exit('timeout: no run for HEAD appeared')
    else:
        time.sleep(interval)

while True:
    r = api(tok, f"/repos/{repo}/actions/runs/{rid}")
    st, conc = r['status'], r.get('conclusion')
    print(f"{time.strftime('%H:%M:%S')} run {rid}: {st} {conc or ''}", flush=True)
    if st == 'completed':
        if conc == 'success':
            print('render succeeded — fetching artifact ...', flush=True)
            r = subprocess.run([sys.executable, str(Path(__file__).parent / 'ci_fetch.py'), slug])
            if r.returncode != 0:
                # storyboard runs upload what-if-<slug>-storyboard, not -video
                subprocess.run([sys.executable, str(Path(__file__).parent / 'ci_fetch.py'), slug, '--type', 'storyboard'], check=True)
            print('artifact downloaded — chiming', flush=True)
            chime()
            sys.exit(0)
        print(f'run {rid} finished with conclusion={conc}', flush=True)
        chime()
        sys.exit(f'run {rid} finished with conclusion={conc}')
    if time.time() > deadline:
        chime()
        sys.exit('timeout waiting for run to complete')
    time.sleep(interval)
