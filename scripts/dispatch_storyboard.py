#!/usr/bin/env python3
"""Dispatch storyboard render on GitHub Actions."""

import json
import os
import subprocess
import sys

def get_repo_info():
    """Get repo owner and name from git remote."""
    result = subprocess.run(
        ['git', 'config', '--get', 'remote.origin.url'],
        capture_output=True, text=True, check=True
    )
    url = result.stdout.strip()
    # Parse GitHub URL
    if 'github.com' in url:
        # Handle both https and ssh
        if url.startswith('git@'):
            # git@github.com:owner/repo.git
            path = url.split(':')[1].replace('.git', '')
        else:
            # https://github.com/owner/repo.git
            path = url.replace('https://github.com/', '').replace('.git', '')
        owner, repo = path.split('/')
        return owner, repo
    raise ValueError(f"Cannot parse GitHub URL: {url}")

def get_github_token():
    """Get GitHub token from git credential or env."""
    # Try env first
    token = os.environ.get('GITHUB_TOKEN')
    if token:
        return token

    # Try git credential helper
    try:
        result = subprocess.run(
            ['git', 'credential', 'fill'],
            input=b'protocol=https\nhost=github.com\n',
            capture_output=True, check=True
        )
        output = result.stdout.decode()
        for line in output.split('\n'):
            if line.startswith('password='):
                return line.split('=')[1]
    except subprocess.CalledProcessError:
        pass

    raise ValueError("GITHUB_TOKEN not found in environment or git credentials")

def dispatch_storyboard(slug):
    """Dispatch storyboard render workflow."""
    owner, repo = get_repo_info()
    token = get_github_token()

    url = f"https://api.github.com/repos/{owner}/{repo}/actions/workflows/render-what-if.yml/dispatches"
    headers = {
        'Authorization': f'token {token}',
        'Accept': 'application/vnd.github.v3+json',
    }
    data = {
        'ref': 'main',
        'inputs': {
            'slug': slug,
            'render_type': 'storyboard',
        }
    }

    import urllib.request
    req = urllib.request.Request(url, data=json.dumps(data).encode('utf-8'), headers=headers)
    req.get_method = lambda: 'POST'

    try:
        with urllib.request.urlopen(req) as response:
            if response.status == 204:
                print(f"OK: Storyboard render dispatched for '{slug}'")
                print(f"  Owner: {owner}")
                print(f"  Repo: {repo}")
                print(f"  URL: https://github.com/{owner}/{repo}/actions")
                return True
            else:
                print(f"FAILED: status {response.status}")
                print(response.read().decode())
                return False
    except urllib.error.HTTPError as e:
        print(f"HTTP Error: {e.code}")
        body = e.read().decode()
        print(body)
        return False
    except Exception as e:
        print(f"Error: {e}")
        return False

if __name__ == '__main__':
    if len(sys.argv) != 2:
        print("Usage: python dispatch_storyboard.py <slug>")
        sys.exit(1)

    slug = sys.argv[1]
    success = dispatch_storyboard(slug)
    sys.exit(0 if success else 1)
