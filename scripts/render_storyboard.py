#!/usr/bin/env python3
"""Render 1 frame per scene for storyboard review."""

import json
import subprocess
import sys
import os
from pathlib import Path

# Scene definitions: (scene_id, start_shot_id, end_shot_id)
SCENES = {
    'seamstress': [
        ('p1c1', 'P1S1', 'P1S13'),
        ('p1c2', 'P1S14', 'P1S30'),
        ('p1c3', 'P1S31', 'P1S52'),
    ]
}

def render_storyboard(slug):
    """Render 1 frame per scene from plan.json."""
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
    shots = {s['id']: s for s in plan['shots']}
    
    print(f"Episode: {ep_id}, {len(plan['shots'])} shots")
    
    scenes = SCENES.get(slug, [])
    if not scenes:
        print(f"No scene definitions for {slug}")
        sys.exit(1)
    
    for scene_id, start_id, end_id in scenes:
        if start_id not in shots or end_id not in shots:
            print(f"ERROR: Shot {start_id} or {end_id} not found in plan.json")
            continue
        
        start_shot = shots[start_id]
        end_shot = shots[end_id]
        mid_f = (start_shot['a_f'] + end_shot['b_f']) // 2
        out_file = out_dir / f"{scene_id}.png"
        
        cmd = f"cd /d {studio_dir} && npx remotion still src/index.ts {ep_id} {out_file} --frame={mid_f} --log=error"
        
        print(f"Rendering {scene_id} ({start_id}-{end_id}) at frame {mid_f}...")
        result = subprocess.run(cmd, shell=True, capture_output=True, text=True)
        if result.returncode != 0:
            print(f"  ERROR: {result.stderr}")
            sys.exit(1)
    
    print(f"Done: {len(scenes)} storyboard frames in {out_dir}/")

if __name__ == '__main__':
    if len(sys.argv) != 2:
        print("Usage: python render_storyboard.py <slug>")
        sys.exit(1)
    
    slug = sys.argv[1]
    render_storyboard(slug)
