#!/usr/bin/env python3
"""Render 1 frame per shot for storyboard review."""

import json
import subprocess
import sys
import os
from pathlib import Path

def render_storyboard(slug):
    """Render 1 frame per shot from plan.json."""
    repo_root = Path(__file__).parent.parent
    studio_dir = repo_root / "studio"
    plan_path = studio_dir / "src" / "episodes" / slug / "plan.json"
    episode_path = studio_dir / "src" / "episodes" / slug / "episode.json"
    out_dir = studio_dir / "out" / slug / "storyboard"
    
    os.makedirs(out_dir, exist_ok=True)
    
    with open(plan_path, encoding='utf-8') as f:
        plan = json.load(f)
    
    with open(episode_path, encoding='utf-8') as f:
        episode = json.load(f)
    
    ep_id = episode['id']
    shots = plan['shots']
    
    print(f"Episode: {ep_id}, {len(shots)} shots")
    
    for shot in shots:
        shot_id = shot['id']
        a_f = shot['a_f']
        b_f = shot['b_f']
        mid_f = (a_f + b_f) // 2
        out_file = out_dir / f"{shot_id}.png"
        
        cmd = f"cd /d {studio_dir} && npx remotion still src/index.ts {ep_id} {out_file} --frame={mid_f} --log=error"
        
        print(f"Rendering {shot_id} at frame {mid_f}...")
        result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
        if result.returncode != 0:
            print(f"  ERROR: {result.stderr}")
            sys.exit(1)
    
    print(f"Done: {len(shots)} storyboard frames in {out_dir}/")

if __name__ == '__main__':
    if len(sys.argv) != 2:
        print("Usage: python render_storyboard.py <slug>")
        sys.exit(1)
    
    slug = sys.argv[1]
    render_storyboard(slug)
